<?php

namespace App\Console\Commands;

use App\Models\Pedido;
use App\Models\RegistoAtividade;
use Illuminate\Console\Command;

class LimparHistorico extends Command
{
    protected $signature = 'historico:limpar';

    protected $description = 'Apaga o histórico de atividade e os pedidos antigos com mais de historico.retencao_meses';

    public function handle(): int
    {
        $limite = now()->subMonths(max(1, (int) config('historico.retencao_meses', 6)));
        $apagados = 0;

        do {
            $n = RegistoAtividade::where('created_at', '<', $limite)->limit(1000)->delete();
            $apagados += $n;
        } while ($n > 0);

        $this->info("Histórico: {$apagados} linhas apagadas (anteriores a {$limite->toDateString()}).");

        // Pedidos terminados há mais do limite. Os aprovados do ano corrente e do anterior ficam:
        // contam para o saldo de férias e para os dias transitados.
        $inicioAnoAnterior = now()->subYear()->startOfYear()->toDateString();
        $pedidos = 0;
        do {
            $ids = Pedido::whereDate('data_fim', '<', $limite->toDateString())
                ->where('estado', '!=', 'pendente')
                ->where(fn ($q) => $q->where('estado', '!=', 'aprovado')->orWhereDate('data_fim', '<', $inicioAnoAnterior))
                ->limit(500)->pluck('id');
            Pedido::whereIn('id', $ids)->delete();
            $pedidos += $ids->count();
        } while ($ids->isNotEmpty());

        $this->info("Pedidos: {$pedidos} apagados (terminados antes de {$limite->toDateString()}).");

        return self::SUCCESS;
    }
}
