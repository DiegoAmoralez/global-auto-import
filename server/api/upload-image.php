<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

require_method('POST');

$user = require_user();
require_role($user, 'admin', 'editor');

$contentType = strtolower(explode(';', $_SERVER['CONTENT_TYPE'] ?? 'application/octet-stream')[0]);
$allowed = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
];

$raw = file_get_contents('php://input');
if ($raw === false || $raw === '') {
    json_error('Пустое тело запроса.');
}

$maxBytes = 10 * 1024 * 1024;
if (strlen($raw) > $maxBytes) {
    json_error('Файл больше 10 МБ.', 413);
}

$fileNameHeader = $_SERVER['HTTP_X_FILE_NAME'] ?? 'photo.jpg';
$fileName = rawurldecode((string) $fileNameHeader);
$safeName = preg_replace('/[^a-zA-Z0-9._-]/', '-', $fileName) ?: 'photo.jpg';

$ext = strtolower(pathinfo($safeName, PATHINFO_EXTENSION));
if (!isset($allowed[$contentType])) {
    // Guess from extension
    $byExt = ['jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'gif' => 'image/gif'];
    if (!isset($byExt[$ext])) {
        json_error('Допустимы только JPEG, PNG, WebP, GIF.');
    }
    $contentType = $byExt[$ext];
}

$extOut = $allowed[$contentType];
$unique = uuid_v4();
$relativeDir = 'uploads/cms';
$relativePath = $relativeDir . '/' . time() . '-' . $unique . '-' . pathinfo($safeName, PATHINFO_FILENAME) . '.' . $extOut;

// httpdocs root = parent of api/
$httpdocs = dirname(__DIR__);
$absPath = $httpdocs . '/' . $relativePath;
$absDir = dirname($absPath);

if (!is_dir($absDir) && !mkdir($absDir, 0775, true) && !is_dir($absDir)) {
    json_error('Не удалось создать папку uploads/cms. Проверьте права на запись.', 503);
}

if (file_put_contents($absPath, $raw) === false) {
    json_error('Не удалось сохранить файл.', 503);
}

$siteUrl = rtrim((string) (app_config()['site_url'] ?? ''), '/');
$urlPath = '/' . $relativePath;
$publicUrl = $siteUrl !== '' ? $siteUrl . $urlPath : $urlPath;

json_ok(['url' => $publicUrl, 'path' => $urlPath]);
