# وضعیت اتصال Supabase — مرحله یکپارچه‌سازی موبایل

تاریخ: ۱۴۰۵/۰۹/۱۶ (۲۰۲۶-۱۲-۰۷)
پروژه موجود: `ogtekomvpkbonfsvbdzb` — بدون ساخت پروژه جدید

## مقصد انتخاب‌شده
- پروژه مقصد: `ogtekomvpkbonfsvbdzb`
- URL برنامه به پروژه مقصد تغییر داده شد.
- کلید پروژه قبلی حذف شد و workflow اکنون کلید publishable را از GitHub Secret با نام `SUPABASE_PUBLISHABLE_KEY` می‌خواند.
- دسترسی مدیریتی ابزار به پروژه مقصد و تأیید schema آن هنوز برقرار نشده؛ بنابراین اتصال زنده و سازگاری جدول‌ها در پروژه مقصد تأیید نشده است.

## انجام‌شده
- سلامت آرشیو ۰٫۹٫۹ بررسی شد.
- کلاینت Flutter از REST Workerهای Cloudflare به `supabase_flutter` منتقل شد.
- URL و publishable key پروژه از طریق `dart-define` تنظیم می‌شوند؛ هیچ service-role/secret key در اپ قرار نگرفته است.
- مدل آگهی با ستون‌های واقعی `public.listings` و روابط `categories` و `profiles` هماهنگ شد.
- ستون `categories.module_slug` به‌صورت افزایشی اضافه شد.
- دسته‌بندی‌ها برای پنج حوزه آگهی‌پذیر مقداردهی شدند: steel، roofing، agriculture، crafts و producers.
- سیاست‌های RLS موجود حفظ شدند و هیچ جدول یا داده‌ای حذف نشد.
- workflow ساخت APK برای Supabase به‌روزرسانی شد.

## دسته‌بندی‌های فعال پس از تغییر
- steel: چهار دسته
- roofing: دو دسته
- agriculture: چهار دسته
- crafts: دو دسته
- producers: چهار دسته
- payments: بخش اطلاع‌رسانی/فرایند معامله است و عمداً دسته آگهی ندارد.

## موارد هنوز باقی‌مانده
- اجرای `flutter pub get`, `flutter test`, `flutter analyze` و ساخت APK در محیط Flutter واقعی؛ این محیط Flutter SDK ندارد.
- پیاده‌سازی و آزمون ورود/ثبت‌نام کاربران و ایجاد/تکمیل پروفایل.
- فرم ثبت/ویرایش آگهی و بارگذاری تصاویر در Storage با سیاست‌های دسترسی آزموده‌شده.
- پیام‌رسانی، اعلان‌ها و امکانات مدیریتی.
- پرداخت واقعی و MIRSSST؛ تا قرارداد PSP/امین مجاز و آزمون امنیتی انجام نشده، پرداخت فعال نمی‌شود.
- اتصال وب‌کلاینت به Supabase؛ در این مرحله فقط کلاینت Flutter مهاجرت داده شده است.

## فرمان ساخت

```bash
cd mobile_flutter
flutter pub get
flutter test
flutter analyze
flutter build apk --release \
  --dart-define=SUPABASE_URL=https://ogtekomvpkbonfsvbdzb.supabase.co \
  --dart-define=SUPABASE_PUBLISHABLE_KEY=YOUR_PROJECT_PUBLISHABLE_KEY
```

فقط publishable key مجاز است در برنامهٔ کلاینت استفاده شود. هرگز `service_role` یا secret key را در Flutter یا GitHub قرار ندهید.
