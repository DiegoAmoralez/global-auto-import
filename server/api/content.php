<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

require_method('GET', 'POST');

$stmt = db()->query("SELECT content, updated_at FROM cms_content WHERE id = 'main' LIMIT 1");
$row = $stmt->fetch();

if ($row && !empty($row['content'])) {
    $content = json_decode((string) $row['content'], true);
    json_ok([
        'content' => is_array($content) ? $content : null,
        'updatedAt' => iso_ts($row['updated_at'] ?? null),
    ]);
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $body = read_json_body();
    $seed = $body['content'] ?? null;
    if (!is_array($seed)) {
        json_ok(['content' => null]);
    }

    $encoded = json_encode($seed, JSON_UNESCAPED_UNICODE);
    $ins = db()->prepare(
        "INSERT INTO cms_content (id, content) VALUES ('main', :content)
         ON DUPLICATE KEY UPDATE content = VALUES(content), updated_at = CURRENT_TIMESTAMP"
    );
    $ins->execute(['content' => $encoded]);

    json_ok([
        'content' => $seed,
        'updatedAt' => gmdate('Y-m-d\TH:i:s\Z'),
    ]);
}

json_ok(['content' => null]);
