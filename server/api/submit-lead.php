<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';

require_method('POST');

$allowed = ['calculator', 'vip_calculator', 'contacts', 'in_stock_booking', 'chat'];
$body = read_json_body();

// Honeypot
if (!empty($body['website'])) {
    json_ok(['stored' => false, 'emailSent' => true, 'telegramSent' => true]);
}

$source = (string) ($body['source'] ?? '');
if (!in_array($source, $allowed, true)) {
    json_error('Некорректные данные заявки.', 400);
}

$contactRaw = is_array($body['contact'] ?? null) ? $body['contact'] : [];
$contact = [
    'name' => isset($contactRaw['name']) ? mb_substr(trim((string) $contactRaw['name']), 0, 120) : null,
    'email' => isset($contactRaw['email']) ? mb_substr(trim((string) $contactRaw['email']), 0, 160) : null,
    'phone' => isset($contactRaw['phone']) ? mb_substr(trim((string) $contactRaw['phone']), 0, 40) : null,
    'messenger' => isset($contactRaw['messenger']) ? mb_substr(trim((string) $contactRaw['messenger']), 0, 120) : null,
];
$contact = array_filter($contact, static fn($v) => $v !== null && $v !== '');

$context = [];
if (is_array($body['context'] ?? null)) {
    foreach ($body['context'] as $key => $value) {
        if (is_string($value)) {
            $context[(string) $key] = mb_substr(trim($value), 0, 2000);
        } elseif (is_int($value) || is_float($value)) {
            $context[(string) $key] = $value;
        } elseif (is_bool($value) || $value === null) {
            $context[(string) $key] = $value;
        }
    }
}

if ($contact === [] && $context === []) {
    json_error('Некорректные данные заявки.', 400);
}

if (isset($contact['email']) && !is_email((string) $contact['email'])) {
    json_error('Некорректные данные заявки.', 400);
}

$submission = [
    'source' => $source,
    'contact' => $contact,
    'context' => $context,
    'pageUrl' => isset($body['pageUrl']) ? mb_substr(trim((string) $body['pageUrl']), 0, 500) : '',
    'leadsEmail' => isset($body['leadsEmail']) ? trim((string) $body['leadsEmail']) : '',
    'leadsEmailEnabled' => array_key_exists('leadsEmailEnabled', $body) ? (bool) $body['leadsEmailEnabled'] : null,
    'leadsTelegram' => isset($body['leadsTelegram']) ? trim((string) $body['leadsTelegram']) : '',
    'leadsTelegramEnabled' => array_key_exists('leadsTelegramEnabled', $body) ? (bool) $body['leadsTelegramEnabled'] : null,
];

$settings = load_cms_site_settings();
$emailEnabled = is_bool($submission['leadsEmailEnabled'])
    ? $submission['leadsEmailEnabled']
    : (array_key_exists('leadsEmailEnabled', $settings) ? (bool) $settings['leadsEmailEnabled'] : true);
$telegramEnabled = is_bool($submission['leadsTelegramEnabled'])
    ? $submission['leadsTelegramEnabled']
    : (array_key_exists('leadsTelegramEnabled', $settings) ? (bool) $settings['leadsTelegramEnabled'] : true);

$recipient = null;
if ($emailEnabled) {
    foreach ([
        trim((string) ($settings['leadsEmail'] ?? '')),
        trim((string) ($settings['email'] ?? '')),
        $submission['leadsEmail'],
        trim((string) (app_config()['leads_email_fallback'] ?? '')),
    ] as $candidate) {
        if ($candidate !== '' && is_email($candidate)) {
            $recipient = $candidate;
            break;
        }
    }
}

$telegramToken = telegram_bot_token();
$telegramChat = null;
$telegramResolveHint = null;
if ($telegramEnabled) {
    $candidates = [
        $submission['leadsTelegram'],
        trim((string) ($settings['leadsTelegram'] ?? '')),
    ];
    foreach ($candidates as $candidate) {
        if ($candidate === '') {
            continue;
        }
        $normalized = normalize_telegram_chat_id($candidate);
        if ($normalized) {
            $telegramChat = $normalized;
            break;
        }
    }
    if (!$telegramChat) {
        $telegramChat = telegram_chat_id_from_config();
    }
    // Bot API always needs chat_id; with only a token, resolve after the admin pressed Start.
    if (!$telegramChat && $telegramToken !== '') {
        $telegramChat = resolve_telegram_chat_from_updates($telegramToken);
        if (!$telegramChat) {
            $telegramResolveHint =
                'Telegram: откройте бота в Telegram и нажмите «Start» (/start), либо укажите chat_id в config.php / CMS.';
        }
    }
}

