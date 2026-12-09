<?php
declare(strict_types=1);

namespace App\Dev;

/** Desfazer do popup de CSS: o arquivo mudou depois da gravação (pede confirmação para forçar). */
final class UndoConflict extends \RuntimeException
{
}
