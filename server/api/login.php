<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

require_method('POST');

$body = read_json_body();
$username = strtolower(trim((string) ($body['username'] ?? '')));
// Trim password: localStorage auth trims; trailing spaces must not force a false 401 → local: fallback.
$password = trim((string) ($body['password'] ?? ''));

if ($username === '' || $password === '') {
    json_error('Укажите логин и пароль.');
}

$stmt = db()->prepare('SELECT * FROM cms_users WHERE LOWER(username) = :username LIMIT 1');
$stmt->execute(['username' => $username]);
$user = $stmt->fetch();

if (!$user || !verify_password($password, (string) $user['password_hash'])) {
    json_error('Неверный логин или пароль.', 401);
}

// Upgrade legacy base64 hash to bcrypt on successful login
if (!str_starts_with((string) $user['password_hash'], '$2')) {
    $upgrade = db()->prepare('UPDATE cms_users SET password_hash = :hash, updated_at = CURRENT_TIMESTAMP WHERE id = :id');
    $upgrade->execute([
        'hash' => password_hash($password, PASSWORD_DEFAULT),
        'id' => $user['id'],
    ]);
}

$token = uuid_v4();
$ins = db()->prepare('INSERT INTO cms_sessions (token, user_id) VALUES (:token, :user_id)');
$ins->execute(['token' => $token, 'user_id' => $user['id']]);

json_ok([
    'session' => [
        'userId' => (string) $user['id'],
        'token' => $token,
        'createdAt' => gmdate('Y-m-d\TH:i:s\Z'),
    ],
    'user' => map_user($user),
]);
