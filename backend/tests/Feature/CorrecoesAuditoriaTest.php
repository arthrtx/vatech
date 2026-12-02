<?php

use App\Models\Anexo;
use App\Models\Pedido;
use App\Models\Presenca;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

beforeEach(fn () => $this->travelTo('2026-12-02 10:00:00'));

function caColega(User $u, array $a = []): User
{
    return User::factory()->create(['empresa_id' => $u->empresa_id, ...$a]);
}

function caPedido(User $u, array $a = []): Pedido
{
    return Pedido::factory()->create(['empresa_id' => $u->empresa_id, 'user_id' => $u->id, ...$a]);
}

function caCorpo(array $a = []): array
{
    return ['tipo' => 'ausencia', 'data_inicio' => '2026-12-07', 'data_fim' => '2026-12-07', ...$a];
}

function caAnexar(int $id)
{
    return test()->postJson("/api/pedidos/{$id}/anexos", ['anexos' => [UploadedFile::fake()->createWithContent('a.txt', 'ola')]]);
}

it('nao cancela ferias que ja comecaram ou comecam hoje', function () {
    Sanctum::actingAs($u = User::factory()->create());
    foreach (['2026-08-03' => 409, '2026-12-02' => 409, '2026-12-03' => 200] as $inicio => $estado) {
        $p = caPedido($u, ['estado' => 'aprovado', 'data_inicio' => $inicio, 'data_fim' => '2026-12-04']);
        $this->postJson("/api/pedidos/{$p->id}/cancelar")->assertStatus($estado);
    }
});

it('o login responde 429 a sexta tentativa do mesmo email, sem afectar outro', function () {
    $tentar = fn (string $email) => $this->postJson('/api/login', ['email' => $email, 'password' => 'errada']);
    foreach (range(1, 5) as $i) {
        $tentar('a@x.test')->assertStatus(422);
    }
    $tentar('A@x.test')->assertStatus(429);
    $tentar('b@x.test')->assertStatus(422);
});

it('urgente null grava false', function () {
    Sanctum::actingAs(User::factory()->create());
    $this->postJson('/api/pedidos', caCorpo(['urgente' => null]))->assertCreated()->assertJsonPath('data.urgente', false);
});

it('rejeita datas fora dos limites', function () {
    Sanctum::actingAs(User::factory()->create());
    $this->postJson('/api/pedidos', caCorpo(['data_fim' => '9999-12-31']))->assertStatus(422)->assertJsonValidationErrors('data_fim');
    $this->postJson('/api/pedidos', caCorpo(['data_inicio' => '0001-01-01']))->assertStatus(422)->assertJsonValidationErrors('data_inicio');
    $this->postJson('/api/pedidos', caCorpo(['data_fim' => '2029-01-01']))->assertStatus(422)->assertJsonValidationErrors('data_fim');
    $this->getJson('/api/aniversarios?de=2026-01-01&ate=9999-12-31')->assertStatus(422)->assertJsonValidationErrors('ate');
});

it('voltar a entrar de manha nao conta como atraso', function () {
    $u = User::factory()->create();
    foreach ([['08:00', '10:00'], ['10:30', '11:00']] as [$e, $s]) {
        Presenca::create(['user_id' => $u->id, 'data' => '2026-11-23', 'entrada' => "2026-11-23 $e:00", 'saida' => "2026-11-23 $s:00"]);
    }
    Sanctum::actingAs($u);
    $this->getJson('/api/presencas')->assertOk()->assertJsonPath('data.0.atraso_min', 0)->assertJsonPath('data.1.atraso_min', 0);
    expect(Presenca::orderByDesc('id')->first()->minutosDeAtraso())->toBe(0);
});

it('rejeita o horario da empresa que invalida um horario proprio', function () {
    Sanctum::actingAs($admin = User::factory()->admin()->create());
    caColega($admin, ['nome' => 'Ana', 'horario_saida' => '12:00']);
    $this->putJson('/api/definicoes/horario', ['entrada' => '13:00', 'saida' => '18:00', 'almoco_inicio' => '15:00', 'almoco_min' => 30])
        ->assertStatus(422)->assertJsonValidationErrors('saida');
    expect(DB::table('empresas')->where('id', $admin->empresa_id)->value('horario_entrada'))->not->toStartWith('13:00');
});

it('contas por aprovar ou recusadas ficam fora de aniversarios e ferias-resumo', function () {
    Sanctum::actingAs($admin = User::factory()->admin()->create());
    foreach (['pendente', 'recusado'] as $estado) {
        caColega($admin, ['data_nascimento' => '1990-12-10'])->forceFill(['estado_conta' => $estado])->save();
    }
    $this->getJson('/api/aniversarios?de=2026-12-01&ate=2026-12-31')->assertOk()->assertJsonCount(0, 'data');
    $this->getJson('/api/ferias-resumo')->assertOk()->assertJsonCount(0, 'data');
});

