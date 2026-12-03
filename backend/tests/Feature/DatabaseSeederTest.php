<?php

use App\Models\Empresa;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\ProducaoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function semear(string $ambiente, string $seeder = DatabaseSeeder::class): void
{
    app()->detectEnvironment(fn () => $ambiente);

    // --force: sem ele o db:seed pede confirmação em production.
    test()->artisan('db:seed', ['--class' => $seeder, '--force' => true])->assertSuccessful();
}

it('não cria utilizadores nem empresa fora de local e testing', function (string $ambiente) {
    semear($ambiente);

    expect(app()->environment())->toBe($ambiente)
        ->and(User::withTrashed()->count())->toBe(0)
        ->and(Empresa::count())->toBe(0);
})->with(['production', 'staging', 'prod']);

it('cria as contas de teste em local e testing, sem duplicar', function (string $ambiente) {
    semear($ambiente);
    semear($ambiente);

    expect(Empresa::pluck('nome')->all())->toBe(['Empresa Demo'])
        ->and(User::orderBy('email')->pluck('papel', 'email')->all())->toBe([
            'admin@vatech.test' => 'admin',
            'funcionario@vatech.test' => 'funcionario',
        ]);
})->with(['local', 'testing']);

it('mantém o ProducaoSeeder a criar só o admin em production', function () {
    $vars = ['ADMIN_EMAIL' => 'chefe@exemplo.test', 'ADMIN_PASSWORD' => 'segredo-so-de-teste', 'EMPRESA_NOME' => 'Empresa Real'];
    $antes = [$_SERVER, $_ENV];

    try {
        foreach ($vars as $chave => $valor) {
            $_SERVER[$chave] = $_ENV[$chave] = $valor;
        }

        semear('production', ProducaoSeeder::class);

        expect(User::pluck('papel', 'email')->all())->toBe(['chefe@exemplo.test' => 'admin'])
            ->and(Empresa::pluck('nome')->all())->toBe(['Empresa Real']);
    } finally {
        [$_SERVER, $_ENV] = $antes;
    }
});
