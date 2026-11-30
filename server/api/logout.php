<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

require_method('POST');

$token = read_cms_token();
if ($token) {
    $stmt = db()->prepare('DELETE FROM cms_sessions WHERE token = :token');
    $stmt->execute(['token' => $token]);
}

json_ok();
