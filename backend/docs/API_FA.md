# قرارداد API بازار آهن ۰٫۹٫۶

نشانی Worker اصلی: `https://bazar-ahan-api.torkahmad.workers.dev`

## Worker اصلی

- `GET /health` — سلامت Worker و اتصال D1
- `GET /api/market/v1/modules` — فهرست حوزه‌های فعال از `market_modules`
- `GET /api/market/v1/categories?module=steel|roofing|producers` — دسته‌بندی حوزه‌های اصلی
- `GET /api/market/v1/listings?module=steel|roofing|producers&q=&category=&kind=&page=&limit=` — آگهی‌های منتشرشده
- `POST /api/market/v1/registration-requests` — ثبت درخواست حساب با شماره E.164 و نام؛ وضعیت اولیه `pending_review` و روش فعلی `manual_review` است، نه OTP
- `POST /api/market/v1/listings` — ثبت آگهی با نشست فعال؛ آگهی در وضعیت `pending` می‌رود
- `GET /api/market/v1/my/listings` — آگهی‌های کاربر واردشده

### نوع آگهی هسته
`listingType` یکی از `sell`, `buy`, `service`, `job` است. قیمت به ریال و شماره تلفن به قالب E.164 ثبت می‌شود.

## Workerهای ماژول مستقل

### تولید تا مصرف
- Base: `https://bazar-ahan-grocery-api.torkahmad.workers.dev`
- `GET /api/grocery/v1/categories`
- `GET /api/grocery/v1/listings`
- `POST /api/grocery/v1/listings` با نشست فعال و فیلدهای sellerKind، productType، categoryId و title

### صنایع دستی و تولیدات محلی
- Base: `https://bazar-ahan-crafts-api.torkahmad.workers.dev`
- `GET /api/crafts/v1/categories`
- `GET /api/crafts/v1/listings`
- `GET /api/crafts/v1/listings/{id}`
- `POST /api/crafts/v1/listings` با نشست فعال

## مرزهای عملیاتی

- ورود پیامکی/صدور نشست هنوز در API اصلی پیاده‌سازی نشده است؛ درخواست ثبت‌نام فقط پرونده بررسی می‌سازد.
- R2 و آپلود رسانه هنوز فعال نیستند.
- پرداخت واقعی، webhook، نگهداری وجه و تسویه تا اتصال ارائه‌دهنده مجاز و آزمون حقوقی/فنی غیرفعال است.
- حمل‌ونقل و مدیریت MIRSSST در سطح schema وجود دارد، اما گردش کامل API و رابط هنوز تکمیل نشده است.
