<?php

namespace App\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;

class StorePedidoRequest extends FormRequest
{
    /** Limites das datas: sem teto, o resumo de RH percorre ano a ano e pode nunca acabar. */
    public const DATA_MINIMA = '2000-01-01';

    public const ANOS_A_FRENTE = 5;

    public const MAX_DIAS = 731;

    /** Cada tipo de pedido tem a sua permissão; tipo desconhecido segue para a validação (422). */
    public function authorize(): bool
    {
        $chave = ['ferias' => 'pedir_ferias', 'ausencia' => 'pedir_ausencia', 'licenca' => 'pedir_licenca'][$this->input('tipo')] ?? null;

        $porOutro = $this->input('user_id') !== null && (int) $this->input('user_id') !== $this->user()?->id;

        return ($chave === null || (bool) $this->user()?->temPermissao($chave))
            && (! $porOutro || (bool) $this->user()?->temPermissao('pedir_por_outros'));
    }

    protected function failedAuthorization(): void
    {
        throw new HttpResponseException(response()->json(['message' => 'Sem permissão.'], 403));
    }

    public function rules(): array
    {
        return [
            // Só tem efeito em POST: pedir em nome de outra pessoa (D14). No PUT o dono do pedido não muda.
            'user_id' => ['nullable', 'integer'],
            'tipo' => ['required', Rule::in(['ferias', 'ausencia', 'licenca'])],
            'subtipo' => ['nullable', Rule::in(['medica', 'documentacao', 'falta_justificada'])],
            'data_inicio' => ['required', 'date_format:Y-m-d', 'after_or_equal:'.self::DATA_MINIMA],
            'data_fim' => ['bail', 'required', 'date_format:Y-m-d', 'after_or_equal:data_inicio', 'before_or_equal:'.(now()->year + self::ANOS_A_FRENTE).'-12-31', $this->duracaoMaxima(...)],
            // Horas opcionais; o fim é obrigatório com o início e vem depois dele.
            'hora_inicio' => ['nullable', 'date_format:H:i'],
            'hora_fim' => ['nullable', 'date_format:H:i', 'required_with:hora_inicio', 'after:hora_inicio'],
            'observacao' => ['nullable', 'string', 'max:2000'],
            'urgente' => ['nullable', 'boolean'],
            // Cor escolhida pelo utilizador para o calendario da equipa.
            'cor' => ['nullable', Rule::in(['verde', 'violeta', 'laranja', 'pessego', 'escuro'])],
        ];
    }

    private function duracaoMaxima(string $campo, mixed $fim, Closure $falha): void
    {
        $inicio = $this->input('data_inicio');
        if (is_string($inicio) && strtotime($inicio) !== false && (strtotime($fim) - strtotime($inicio)) / 86400 > self::MAX_DIAS) {
            $falha('O pedido não pode durar mais de 2 anos.');
        }
    }
}
