<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

require_method('GET', 'POST');

/**
 * Read the singleton cms_content row.
 * A present row means install/seed must be a no-op — never overwrite via this endpoint.
 *
 * @return array{content: ?array, updatedAt: ?string}|null null when the row is missing
 */
function cms_read_main_row(): ?array
{
    $stmt = db()->query("SELECT content, updated_at FROM cms_content WHERE id = 'main' LIMIT 1");
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }

    $decoded = json_decode((string) ($row['content'] ?? ''), true);

    return [
        'content' => is_array($decoded) ? $decoded : null,
        'updatedAt' => iso_ts($row['updated_at'] ?? null),
    ];
}

$existing = cms_read_main_row();
if ($existing !== null) {
    // Row already installed — return it. Do not seed or UPDATE here.
    json_ok([
        'content' => $existing['content'],
        'updatedAt' => $existing['updatedAt'],
        'exists' => true,
        'seeded' => false,
    ]);
}

// Empty DB: GET reports missing; POST may insert seed once.
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_ok([
        'content' => null,
        'exists' => false,
        'seeded' => false,
    ]);
}

$body = read_json_body();
$seed = $body['content'] ?? null;
if (!is_array($seed)) {
    json_ok([
        'content' => null,
        'exists' => false,
        'seeded' => false,
    ]);
}

$encoded = json_encode($seed, JSON_UNESCAPED_UNICODE);
if ($encoded === false) {
    json_error('Не удалось сериализовать seed content.');
}

// Insert-only. Never ON DUPLICATE KEY UPDATE — concurrent boot/seed must not wipe prod CMS.
$ins = db()->prepare(
    "INSERT IGNORE INTO cms_content (id, content) VALUES ('main', :content)"
);
$ins->execute(['content' => $encoded]);
$didInsert = $ins->rowCount() > 0;

// Re-read so a concurrent winner's row wins over our seed payload.
$after = cms_read_main_row();
if ($after === null) {
    json_ok([
        'content' => null,
        'exists' => false,
        'seeded' => false,
    ]);
}

json_ok([
    'content' => $after['content'] ?? $seed,
    'updatedAt' => $after['updatedAt'] ?? gmdate('Y-m-d\TH:i:s\Z'),
    'exists' => true,
    'seeded' => $didInsert,
]);
