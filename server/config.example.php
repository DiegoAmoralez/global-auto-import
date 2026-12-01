<?php
/**
 * Copy to httpdocs/api/config.php on Plesk and fill in real values.
 * Never commit config.php.
 */
declare(strict_types=1);

return [
    'db' => [
        'host' => 'localhost',
        'port' => 3306,
        'name' => 'pkmotors',
        'user' => 'pkmotors',
        'pass' => 'CHANGE_ME',
        'charset' => 'utf8mb4',
    ],

    /** Public site origin (no trailing slash) — used in absolute upload URLs if needed */
    'site_url' => 'https://vh342.by3020.ihb.by',

    /** Brand shown in lead emails / Telegram */
    'brand_name' => 'PKMOTORS',

    /**
     * Lead email: prefer Resend if RESEND_API_KEY is set; else PHP mail() / SMTP.
     * Leave empty to disable that channel (CMS toggles still apply).
     */
    'resend_api_key' => '',
    'resend_from' => 'PKMOTORS <noreply@pkmotors.by>',
    'resend_reply_to' => '',

    /** Fallback recipient if CMS leadsEmail is empty */
    'leads_email_fallback' => '',

    /**
     * Telegram leads — primary setting is the BOT TOKEN (from @BotFather).
     * Chat ID is optional: leave empty to deliver into the private chat with the bot
     * after you open the bot in Telegram and press Start (/start). The API will
     * resolve chat_id via getUpdates. For a group/channel, set chat_id explicitly
     * (@channel, numeric id, or -100…) here or in CMS «Заявки с форм».
     *
     * telegram_chat_fallback is a legacy alias for telegram_chat_id (both work).
     */
    'telegram_bot_token' => '',
    'telegram_chat_id' => '',
    'telegram_chat_fallback' => '',

    /** CORS: leave empty for same-origin only; or list origins for local Vite → remote API */
    'cors_origins' => [
        // 'http://localhost:8080',
    ],
];
