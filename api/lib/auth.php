<?php
declare(strict_types=1);

function map_user(array $row): array
{
    return [
        'id' => (string) $row['id'],
        'name' => (string) $row['name'],
        'username' => (string) $row['username'],
        'role' => (string) $row['role'],
        'passwordHash' => '',
        'createdAt' => iso_ts($row['created_at'] ?? null),
        'updatedAt' => iso_ts($row['updated_at'] ?? null),
    ];
}

function iso_ts(mixed $value): string
{
    if ($value instanceof DateTimeInterface) {
        return $value->format(DateTimeInterface::ATOM);
    }
    if (is_string($value) && $value !== '') {
        $ts = strtotime($value);
        if ($ts !== false) {
            return gmdate('Y-m-d\TH:i:s\Z', $ts);
        }
    }
    return gmdate('Y-m-d\TH:i:s\Z');
}

function read_cms_token(): ?string
{
    $header = $_SERVER['HTTP_X_CMS_TOKEN'] ?? '';
    if (is_string($header) && trim($header) !== '') {
        return trim($header);
    }
    $body = read_json_body();
    if (isset($body['token']) && is_string($body['token'])) {
        return trim($body['token']);
    }
    return null;
}

function find_session_user(?string $token): ?array
{
    if ($token === null || $token === '') {
        return null;
    }
    $stmt = db()->prepare(
        'SELECT u.id, u.name, u.username, u.role, u.created_at, u.updated_at
         FROM cms_sessions s
         JOIN cms_users u ON u.id = s.user_id
         WHERE s.token = :token
         LIMIT 1'
    );
    $stmt->execute(['token' => $token]);
    $row = $stmt->fetch();
    return $row ?: null;
}

function require_user(?string $token = null): array
{
    $user = find_session_user($token ?? read_cms_token());
    if (!$user) {
        json_error('Сессия CMS истекла. Войдите снова.', 401);
    }
    return $user;
}

function require_role(array $user, string ...$roles): void
{
    if (!in_array((string) $user['role'], $roles, true)) {
        json_error('Недостаточно прав.', 403);
    }
}

/**
 * Accepts bcrypt hashes. Also accepts legacy browser btoa("pkmotors:password")
 * so old localStorage users can be migrated once.
 */
function verify_password(string $password, string $storedHash): bool
{
    if ($storedHash !== '' && password_verify($password, $storedHash)) {
        return true;
    }

    $legacy = base64_encode('pkmotors:' . trim($password));
    return hash_equals($storedHash, $legacy);
}
