<?php
declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $cfg = app_config()['db'] ?? [];
    $host = (string) ($cfg['host'] ?? 'localhost');
    $port = (int) ($cfg['port'] ?? 3306);
    $name = (string) ($cfg['name'] ?? '');
    $user = (string) ($cfg['user'] ?? '');
    $pass = (string) ($cfg['pass'] ?? '');
    $charset = (string) ($cfg['charset'] ?? 'utf8mb4');

    if ($name === '' || $user === '') {
        json_error('Не заданы параметры БД в config.php.', 503);
    }

    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset={$charset}";
    try {
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (Throwable $e) {
        json_error('Не удалось подключиться к MySQL: проверьте config.php.', 503);
    }

    return $pdo;
}
