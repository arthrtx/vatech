<?php

namespace App\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;

class AgendaRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'de' => ['required', 'date_format:Y-m-d', 'after_or_equal:1900-01-01'],
            'ate' => ['bail', 'required', 'date_format:Y-m-d', 'after_or_equal:de', 'before_or_equal:2100-12-31', function (string $campo, mixed $ate, Closure $falha) {
                $de = $this->input('de');
                if (is_string($de) && strtotime($de) !== false && (strtotime($ate) - strtotime($de)) / 86400 > StorePedidoRequest::MAX_DIAS) {
                    $falha('O intervalo não pode ter mais de 2 anos.');
                }
            }],
        ];
    }

    public function messages(): array
    {
        return [
            'de.required' => 'A data inicial é obrigatória.',
            'de.date_format' => 'A data inicial tem de estar no formato AAAA-MM-DD.',
            'ate.required' => 'A data final é obrigatória.',
            'ate.date_format' => 'A data final tem de estar no formato AAAA-MM-DD.',
            'ate.after_or_equal' => 'A data final não pode ser anterior à data inicial.',
            'de.after_or_equal' => 'A data inicial é demasiado antiga.',
            'ate.before_or_equal' => 'A data final é demasiado distante.',
        ];
    }
}
