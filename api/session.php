<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

require_method('GET');

$user = find_session_user(read_cms_token());
if (!$user) {
    json_ok(['user' => null]);
}

json_ok(['user' => map_user($user)]);
