# اصلاح CORS در Workerهای زنده بازار آهن

در ۷ دسامبر ۲۰۲۶، allowlist مبدأهای هر سه Worker زیر اصلاح شد:
- `bazar-ahan-api`
- `bazar-ahan-grocery-api`
- `bazar-ahan-crafts-api`

مبدأهای مجاز:
- `https://ofogeandishe.ir`
- `https://www.ofogeandishe.ir`
- `https://ofogheandishe.ir`
- `https://www.ofogheandishe.ir`

پس از اصلاح، محتوای هر سه اسکریپت دوباره خوانده شد و وجود دو مبدأ دوم و میزبان www آن‌ها تأیید شد. تنظیمات هر سه Worker نیز بررسی شد؛ binding با نام `DB` همچنان به D1 مستقل بازار آهن با UUID `09c55c34-a320-483a-a29d-38c1bdf3759a` متصل بود.

شناسه انتشار ثبت‌شده پس از اصلاح:
- `bazar-ahan-api`: `4a166c77-a04a-44e1-a89b-5867075e7f8e`
- `bazar-ahan-grocery-api`: `64ea0b8b-016b-4742-8c4d-11e28463eb3c`
- `bazar-ahan-crafts-api`: `bd2e61d3-8fca-41e3-af74-436d879a4be9`

این تغییر فقط allowlist CORS را به‌روزرسانی کرد؛ کد API جدید مرحله ۰٫۹٫۶، migration D1 و صفحات وب در این عملیات deploy نشدند. آزمون preflight از مرورگر روی دامنه منتشرشده هنوز انجام نشده است.
