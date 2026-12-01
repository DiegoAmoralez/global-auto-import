<?php
declare(strict_types=1);

function is_email(string $value): bool
{
    return (bool) filter_var($value, FILTER_VALIDATE_EMAIL);
}

function normalize_telegram_chat_id(string $value): ?string
{
    $trimmed = preg_replace('/\s+/', '', trim($value)) ?? '';
    if ($trimmed === '') {
        return null;
    }
    if (preg_match('/^--\d+$/', $trimmed)) {
        $trimmed = substr($trimmed, 1);
    }
    if (str_starts_with($trimmed, '@')) {
        return $trimmed;
    }
    if (preg_match('/^-?\d+$/', $trimmed)) {
        return $trimmed;
    }
    if (preg_match('#(?:https?://)?t\.me/([A-Za-z0-9_]+)#i', $trimmed, $m)) {
        return '@' . $m[1];
    }
    if (preg_match('/^[A-Za-z0-9_]{3,}$/', $trimmed)) {
        return '@' . $trimmed;
    }
    return $trimmed;
}

/** Bot token from config.php — never store in public CMS content. */
function telegram_bot_token(): string
{
    return trim((string) (app_config()['telegram_bot_token'] ?? ''));
}

/**
 * Optional chat_id from config: telegram_chat_id, or legacy telegram_chat_fallback.
 */
function telegram_chat_id_from_config(): ?string
{
    $cfg = app_config();
    foreach (['telegram_chat_id', 'telegram_chat_fallback'] as $key) {
        $raw = trim((string) ($cfg[$key] ?? ''));
        if ($raw === '') {
            continue;
        }
        $normalized = normalize_telegram_chat_id($raw);
        if ($normalized) {
            return $normalized;
        }
    }
    return null;
}

/**
 * Resolve chat_id from recent bot updates after the admin pressed Start (/start).
 * Prefers the latest private chat; falls back to any chat that messaged the bot.
 * Requires no active webhook (getUpdates long-polling mode).
 */
function resolve_telegram_chat_from_updates(string $token): ?string
{
    $token = trim($token);
    if ($token === '') {
        return null;
    }

    $url = 'https://api.telegram.org/bot' . rawurlencode($token) . '/getUpdates?limit=100&allowed_updates=' . rawurlencode('["message","my_chat_member"]');
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15,
    ]);
    $body = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $decoded = is_string($body) ? json_decode($body, true) : null;
    if ($status >= 400 || !is_array($decoded) || empty($decoded['ok']) || !is_array($decoded['result'] ?? null)) {
        return null;
    }

    $privateId = null;
    $anyId = null;
    foreach (array_reverse($decoded['result']) as $update) {
        if (!is_array($update)) {
            continue;
        }
        $chat = null;
        if (isset($update['message']['chat']) && is_array($update['message']['chat'])) {
            $chat = $update['message']['chat'];
        } elseif (isset($update['my_chat_member']['chat']) && is_array($update['my_chat_member']['chat'])) {
            $chat = $update['my_chat_member']['chat'];
        }
        if (!$chat || !isset($chat['id'])) {
            continue;
        }
        $id = (string) $chat['id'];
        $type = (string) ($chat['type'] ?? '');
        if ($anyId === null) {
            $anyId = $id;
        }
        if ($type === 'private') {
            $privateId = $id;
            break;
        }
    }

    return $privateId ?? $anyId;
}

function load_cms_site_settings(): array
{
    $stmt = db()->query("SELECT content FROM cms_content WHERE id = 'main' LIMIT 1");
    $row = $stmt->fetch();
    if (!$row || empty($row['content'])) {
        return [];
    }
    $content = json_decode((string) $row['content'], true);
    if (!is_array($content)) {
        return [];
    }
    $settings = $content['siteSettings'] ?? [];
    return is_array($settings) ? $settings : [];
}