if (!$emailEnabled && !$telegramEnabled) {
    $stored = store_lead_row($submission, 'disabled');
    json_ok(['stored' => $stored, 'emailSent' => false, 'telegramSent' => false]);
}

$telegramReady = $telegramEnabled && $telegramToken !== '' && $telegramChat !== null;
if (!$recipient && !$telegramReady) {
    if ($telegramEnabled && $telegramToken === '') {
        json_error(
            $emailEnabled
                ? 'Укажите Email администратора в CMS или задайте telegram_bot_token в api/config.php.'
                : 'Задайте telegram_bot_token в api/config.php (токен от @BotFather). Затем откройте бота и нажмите Start.',
            503
        );
    }
    if ($telegramEnabled && $telegramToken !== '' && !$telegramChat) {
        json_error(
            $telegramResolveHint
                ?? 'Telegram: откройте бота и нажмите «Start» (/start), либо укажите chat_id в config.php (telegram_chat_id) или в CMS.',
            503
        );
    }
    json_error(
        $emailEnabled
            ? 'Укажите Email администратора в CMS (Контент → Заявки с форм).'
            : 'Настройте доставку заявок: email в CMS или telegram_bot_token в api/config.php.',
        503
    );
}

$brand = trim((string) (app_config()['brand_name'] ?? 'PKMOTORS')) ?: 'PKMOTORS';
$email = build_lead_email($submission, $brand);
$replyTo = isset($contact['email']) && is_email((string) $contact['email']) ? (string) $contact['email'] : null;

$stored = store_lead_row($submission, $recipient ?? 'telegram-only');

$emailSent = false;
$telegramSent = false;
$errors = [];

if ($recipient) {
    try {
        send_lead_email($recipient, $email['subject'], $email['text'], $email['html'], $replyTo);
        $emailSent = true;
    } catch (Throwable $e) {
        $errors[] = $e->getMessage();
    }
}

if ($telegramEnabled && $telegramToken !== '' && $telegramChat) {
    try {
        send_telegram_message($telegramChat, $email['text'], $telegramToken);
        $telegramSent = true;
    } catch (Throwable $e) {
        $errors[] = $e->getMessage();
    }
} elseif ($telegramEnabled && $telegramToken !== '' && !$telegramChat && $telegramResolveHint) {
    $errors[] = $telegramResolveHint;
} elseif ($telegramEnabled && $telegramToken === '') {
    $errors[] = 'TELEGRAM_BOT_TOKEN не задан в config.php (telegram_bot_token).';
}

if ($emailSent || $telegramSent) {
    $warning = null;
    if ($telegramEnabled && !$telegramSent) {
        $warning = $errors[count($errors) - 1] ?? 'Telegram не отправлен.';
    }
    json_ok([
        'stored' => $stored,
        'emailSent' => $emailSent,
        'telegramSent' => $telegramSent,
        'telegramWarning' => $warning,
    ]);
}

json_error($errors[0] ?? 'Не удалось отправить заявку.', 503);

function store_lead_row(array $submission, string $recipientEmail): bool
{
    try {
        $stmt = db()->prepare(
            'INSERT INTO cms_leads (id, source, contact, context, page_url, recipient_email)
             VALUES (:id, :source, :contact, :context, :page_url, :recipient)'
        );
        $stmt->execute([
            'id' => uuid_v4(),
            'source' => $submission['source'],
            'contact' => json_encode($submission['contact'], JSON_UNESCAPED_UNICODE),
            'context' => json_encode($submission['context'], JSON_UNESCAPED_UNICODE),
            'page_url' => $submission['pageUrl'] !== '' ? $submission['pageUrl'] : null,
            'recipient' => $recipientEmail,
        ]);
        return true;
    } catch (Throwable $e) {
        error_log('[submit-lead] store failed: ' . $e->getMessage());
        return false;
    }
}
