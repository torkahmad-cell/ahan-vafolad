# فهرست ساختار سورس یکپارچه ۰٫۹٫۶

| مسیر | نقش | وضعیت |
|---|---|---|
| `ecosystem/` | درگاه مستقل شش حوزه بازار آهن | ساخته و به وب‌کلاینت متصل |
| `web/` | وب‌کلاینت RTL، جست‌وجو، ثبت‌نام دستی و فرم آگهی ماژولار | سورس تکمیل مرحله اول |
| `backend/src/index.js` | API اصلی منطبق با schema واقعی D1 | آزمون Node موفق؛ deploy نشده |
| `backend/migrations/` | migration افزایشی برای taxonomy و شش ماژول | SQLite آزمایشی موفق؛ روی D1 اجرا نشده |
| `backend/legacy_migrations/` | migrationهای قدیمی ناسازگار | آرشیوی؛ اجرا نشوند |
| `mobile_flutter/` | اپ شش‌حوزه‌ای متصل به Workerهای مربوط | سورس تکمیل مرحله اول؛ آزمون Flutter اجرا نشده |
| `.github/workflows/` | workflow ساخت APK | آماده اجرا در GitHub Actions |
| `docs/` | برنامه مراحل، قرارداد API، آزمون و وضعیت تحویل | به‌روزرسانی‌شده تا ۰٫۹٫۶ |
| `docs/DEPLOYED_CORS_CHANGE_FA.md` | ثبت اصلاح واقعی CORS سه Worker | انجام و از روی اسکریپت‌ها تأیید شده |

## Workerهای موجود در حساب Cloudflare
- `bazar-ahan-api`
- `bazar-ahan-grocery-api`
- `bazar-ahan-crafts-api`

هر سه Worker به D1 مستقل بازار آهن متصل‌اند. CORS هر سه برای دو دامنه تأییدشده و میزبان‌های www اصلاح و از روی سورس مجدداً بررسی شد.


## به‌روزرسانی اتصال Supabase — ۲۰۲۶-۱۲-۰۷
- `mobile_flutter/`: کلاینت خواندن آگهی‌ها و دسته‌بندی‌ها به Supabase منتقل شد؛ اجرای تست Flutter و ساخت APK هنوز نیازمند Flutter SDK در CI است.
- `docs/SUPABASE_MODULES_SCHEMA_CHANGE.sql`: ثبت تغییر افزایشی اعمال‌شده روی دسته‌بندی‌های Supabase.
- `docs/SUPABASE_INTEGRATION_STATUS_FA.md`: وضعیت دقیق، محدودیت‌ها و مراحل باقی‌مانده.