function build_lead_email(array $submission, string $brand): array
{
    $titles = [
        'calculator' => 'Калькулятор — новая заявка',
        'vip_calculator' => 'VIP-калькулятор США — новая заявка',
        'contacts' => 'Контакты — новая заявка',
        'in_stock_booking' => 'Бронирование авто в наличии',
        'chat' => 'Чат-виджет — новое сообщение',
    ];
    $sections = [
        'calculator' => 'Калькулятор стоимости под ключ',
        'vip_calculator' => 'Калькулятор доставки из США',
        'contacts' => 'Форма на главной / контакты',
        'in_stock_booking' => 'Модальное окно «Забронировать»',
        'chat' => 'Виджет чата',
    ];

    $source = (string) ($submission['source'] ?? 'contacts');
    $title = $titles[$source] ?? 'Новая заявка';
    $section = $sections[$source] ?? $source;
    $when = (new DateTimeImmutable('now', new DateTimeZone('Europe/Minsk')))->format('d.m.Y H:i');
    $pageUrl = (string) ($submission['pageUrl'] ?? '');

    $lines = [$title, "Источник: {$section}", "Дата: {$when}"];
    if ($pageUrl !== '') {
        $lines[] = "Страница: {$pageUrl}";
    }

    $contact = is_array($submission['contact'] ?? null) ? $submission['contact'] : [];
    $context = is_array($submission['context'] ?? null) ? $submission['context'] : [];

    $lines[] = '';
    $lines[] = 'Контакты клиента';
    foreach (['name' => 'Имя', 'email' => 'Email', 'phone' => 'Телефон', 'messenger' => 'Telegram / WhatsApp'] as $key => $label) {
        $val = trim((string) ($contact[$key] ?? ''));
        if ($val !== '') {
            $lines[] = "{$label}: {$val}";
        }
    }

    if ($context !== []) {
        $lines[] = '';
        $lines[] = 'Детали';
        foreach ($context as $key => $value) {
            if ($value === null || $value === '') {
                continue;
            }
            if (is_bool($value)) {
                $value = $value ? 'Да' : 'Нет';
            }
            $lines[] = "{$key}: {$value}";
        }
    }

    $text = implode("\n", $lines);
    $html = '<pre style="font-family:Arial,Helvetica,sans-serif;white-space:pre-wrap;">'
        . htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')
        . '</pre>';

    return [
        'subject' => "{$title} | {$brand}",
        'text' => $text,
        'html' => $html,
    ];
}

function send_lead_email(string $to, string $subject, string $text, string $html, ?string $replyTo = null): void
{
    $cfg = app_config();
    $apiKey = trim((string) ($cfg['resend_api_key'] ?? ''));
    if ($apiKey !== '') {
        $from = trim((string) ($cfg['resend_from'] ?? 'PKMOTORS <noreply@localhost>'));
        $payload = [
            'from' => $from,
            'to' => [$to],
            'subject' => $subject,
            'text' => $text,
            'html' => $html,
        ];
        if ($replyTo) {
            $payload['reply_to'] = $replyTo;
        } elseif (!empty($cfg['resend_reply_to'])) {
            $payload['reply_to'] = $cfg['resend_reply_to'];
        }

        $ch = curl_init('https://api.resend.com/emails');
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $apiKey,
                'Content-Type: application/json',
            ],
            CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
            CURLOPT_TIMEOUT => 20,
        ]);
        $body = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        if ($body === false || $status >= 400) {
            throw new RuntimeException($err !== '' ? $err : ('Resend HTTP ' . $status));
        }
        return;
    }

    $from = trim((string) ($cfg['resend_from'] ?? 'PKMOTORS <noreply@localhost>'));
    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'From: ' . $from,
    ];
    if ($replyTo) {
        $headers[] = 'Reply-To: ' . $replyTo;
    }
    $ok = @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $text, implode("\r\n", $headers));
    if (!$ok) {
        throw new RuntimeException('PHP mail() не отправил письмо. Настройте Resend или SMTP на хостинге.');
    }
}

function send_telegram_message(string $chatId, string $text, ?string $token = null): void
{
    $token = trim((string) ($token ?? telegram_bot_token()));
    if ($token === '') {
        throw new RuntimeException('TELEGRAM_BOT_TOKEN не задан в config.php (telegram_bot_token).');
    }

    $url = 'https://api.telegram.org/bot' . rawurlencode($token) . '/sendMessage';
    $payload = json_encode([
        'chat_id' => $chatId,
        'text' => mb_substr($text, 0, 4000),
        'disable_web_page_preview' => true,
    ], JSON_UNESCAPED_UNICODE);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_TIMEOUT => 20,
    ]);
    $body = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $decoded = is_string($body) ? json_decode($body, true) : null;
    if ($status >= 400 || !is_array($decoded) || empty($decoded['ok'])) {
        $desc = is_array($decoded) ? (string) ($decoded['description'] ?? 'Telegram error') : 'Telegram error';
        throw new RuntimeException($desc);
    }
}
