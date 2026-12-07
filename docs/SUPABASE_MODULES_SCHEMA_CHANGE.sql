-- Applied additively to Supabase project perczfzcmezfmsjjaqcw on 2026-12-07.
-- Safe to keep as deployment record; do not run against the legacy Cloudflare D1 database.
BEGIN;

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS module_slug text NOT NULL DEFAULT 'steel';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'categories_module_slug_check'
      AND conrelid = 'public.categories'::regclass
  ) THEN
    ALTER TABLE public.categories
      ADD CONSTRAINT categories_module_slug_check
      CHECK (module_slug IN ('steel','roofing','agriculture','crafts','producers','payments'));
  END IF;
END $$;

UPDATE public.categories
SET module_slug = CASE
  WHEN slug IN ('roofing','steel-structure') THEN 'roofing'
  ELSE 'steel'
END;

INSERT INTO public.categories (slug, name, sort_order, is_active, module_slug)
VALUES
  ('fresh-produce', 'محصولات تازه کشاورزی', 1, true, 'agriculture'),
  ('grains', 'غلات و حبوبات', 2, true, 'agriculture'),
  ('livestock-dairy', 'دام و لبنیات', 3, true, 'agriculture'),
  ('processed-food', 'مواد غذایی فرآوری‌شده', 4, true, 'agriculture'),
  ('handicrafts', 'صنایع دستی', 1, true, 'crafts'),
  ('local-products', 'تولیدات محلی', 2, true, 'crafts'),
  ('jobs', 'استخدام و فرصت شغلی', 1, true, 'producers'),
  ('services', 'خدمات تخصصی', 2, true, 'producers'),
  ('cooperation', 'همکاری و مشارکت تولیدی', 3, true, 'producers'),
  ('equipment', 'تجهیزات تولید', 4, true, 'producers')
ON CONFLICT (slug) DO UPDATE
SET module_slug = EXCLUDED.module_slug,
    name = EXCLUDED.name,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

CREATE INDEX IF NOT EXISTS categories_module_active_order_idx
  ON public.categories (module_slug, is_active, sort_order);
COMMIT;
