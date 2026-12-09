<?php
declare(strict_types=1);

namespace App\Local;

/**
 * Chave universal dos apps Caseart, gerada e administrada SÓ pelo Caseart Documents
 * (projeto Documents, electron/cripto.cjs). Este site apenas a lê, neste computador:
 *
 *  - OneDrive\Caseart Sync\Documents\Data\chave.json → id da chave-mestra (e a cópia cifrada
 *    com a chave de recuperação, que só o Documents usa).
 *  - %APPDATA%\Caseart Documents\chave-dados.bin → a chave-mestra deste PC, cifrada pelo
 *    safeStorage do Electron: "v10" + nonce (12) + AES-256-GCM (tag de 16 no fim), com a chave
 *    de "Local State" (os_crypt.encrypted_key = "DPAPI" + blob protegido pelo Windows).
 *  - O Windows abre o blob (DPAPI, conta do usuário atual) via PowerShell.
 *
 * A chave fica só na memória desta requisição: nunca é gravada, nunca vai ao servidor.
 * PC não liberado no Documents → mensagem para abrir o Documents e liberar.
 */
final class CaseartKey
{
    private static ?array $cache = null;

    /** Pasta "Caseart Sync" do OneDrive (CASEART_SYNC permite apontar outra). */
    public static function syncDir(): string
    {
        $dir = getenv('CASEART_SYNC') ?: ((getenv('OneDrive') ?: '') !== '' ? getenv('OneDrive') . DIRECTORY_SEPARATOR . 'Caseart Sync' : '');
        if ($dir === '' || !is_dir($dir)) {
            throw new \RuntimeException('Pasta "Caseart Sync" do OneDrive não encontrada neste computador.');
        }
        return rtrim($dir, '\\/');
    }

    /** @return array{id: string, key: string} chave-mestra (32 bytes) @throws \RuntimeException */
    public static function load(): array
    {
        if (self::$cache !== null) {
            return self::$cache;
        }
        $unlock = 'Abra o Caseart Documents e libere este computador com a chave de recuperação (Administração › Proteção dos dados).';

        $file = self::syncDir() . '/Documents/Data/chave.json';
        $info = is_file($file) ? json_decode(preg_replace('/^\xEF\xBB\xBF/', '', (string) file_get_contents($file)) ?? '', true) : null;
        if (!is_array($info) || ($info['caseart'] ?? '') !== 'chave' || !is_string($info['id'] ?? null)) {
            throw new \RuntimeException('A proteção dos dados do Caseart Documents não está ativada (Documents\\Data\\chave.json não encontrado).');
        }

        $appData = (getenv('APPDATA') ?: '') . '/Caseart Documents';
        $state = is_file($appData . '/Local State') ? json_decode((string) file_get_contents($appData . '/Local State'), true) : null;
        $wrapped = base64_decode((string) ($state['os_crypt']['encrypted_key'] ?? ''), true);
        $bin = is_file($appData . '/chave-dados.bin') ? (string) file_get_contents($appData . '/chave-dados.bin') : '';
        if ($wrapped === false || !str_starts_with($wrapped, 'DPAPI') || $bin === '') {
            throw new \RuntimeException('Este computador ainda não foi liberado. ' . $unlock);
        }
        if (!str_starts_with($bin, 'v10') || strlen($bin) < 3 + 12 + 16 + 1) {
            throw new \RuntimeException('Formato da chave do Caseart Documents não reconhecido (o Electron pode ter mudado). Os dados continuam seguros no OneDrive.');
        }

        $osKey = self::dpapiUnprotect(substr($wrapped, 5));
        $plain = openssl_decrypt(substr($bin, 15, -16), 'aes-256-gcm', $osKey, OPENSSL_RAW_DATA, substr($bin, 3, 12), substr($bin, -16));
        $local = $plain === false ? null : json_decode($plain, true);
        $key = is_array($local) ? base64_decode((string) ($local['chave'] ?? ''), true) : false;
        if ($key === false || strlen($key) !== 32) {
            throw new \RuntimeException('Não foi possível abrir a chave do Caseart Documents neste computador. ' . $unlock);
        }
        if (($local['id'] ?? null) !== $info['id']) {
            throw new \RuntimeException('A chave deste computador é de outra proteção (o chave.json mudou). ' . $unlock);
        }
        return self::$cache = ['id' => $info['id'], 'key' => $key];
    }

    /** Windows DPAPI (conta do usuário atual), pelo PowerShell. @throws \RuntimeException */
    private static function dpapiUnprotect(string $blob): string
    {
        if (PHP_OS_FAMILY !== 'Windows') {
            throw new \RuntimeException('A chave do Caseart Documents só pode ser lida no Windows.');
        }
        $script = '$ErrorActionPreference="Stop";Add-Type -AssemblyName System.Security;'
            . '$b=[Convert]::FromBase64String([Console]::In.ReadToEnd().Trim());'
            . '$o=[Security.Cryptography.ProtectedData]::Unprotect($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser);'
            . '[Console]::Out.Write([Convert]::ToBase64String($o))';
        $cmd = ['powershell.exe', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
            '-EncodedCommand', base64_encode(mb_convert_encoding($script, 'UTF-16LE', 'UTF-8'))];
        $proc = proc_open($cmd, [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes);
        if (!is_resource($proc)) {
            throw new \RuntimeException('Não foi possível abrir a proteção do Windows (PowerShell).');
        }
        fwrite($pipes[0], base64_encode($blob));
        fclose($pipes[0]);
        $out = stream_get_contents($pipes[1]);
        stream_get_contents($pipes[2]);
        fclose($pipes[1]);
        fclose($pipes[2]);
        $key = proc_close($proc) === 0 ? base64_decode(trim((string) $out), true) : false;
        if ($key === false || strlen($key) !== 32) {
            throw new \RuntimeException('O Windows não liberou a chave do Caseart Documents (outra conta do Windows?).');
        }
        return $key;
    }
}
