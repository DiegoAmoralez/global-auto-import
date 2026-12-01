<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$user = require_user();
require_role($user, 'admin');

if ($method === 'GET') {
    $rows = db()->query('SELECT id, name, username, role, created_at, updated_at FROM cms_users ORDER BY created_at ASC')->fetchAll();
    json_ok(['users' => array_map('map_user', $rows)]);
}

if ($method === 'POST') {
    $body = read_json_body();
    $name = trim((string) ($body['name'] ?? ''));
    $username = strtolower(trim((string) ($body['username'] ?? '')));
    $password = (string) ($body['password'] ?? '');
    $role = (string) ($body['role'] ?? 'editor');

    if ($username === '' || strlen($password) < 6) {
        json_error('Заполните логин и пароль минимум из 6 символов.');
    }
    if (!in_array($role, ['admin', 'editor', 'viewer'], true)) {
        json_error('Некорректная роль.');
    }

    $exists = db()->prepare('SELECT id FROM cms_users WHERE LOWER(username) = :username LIMIT 1');
    $exists->execute(['username' => $username]);
    if ($exists->fetch()) {
        json_error('Пользователь с таким логином уже существует.');
    }

    $id = uuid_v4();
    $ins = db()->prepare(
        'INSERT INTO cms_users (id, name, username, password_hash, role) VALUES (:id, :name, :username, :hash, :role)'
    );
    $ins->execute([
        'id' => $id,
        'name' => $name !== '' ? $name : $username,
        'username' => $username,
        'hash' => password_hash($password, PASSWORD_DEFAULT),
        'role' => $role,
    ]);

    $stmt = db()->prepare('SELECT id, name, username, role, created_at, updated_at FROM cms_users WHERE id = :id');
    $stmt->execute(['id' => $id]);
    $created = $stmt->fetch();
    json_ok(['user' => map_user($created ?: [])]);
}

if ($method === 'DELETE') {
    $body = read_json_body();
    $userId = trim((string) ($body['userId'] ?? $_GET['userId'] ?? ''));
    if ($userId === '') {
        json_error('Не указан userId.');
    }
    if ($userId === (string) $user['id']) {
        json_error('Нельзя удалить текущую учетку.');
    }

    $stmt = db()->prepare('SELECT id, role FROM cms_users WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $userId]);
    $target = $stmt->fetch();
    if (!$target) {
        json_error('Пользователь не найден.', 404);
    }

    // Allow deleting other admins, but never remove the last remaining admin.
    if (($target['role'] ?? '') === 'admin') {
        $adminCount = (int) db()->query("SELECT COUNT(*) FROM cms_users WHERE role = 'admin'")->fetchColumn();
        if ($adminCount <= 1) {
            json_error('Нельзя удалить последнего администратора.');
        }
    }

    // Clear sessions first so hosts without ON DELETE CASCADE still succeed.
    $sess = db()->prepare('DELETE FROM cms_sessions WHERE user_id = :id');
    $sess->execute(['id' => $userId]);
    $del = db()->prepare('DELETE FROM cms_users WHERE id = :id');
    $del->execute(['id' => $userId]);

    json_ok(['userId' => $userId]);
}

json_error('Метод не поддерживается.', 405);
