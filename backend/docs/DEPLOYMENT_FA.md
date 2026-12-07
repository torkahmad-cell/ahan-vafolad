# راهنمای استقرار بازار آهن

## هدف قطعی
- Account ID: `4be20cd34f43fad66a485b746af0265c`
- D1: `bazar-ahan-production`
- D1 ID: `09c55c34-a320-483a-a29d-38c1bdf3759a`
- Worker: `bazar-ahan-api`

این حساب و D1 مستقل بازار آهن هستند؛ تنظیمات سایت افق اندیشه نباید جایگزین شوند.

## پیش از استقرار
1. از D1 نسخه پشتیبان بگیرید.
2. ساختار واقعی جدول‌های `categories`, `listings`, `users`, `sessions`, `market_modules`, `grocery_*`, `crafts_*` را با migration تطبیق دهید.
3. فایل فعال migration فقط `2026-12-07-ecosystem-001.sql` است و به‌صورت افزایشی دسته‌بندی‌ها و ماژول‌ها را اضافه می‌کند.
4. فایل قدیمی `2026-12-04-market-001-ofogh-schema-archive.sql` آرشیوی و ناسازگار است؛ هرگز اجرا نشود.
5. ابتدا روی محیط محلی یا staging آزمون بگیرید.

## دستورات
```bash
npm install
npm run check
npm test
npx wrangler d1 migrations apply bazar-ahan-production --local
npx wrangler dev
```

پس از پشتیبان‌گیری و تأیید migration history و schema مقصد، اجرای راه دور:
```bash
npx wrangler d1 migrations apply bazar-ahan-production --remote
npx wrangler deploy
```

هیچ دستور remote در زمان ساخت این بسته اجرا نشده است. اجرای remote باید پس از بازبینی نهایی و تأیید مالک انجام شود.
