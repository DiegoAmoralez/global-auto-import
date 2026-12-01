# Deploy PKMOTORS on HB.BY (Plesk)

Temp domain: **https://vh342.by3020.ihb.by/**  
Stack: Vite static SPA + PHP 8.2 API + MySQL/MariaDB in `httpdocs`.

## Build package (local / CI)

```bash
npm ci
cp .env.local.example .env.local   # set VITE_SITE_URL if needed
npm run og:generate
npm run build
npm run package:plesk
```

Upload **everything inside** `dist-plesk/` into the domain’s `httpdocs/` (FTP, File Manager, or Git).

| Path in package | Purpose |
|-----------------|---------|
| `index.html`, `assets/` | SPA |
| `api/*.php` | CMS + leads |
| `api/config.example.php` | → rename to `config.php` |
| `uploads/cms/` | CMS images (must be writable) |
| `schema.sql` | Import once into MySQL |
| `.htaccess` | SPA routing (keeps `api/` + files) |
| `og-image.png`, `sitemap.xml` | SEO |

## Panel checklist (when you have HB.BY access)

1. **PHP** — Domains → PHP Settings → **8.2+**. Enable `pdo_mysql`, `json`, `mbstring`, `curl`.
2. **Database** — Databases → Add database + user. Note host (often `localhost`), name, user, password.
3. **Import schema** — phpMyAdmin → Import → `schema.sql` from the package (or repo `server/schema.sql`). **Once on a fresh DB only.** Re-import is idempotent for table/admin create, but **never** `DROP`/`TRUNCATE`/`DELETE` `cms_content` — that wipes live CMS JSON. Seed on first site visit is insert-only (`INSERT IGNORE`); it will not overwrite existing rows.
4. **Upload files** — Put `dist-plesk/*` into `httpdocs`. Do not nest an extra folder.
5. **Config** — Copy `httpdocs/api/config.example.php` → `httpdocs/api/config.php`. Fill:
   - `db.*` credentials  
   - `site_url` = `https://vh342.by3020.ihb.by`  
   - `telegram_bot_token` from @BotFather (primary). Optional `telegram_chat_id`; if empty, open the bot and press Start (/start) so leads arrive in DM.  
   - optional `resend_api_key` / `resend_from` (else PHP `mail()`)  
   - **Never overwrite** an existing live `config.php` with the example; merge new keys carefully.
6. **Permissions** — `uploads` and `uploads/cms` writable by the web user (e.g. `775`).
7. **SSL** — Let’s Encrypt for `vh342.by3020.ihb.by` (fixes OG crawler SSL warnings).
8. **Smoke tests**
   - Open `/` — page loads  
   - Submit contact form — row in `cms_leads` + Telegram/email  
   - `/admin` — login `malukalo` / `malukalo` → **change password**  
   - Upload an image in CMS — file appears under `/uploads/cms/`  
9. **SEO** — Confirm `https://vh342.by3020.ihb.by/og-image.png` and View Source canonical/OG URLs.
10. **Later domain** — Attach `pkmotors.by`, rebuild with new `VITE_SITE_URL`, update `config.php` `site_url`, re-upload SPA + meta, refresh sitemap.

## Git / SSH (optional on Plesk)

If the host allows Git:

```bash
git clone <repo> ~/repo
cd ~/repo && npm ci && npm run build && npm run package:plesk
# rsync or copy dist-plesk/ → httpdocs/
```

Keep `api/config.php` **outside git** (already gitignored pattern `*.local` / do not commit secrets).

## FTP update flow

1. Build `dist-plesk` locally.  
2. Upload overwriting assets + `index.html` + `api/*.php` (except `config.php`).  
3. Never delete `uploads/` or `config.php` when updating.
4. Never touch MySQL `cms_content` during SPA/API updates. Deploys must not reseed or replace that row. Authenticated CMS save (`save-content.php`) is the only intentional overwrite path.
5. When rolling out the CMS seed guard, upload **`api/content.php` before** the new SPA bundle so older clients that still POST seed hit insert-only server behavior.

## Rollback

Keep previous `httpdocs` zip from File Manager before first deploy. Restore zip + DB dump if needed.

## Default CMS login

- User: `malukalo`  
- Password: `malukalo` (bcrypt in SQL) — **change immediately after first login**.
