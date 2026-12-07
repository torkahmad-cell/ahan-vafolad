# انتقال مقصد پروژه بازار آهن

- مقصد انتخاب‌شده: `ogtekomvpkbonfsvbdzb`
- Supabase URL: `https://ogtekomvpkbonfsvbdzb.supabase.co`
- فایل ZIP مبنا: `Bazar-Ahan-Integrated-0.9.9-Supabase-Connected-Stage1.zip`
- تنظیم Flutter و GitHub Actions از پروژه قبلی به مقصد جدید تغییر کرد.
- کلید publishable پروژه قبلی عمداً حذف شد؛ کلید محرمانه service_role نباید در برنامه یا مخزن قرار گیرد.
- GitHub Actions اکنون کلید را از Secret با نام `SUPABASE_PUBLISHABLE_KEY` می‌خواند.
- پروژه قبلی `perczfzcmezfmsjjaqcw` دست‌نخورده باقی مانده است.

## موارد لازم برای build و اتصال زنده
1. دسترسی Supabase به پروژه مقصد باید برای ابزار مدیریت برقرار شود تا schema، RLS و Storage بررسی شوند.
2. publishable key همین پروژه باید در GitHub repository secrets با نام `SUPABASE_PUBLISHABLE_KEY` قرار گیرد یا هنگام build با `--dart-define` ارائه شود.
3. پس از آن `flutter pub get`, `flutter test`, `flutter analyze` و `flutter build apk --release` اجرا شوند.

در این بسته ادعای build موفق یا اتصال زنده به پروژه مقصد نشده است.
