# PKMOTORS — global-auto-import

Лендинг и CMS импорта автомобилей (Корея, Китай, США, Европа, ОАЭ).

## Хостинг HB.BY / Plesk

Production target: static Vite build in `httpdocs` + PHP 8.2 API + MySQL.

→ Полная инструкция: **[DEPLOY-HB-BY.md](./DEPLOY-HB-BY.md)**  
→ План в Project store: `docs/hb-by-hosting-plan.md`

```bash
npm ci
cp .env.local.example .env.local
npm run build:plesk
# загрузите dist-plesk/* в httpdocs
```

## Локальная разработка

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Админка: `/admin`. Без PHP API сайт работает на localStorage (офлайн fallback).

## Legacy Supabase

Папка `supabase/` и `src/lib/cms/supabase.ts` сохранены как архив. На HB.BY не используются — backend = `server/api/*.php`.
