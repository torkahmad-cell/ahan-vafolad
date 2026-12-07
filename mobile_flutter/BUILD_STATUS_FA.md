# وضعیت بسته نصب بازار آهن

## تغییر این نسخه
- برنامه در نبود کلید یا اتصال Supabase متوقف نمی‌شود و صفحه اصلی را باز می‌کند.
- در صورت نبود اتصال پایگاه داده، بخش آگهی‌ها پیام روشن عدم اتصال نشان می‌دهد.
- پیام «اتصال بخش ثبت و بارگذاری عکس برقرار نیست؛ افزودن تصویر فعلاً غیرفعال است» در برنامه نمایش داده می‌شود.
- هیچ کلید محرمانه‌ای داخل برنامه قرار داده نشده است.

## ساخت APK
برای ساخت APK روی رایانه‌ای که Flutter و Android SDK نصب دارد:

```bash
cd mobile_flutter
flutter pub get
flutter test
flutter build apk --release
```

برای فعال‌کردن خواندن اطلاعات آنلاین، کلید Publishable همان پروژه انتخاب‌شده را هنگام ساخت وارد کنید:

```bash
flutter build apk --release \
  --dart-define=SUPABASE_URL=https://ogtekomvpkbonfsvbdzb.supabase.co \
  --dart-define=SUPABASE_PUBLISHABLE_KEY=YOUR_PROJECT_PUBLISHABLE_KEY
```

بدون این کلید، برنامه بالا می‌آید اما داده‌های آنلاین دریافت نمی‌شوند. بارگذاری تصویر تا زمان برقراری Storage فعال نیست.

## محدودیت تحویل فعلی
این محیط Flutter SDK، Dart، Gradle و Android SDK ندارد؛ بنابراین APK قابل نصب در همین محیط قابل کامپایل و تأیید نیست. این بسته سورس اصلاح‌شده است، نه فایل APK.


## ساخت ابری بدون کلید Supabase
گردش‌کار `.github/workflows/android-apk.yml` اکنون کلید Supabase را اجباری نمی‌کند. اگر Secret با نام `SUPABASE_PUBLISHABLE_KEY` تعریف نشده باشد، APK همچنان ساخته می‌شود؛ برنامه باز می‌شود و بخش داده‌ها/رسانه پیام عدم اتصال می‌دهد. برای فعال‌سازی اتصال در آینده، کلید Publishable را در GitHub Actions Secrets اضافه کنید.
