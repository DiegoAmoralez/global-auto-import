<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

// Layout on Plesk: httpdocs/api/{endpoints}.php + httpdocs/api/lib/*.php + httpdocs/api/config.php
$configPath = dirname(__DIR__) . '/config.php';

if (!is_file($configPath)) {
    http_response_code(503);
    echo json_encode([
        'ok' => false,
        'error' => 'API config.php не найден. Скопируйте config.example.php → config.php и заполните БД.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

/** @var array<string,mixed> $CONFIG */
$CONFIG = require $configPath;

require_once __DIR__ . '/response.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/leads_mail.php';

$origins = $CONFIG['cors_origins'] ?? [];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (is_array($origins) && $origin !== '' && in_array($origin, $origins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
}
header('Access-Control-Allow-Headers: Content-Type, X-Cms-Token, X-File-Name');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function app_config(): array
{
    global $CONFIG;
    return $CONFIG;
}

function read_json_body(): array
{
    static $cached = null;
    if (is_array($cached)) {
        return $cached;
    }
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        $cached = [];
        return $cached;
    }
    $decoded = json_decode($raw, true);
    $cached = is_array($decoded) ? $decoded : [];
    return $cached;
}

function uuid_v4(): string
{
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}
