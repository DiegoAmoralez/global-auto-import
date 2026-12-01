<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

require_method('POST');

$user = require_user();
require_role($user, 'admin', 'editor');

$body = read_json_body();
$content = $body['content'] ?? null;
if (!is_array($content)) {
    json_error('Нет поля content.');
}

$encoded = json_encode($content, JSON_UNESCAPED_UNICODE);
if ($encoded === false) {
    json_error('Не удалось сериализовать content.');
}

// Intentional overwrite: authenticated admin/editor save only.
// Public seed lives in content.php and must stay INSERT IGNORE (never UPDATE).
$stmt = db()->prepare(
    "INSERT INTO cms_content (id, content) VALUES ('main', :content)
     ON DUPLICATE KEY UPDATE content = VALUES(content), updated_at = CURRENT_TIMESTAMP"
);
$stmt->execute(['content' => $encoded]);

json_ok(['updatedAt' => gmdate('Y-m-d\TH:i:s\Z')]);
