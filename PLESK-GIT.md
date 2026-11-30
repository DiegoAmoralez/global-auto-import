# Plesk Git → httpdocs (ветка `plesk-deploy`)

Эта ветка содержит **только** готовый сайт (Vite `dist` + PHP `api/`), без исходников.

## ⚠️ Перед первой выкладкой

**Сделайте бэкап старого сайта.** В File Manager:

1. Архивируйте текущий `httpdocs` → `httpdocs_backup_YYYYMMDD.zip`
2. Переименуйте `httpdocs` → `httpdocs_old_YYYYMMDD`
3. Создайте новый пустой `httpdocs` **или** укажите Git deploy path в существующий `httpdocs` после бэкапа

Полная инструкция: в Project store `docs/hb-by-manual-deploy.md` / репозиторий `DEPLOY-HB-BY.md` на `main`.

## Plesk: Git

1. Домен `vh342.by3020.ihb.by` → **Git**
2. **Repository URL:** `https://github.com/DiegoAmoralez/global-auto-import.git`  
   (или SSH, если настроен ключ)
3. **Branch:** `plesk-deploy`
4. **Deploy path / Document root:** `/httpdocs` (корень сайта домена)
5. Pull / Deploy

После pull:

- Скопируйте `api/config.example.php` → `api/config.php` и заполните БД (файл `config.php` в git **не** лежит)
- Импортируйте `schema.sql` в MySQL (один раз)
- Права на `uploads/` и `uploads/cms` — 755/775
- PHP 8.2+, расширения `pdo_mysql`, `json`, `mbstring`, `curl`

Откат: вернуть папку `httpdocs_old_*` → `httpdocs`.
