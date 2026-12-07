-- Additive six-domain taxonomy for the verified Bazar Ahan production D1 schema.
-- Existing categories, listings, users, sessions, grocery and crafts data are preserved.
INSERT OR IGNORE INTO categories(id,parent_id,slug,title,description,sort_order,is_active) VALUES
 ('steel-plate',NULL,'steel-plate','ورق سیاه و ورق صنعتی','ورق‌های فولادی گرم و سرد',20,1),
 ('steel-rebar',NULL,'steel-rebar','میلگرد و محصولات ساختمانی','میلگرد و محصولات فولادی ساختمانی',21,1),
 ('steel-beam',NULL,'steel-beam','تیرآهن و مقاطع فولادی','تیرآهن، نبشی، ناودانی و پروفیل',22,1),
 ('steel-pipe',NULL,'steel-pipe','لوله و اتصالات فولادی','لوله و اتصالات فلزی',23,1),
 ('producer-support',NULL,'producer-support','خدمات پشتیبانی تولید','خدمات فنی و پشتیبانی تولیدکنندگان',50,1),
 ('production-jobs',NULL,'production-jobs','فرصت‌های شغلی تولید','استخدام و همکاری در واحدهای تولیدی',51,1),
 ('producer-equipment',NULL,'producer-equipment','تجهیزات و نهاده‌های تولید','ابزار، ماشین‌آلات و نهاده‌های تولید',52,1);
UPDATE market_modules SET module_key='agriculture',title='تولید تا مصرف',description='عرضه مستقیم محصولات کشاورزی، فصلی، محلی و مواد غذایی',sort_order=30,updated_at=CURRENT_TIMESTAMP WHERE module_key='grocery';
UPDATE market_modules SET title='صنایع دستی و تولیدات محلی',description='بازار مستقل دست‌ساخته‌ها و تولیدات بومی',sort_order=40,updated_at=CURRENT_TIMESTAMP WHERE module_key='crafts';
INSERT OR IGNORE INTO market_modules(module_key,title,description,entry_url,api_base,icon_key,sort_order,is_active,integration_version) VALUES
 ('steel','بازار آهن','بازار محصولات فولادی و خریدوفروش','/web/index.html?module=steel','https://bazar-ahan-api.torkahmad.workers.dev/api/market/v1','factory',10,1,'0.9.6'),
 ('roofing','شیروانی و سوله','ورق کرکره، فلاشینگ، آبرو، اجرا و پیمانکار','/web/index.html?module=roofing','https://bazar-ahan-api.torkahmad.workers.dev/api/market/v1','home',20,1,'0.9.6'),
 ('producers','حمایت از تولیدکنندگان','خدمات، همکاری و فرصت‌های شغلی تولیدکنندگان و کشاورزان','/web/index.html?module=producers','https://bazar-ahan-api.torkahmad.workers.dev/api/market/v1','users',50,1,'0.9.6'),
 ('payments','پرداخت امن','مدیریت مرحله‌ای معامله و تسویه پس از اتصال ارائه‌دهنده مجاز','/web/index.html?module=payments','https://bazar-ahan-api.torkahmad.workers.dev/api/market/v1','shield-check',60,1,'0.9.6');
