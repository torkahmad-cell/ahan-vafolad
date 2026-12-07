-- Bazar Ahan six-domain taxonomy. Additive only; does not touch Ofogh Andishe data.
UPDATE market_categories SET market_path='steel' WHERE id='steel-products';
INSERT OR IGNORE INTO market_categories(id,code,name_fa,market_path,sort_order) VALUES
 ('agri-food','agri-food','محصولات کشاورزی و غذایی','agriculture',50),
 ('agri-grains','agri-grains','غلات و حبوبات','agriculture',51),
 ('agri-fruits','agri-fruits','میوه و محصولات باغی','agriculture',52),
 ('agri-livestock','agri-livestock','دام، طیور و فرآورده‌ها','agriculture',53),
 ('crafts-handmade','crafts-handmade','صنایع دستی و دست‌ساز','crafts',60),
 ('local-products','local-products','تولیدات محلی','crafts',61),
 ('producer-services','producer-services','خدمات و پشتیبانی تولید','producers',70),
 ('producer-jobs','producer-jobs','فرصت‌های شغلی و همکاری','producers',71),
 ('producer-equipment','producer-equipment','تجهیزات و نهاده‌های تولید','producers',72);
INSERT OR IGNORE INTO market_schema_migrations(version,description)
VALUES ('2026-12-07-ecosystem-002','Add six-domain Bazar Ahan ecosystem taxonomy');