it('editar um pendente para licenca aprova-o, excepto se criado em nome de outra pessoa', function () {
    Sanctum::actingAs($u = User::factory()->create());
    $proprio = caPedido($u);
    $alheio = caPedido($u, ['criado_por' => caColega($u)->id]);
    $this->putJson("/api/pedidos/{$proprio->id}", caCorpo(['tipo' => 'licenca']))->assertOk()->assertJsonPath('data.estado', 'aprovado');
    $this->putJson("/api/pedidos/{$alheio->id}", caCorpo(['tipo' => 'licenca']))->assertOk()->assertJsonPath('data.estado', 'pendente');
});

it('editar sem cor preserva a cor e cor null limpa-a', function () {
    Sanctum::actingAs($u = User::factory()->create());
    $p = caPedido($u, ['cor' => 'verde']);
    $this->putJson("/api/pedidos/{$p->id}", caCorpo())->assertOk()->assertJsonPath('data.cor', 'verde');
    $this->putJson("/api/pedidos/{$p->id}", caCorpo(['cor' => null]))->assertOk()->assertJsonPath('data.cor', null);
});

it('anexa a licenca e ao pedido do admin acabados de criar, mas nao depois da janela', function () {
    foreach ([[User::factory()->create(), 'licenca'], [User::factory()->admin()->create(), 'ferias']] as [$u, $tipo]) {
        Sanctum::actingAs($u);
        $id = $this->postJson('/api/pedidos', caCorpo(['tipo' => $tipo]))->assertCreated()->assertJsonPath('data.estado', 'aprovado')->json('data.id');
        caAnexar($id)->assertCreated();
        $this->travel(16)->minutes();
        caAnexar($id)->assertStatus(409);
    }
});

it('o autor anexa ao pedido criado em nome de outra pessoa; um colega nao', function () {
    $admin = User::factory()->admin()->create();
    $f = caColega($admin);
    Sanctum::actingAs($admin);
    $id = $this->postJson('/api/pedidos', caCorpo(['user_id' => $f->id]))->assertCreated()->json('data.id');
    caAnexar($id)->assertCreated();
    Sanctum::actingAs(caColega($admin));
    caAnexar($id)->assertNotFound();
});

it('nao anexa a um pedido aprovado por outra pessoa', function () {
    Sanctum::actingAs($u = User::factory()->create());
    $p = caPedido($u, ['estado' => 'aprovado', 'decidido_por' => caColega($u)->id]);
    caAnexar($p->id)->assertStatus(409);
});

it('presencas de outra pessoa sem permissao dao 403', function () {
    Sanctum::actingAs($u = User::factory()->create());
    $this->getJson('/api/presencas?user_id='.caColega($u)->id)->assertForbidden();
    $this->getJson("/api/presencas?user_id={$u->id}")->assertOk();
});

it('ignora o mime do cliente e serve marcacao como texto simples', function () {
    Sanctum::actingAs($u = User::factory()->create());
    $p = caPedido($u);
    $caminho = tempnam(sys_get_temp_dir(), 'anx');
    file_put_contents($caminho, "ola mundo\n");
    $id = $this->postJson("/api/pedidos/{$p->id}/anexos", ['anexos' => [new UploadedFile($caminho, 'a.txt', 'text/html', null, true)]])
        ->assertCreated()->assertJsonPath('data.0.mime', 'text/plain')->json('data.0.id');

    // Registo antigo com tipo e conteúdo HTML.
    $anexo = Anexo::find($id);
    $anexo->update(['mime' => 'text/html']);
    $anexo->conteudo()->update(['conteudo' => '<!DOCTYPE html><html><script>1</script></html>']);
    $r = $this->get("/api/pedidos/{$p->id}/anexos/{$id}")->assertOk();
    expect($r->headers->get('content-type'))->toStartWith('text/plain')
        ->and($r->headers->get('x-content-type-options'))->toBe('nosniff');
});

it('um pendente antigo editado para licenca ainda aceita anexos durante a janela', function () {
    Sanctum::actingAs($u = User::factory()->create());
    $p = caPedido($u);
    DB::table('pedidos')->where('id', $p->id)->update(['created_at' => now()->subDays(3)]);
    $this->putJson("/api/pedidos/{$p->id}", caCorpo(['tipo' => 'licenca']))->assertOk()->assertJsonPath('data.estado', 'aprovado');
    caAnexar($p->id)->assertCreated();
    $this->travel(16)->minutes();
    caAnexar($p->id)->assertStatus(409);
});

it('quem criou por outra pessoa sem aprovar nao abre nem remove anexos (D14)', function () {
    Sanctum::actingAs($autor = User::factory()->create());
    $dono = caColega($autor);
    $p = caPedido($dono, ['criado_por' => $autor->id]);
    $anexo = $p->anexos()->create(['nome' => 'a.txt', 'mime' => 'text/plain', 'tamanho' => 3]);
    $anexo->conteudo()->create(['conteudo' => 'ola']);
    $this->getJson("/api/pedidos/{$p->id}/anexos/{$anexo->id}")->assertNotFound();
    $this->deleteJson("/api/pedidos/{$p->id}/anexos/{$anexo->id}")->assertNotFound();
});
