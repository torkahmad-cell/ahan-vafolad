# گزارش مرحله سوم — اپلیکیشن Flutter

## فایل‌های افزوده/بازسازمان‌دهی‌شده
- `mobile_flutter/lib/models/listing.dart`
- `mobile_flutter/lib/models/category.dart`
- `mobile_flutter/lib/services/market_api.dart`
- `mobile_flutter/lib/screens/listings_page.dart`
- `mobile_flutter/lib/screens/listing_detail_page.dart`
- `mobile_flutter/lib/widgets/listing_card.dart`
- `mobile_flutter/test/listing_model_test.dart`

فایل `mobile_flutter/lib/main.dart` و راهنمای موبایل نیز بازنویسی شدند تا از ساختار چندفایلی جدید استفاده کنند.

## وضعیت عملکرد
کلاینت از API واقعی استفاده می‌کند و برای نبود نشانی API، خطای روشن نشان می‌دهد؛ هیچ mock یا فهرست ساختگی برای نمایش موفقیت وجود ندارد. فهرست و دسته‌بندی‌ها از endpointهای نسخه ۰٫۹ دریافت می‌شوند.

## محدودیت‌ها
- ورود/ثبت‌نام موبایل و عملیات نیازمند حساب کاربری عمداً فعال نشده‌اند تا با قرارداد واقعی نشست و مجوزهای هسته تداخل نداشته باشند.
- پرداخت، حمل، بیمه و مجوز تخلیه در مرحله چهارم یکپارچه می‌شوند.
- ساخت APK و آزمون روی دستگاه فیزیکی به SDK Flutter و نشانی API مستقر نیاز دارد؛ این بسته به‌تنهایی ادعای APK ساخته‌شده یا آزمون دستگاه ندارد.

## کنترل‌های قابل اجرا
در محیط دارای Flutter 3 و Dart سازگار:
`flutter pub get && flutter test && flutter analyze`
