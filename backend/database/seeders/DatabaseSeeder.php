<?php

namespace Database\Seeders;

use App\Models\Empresa;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** Idempotente: corre a cada arranque do container. Contas com password de dev: só em local e testing. */
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            $this->command?->warn('Fora de local/testing: contas de teste não criadas. Use o ProducaoSeeder.');

            return;
        }

        $empresa = Empresa::firstOrCreate(['nome' => 'Empresa Demo']);

        User::firstOrCreate(
            ['email' => 'admin@vatech.test'],
            ['empresa_id' => $empresa->id, 'nome' => 'Admin Demo', 'papel' => 'admin', 'email_verified_at' => now(), 'password' => 'password'],
        );
        User::firstOrCreate(
            ['email' => 'funcionario@vatech.test'],
            ['empresa_id' => $empresa->id, 'nome' => 'Funcionario Demo', 'papel' => 'funcionario', 'email_verified_at' => now(), 'password' => 'password'],
        );
    }
}
