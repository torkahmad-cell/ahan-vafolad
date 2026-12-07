# فاز اول بازار آهن ـ بک‌اند مبتنی بر D1 واقعی

## مبنای اتصال
- Account ID: `4be20cd34f43fad66a485b746af0265c`
- D1: `bazar-ahan-production`
- D1 UUID: `09c55c34-a320-483a-a29d-38c1bdf3759a`
- Worker: `bazar-ahan-api`
- Binding: `DB`

## schema واقعی
هسته از جدول‌های `users`, `sessions`, `categories`, `listings`, `listing_media`, `phone_verification_requests`, `admin_audit_log` استفاده می‌کند. ماژول‌های کشاورزی و صنایع دستی به جدول‌های مستقل `grocery_*` و `crafts_*` متصل‌اند. معامله و سازوکار MIRSSST از جدول‌های `mirsst_*` استفاده می‌کنند.

## API اصلی
- `GET /health`
- `GET /api/market/v1/modules`
- `GET /api/market/v1/categories?module=steel|roofing|producers`
- `GET /api/market/v1/listings?module=steel|roofing|producers`
- `POST /api/market/v1/registration-requests` (درخواست بررسی دستی)
- `POST /api/market/v1/listings` (نشست فعال)
- `GET /api/market/v1/my/listings` (نشست فعال)

کشاورزی و صنایع دستی از Workerهای مستقل خودشان استفاده می‌کنند.

## migration فعال
`backend/migrations/2026-12-07-ecosystem-001.sql` فقط دسته‌های فولاد و پشتیبانی تولیدکنندگان را به `categories` اضافه و شش ماژول را در `market_modules` ثبت می‌کند. فایل‌های migration قدیمی ناسازگار در `legacy_migrations/` آرشیو شده‌اند و نباید اجرا شوند.

## مرزهای امنیتی
- ثبت‌نام فقط درخواست `pending_review` می‌سازد و OTP یا نشست صادر نمی‌کند.
- ثبت آگهی نیازمند نشست فعال است و آگهی ابتدا در وضعیت بررسی مدیر قرار می‌گیرد.
- پرداخت واقعی تا اتصال PSP مجاز و webhook امضاشده قفل است.
- هیچ deploy یا migration راه دور در ساخت این بسته انجام نشده است.
