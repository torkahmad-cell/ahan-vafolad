# بک‌اند مستقل بازار آهن ۰٫۹٫۶

این Worker برای schema واقعی D1 بازار آهن نوشته شده است: `categories`, `listings`, `users`, `sessions`, `market_modules` و جداول مستقل `grocery_*`, `crafts_*`, `mirsst_*`.

## اجزا
- `src/index.js`: API هسته بازار آهن و فیلتر شش حوزه
- `migrations/2026-12-07-ecosystem-001.sql`: migration افزایشی شش حوزه
- `legacy_migrations/`: فایل‌های قدیمی غیرقابل اجرا روی D1 فعلی
- `wrangler.toml`: حساب و D1 مستقل بازار آهن
- `tests/`: آزمون‌های واحد و smoke

## آزمون محلی
```bash
npm install
npm run check
npm test
npx wrangler dev
```

## محدودیت‌ها
درخواست ثبت‌نام فعلاً manual review است و نشست ورود صادر نمی‌کند. ثبت آگهی نیازمند نشست فعال موجود است. آپلود رسانه، R2، پنل مدیریت، پیام‌رسانی و پرداخت واقعی هنوز کامل نیستند. هیچ پرداخت یا داده آزمایشی به‌عنوان عملیات واقعی نمایش داده نمی‌شود.
