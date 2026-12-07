# گزارش ادغام واقعی بازار آهن ۰٫۹۶

## پایگاه داده زنده بررسی‌شده
- Account ID: `4be20cd34f43fad66a485b746af0265c`
- D1: `bazar-ahan-production`
- D1 ID: `09c55c34-a320-483a-a29d-38c1bdf3759a`
- Worker اصلی: `bazar-ahan-api`
- Workerهای حوزه‌ای موجود: `bazar-ahan-grocery-api` و `bazar-ahan-crafts-api`

## schema واقعی تأییدشده
- هسته: `users`, `sessions`, `categories`, `listings`, `listing_media`, `admin_audit_log`, `phone_verification_requests`
- ماژول‌ها: `market_modules`
- تولید تا مصرف: `grocery_categories`, `grocery_listings`, `grocery_listing_media`, `grocery_audit_log`
- صنایع دستی: `crafts_categories`, `crafts_listings`, `crafts_listing_media`, `crafts_audit_log`
- MIRSSST: `mirsst_trades`, `mirsst_cost_items`, `mirsst_custody_records`, `mirsst_inspections`, `mirsst_disputes`, `mirsst_settlements` و audit log

## داده‌های زمان بررسی
- کاربران: صفر
- نشست‌ها: صفر
- آگهی‌های هسته: صفر
- آگهی‌های کشاورزی: صفر
- آگهی‌های صنایع دستی: صفر
- معاملات MIRSSST: صفر
- ماژول‌های فعال در جدول `market_modules` پیش از migration: دو مورد (کشاورزی و صنایع دستی)
- دسته‌بندی‌های هسته: ده مورد؛ کشاورزی و صنایع دستی شش دسته‌بندی مستقل برای هرکدام

## تغییرات سورس ۰٫۹٫۶
- حذف وابستگی فعال به جدول‌های `market_categories`, `market_listings`, `market_businesses` که در D1 واقعی وجود نداشتند.
- بازنویسی API اصلی بر پایه جدول‌های واقعی `categories` و `listings`.
- اتصال کلاینت به Worker مستقل کشاورزی و Worker مستقل صنایع دستی.
- افزودن فیلتر حوزه برای steel، roofing و producers در API اصلی.
- افزودن migration افزایشی برای دسته‌های فولاد و پشتیبانی تولیدکنندگان و ثبت شش ماژول در `market_modules`.
- افزودن ثبت درخواست کاربر به‌صورت manual review و ثبت آگهی با نشست فعال.
- مجازسازی CORS برای دو دامنه تأییدشده و میزبان‌های www در هر سه Worker زنده (main، grocery، crafts)؛ محتوای هر سه اسکریپت پس از اصلاح مجدداً خوانده و تأیید شد. Binding D1 هر سه Worker نیز پس از اصلاح حفظ شده است.
- اصلاح شناسه D1 در Wrangler مطابق UUID واقعی Cloudflare.

## آزمون‌های انجام‌شده
- `node --check backend/src/index.js`: موفق
- `node --check web/app.js`: موفق
- `npm test`: ۱۴ آزمون موفق
- اجرای migration جدید روی SQLite آزمایشی با schema متناظر: موفق
- parse ساختاری HTML وب و درگاه: موفق

## موارد انجام‌نشده و صریح
- migration روی D1 زنده اجرا نشده است.
- Worker اصلی، grocery و crafts از این بسته deploy نشده‌اند.
- CORS در دو Worker حوزه‌ای grocery و crafts هنوز در سورس مستقرشده فعلی نیازمند اصلاح است.
- Flutter SDK در این محیط حاضر نیست؛ `flutter test`, `flutter analyze` و ساخت APK انجام نشده‌اند.
- OTP و صدور نشست، پنل مدیریت و moderation، R2 و آپلود عکس، پیام‌رسانی و پرداخت واقعی هنوز کامل نیستند.

این گزارش تحویل سورس یکپارچه مرحله‌ای است، نه ادعای آماده‌بودن نسخه نهایی تولید.
