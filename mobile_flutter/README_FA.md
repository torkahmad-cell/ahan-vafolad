# اپ Flutter بازار آهن ۰٫۹٫۹ — اتصال Supabase

## حوزه‌های برنامه
1. بازار آهن
2. شیروانی و سوله
3. تولید تا مصرف (کشاورزی و غذایی)
4. صنایع دستی و تولیدات محلی
5. حمایت از تولیدکنندگان
6. پرداخت امن (نمایش وضعیت؛ پرداخت واقعی هنوز فعال نیست)

## اتصال داده
- دیتابیس canonical: پروژه Supabase موجود `ogtekomvpkbonfsvbdzb`
- جداول اصلی: `profiles`, `categories`, `listings`, `listing_images`, `conversations`, `messages`, `favorites`
- کلاینت Flutter با `supabase_flutter` به دسته‌بندی‌ها و آگهی‌های منتشرشده متصل است.
- دسته‌بندی‌ها با `categories.module_slug` بین پنج حوزه آگهی‌پذیر تفکیک می‌شوند.
- publishable key برای کلاینت استفاده می‌شود؛ کلید محرمانه هرگز نباید داخل برنامه قرار بگیرد.

## اجرای محلی و آزمون
```bash
flutter pub get
flutter test
flutter analyze
flutter build apk --release \
  --dart-define=SUPABASE_URL=https://ogtekomvpkbonfsvbdzb.supabase.co \
  --dart-define=SUPABASE_PUBLISHABLE_KEY=YOUR_PROJECT_PUBLISHABLE_KEY
```

## پروژه انتخاب‌شده
- مقصد تنظیم‌شده: `https://ogtekomvpkbonfsvbdzb.supabase.co`
- کلید publishable مخصوص همین پروژه باید در زمان build از تنظیم امن وارد شود؛ کلید پروژه قبلی عمداً حذف شده است.

## وضعیت این مرحله
اتصال خواندن دسته‌بندی‌ها و آگهی‌های منتشرشده به Supabase در سورس پیاده‌سازی شده است. Flutter SDK در محیط ویرایش حاضر نیست؛ بنابراین هنوز `pub get`، تست Dart، analyze و APK جدید اجرا نشده‌اند.

ثبت‌نام/ورود، ثبت و ویرایش آگهی، بارگذاری عکس، پیام‌رسانی، اعلان‌ها و پرداخت واقعی مراحل بعدی هستند. صفحه پرداخت عمداً دریافت وجه انجام نمی‌دهد تا اتصال ارائه‌دهنده مجاز و آزمون امنیتی تکمیل شود.
