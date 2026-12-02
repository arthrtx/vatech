<?php

namespace App\Support;

use finfo;

/** Tipo de um ficheiro carregado, sempre a partir do que o servidor detecta: o declarado pelo cliente não conta. */
class TipoFicheiro
{
    /** Texto e marcação (HTML, XML, SVG, scripts) saem como texto simples, para o browser nunca os executar. */
    public static function seguro(?string $detectado): string
    {
        $mime = strtolower((string) $detectado);
        if ($mime === '') {
            return 'application/octet-stream';
        }

        return str_starts_with($mime, 'text/') || preg_match('/html|xml|svg|script/', $mime) && ! str_contains($mime, 'officedocument')
            ? 'text/plain'
            : $mime;
    }

    public static function dosBytes(string $bytes): string
    {
        return self::seguro((new finfo(FILEINFO_MIME_TYPE))->buffer($bytes) ?: null);
    }
}
