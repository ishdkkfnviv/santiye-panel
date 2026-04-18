-- ============================================================
-- Migrasyon: Vergi kategorisi + Ödeme yöntemi sütunu
-- Supabase SQL Editor'da çalıştırın
-- ============================================================

-- 1. Ödeme yöntemi sütununu ekle
ALTER TABLE public.masraflar
  ADD COLUMN IF NOT EXISTS odeme_yontemi TEXT NOT NULL DEFAULT 'nakit'
  CHECK (odeme_yontemi IN ('banka', 'nakit'));

-- 2. Kategori CHECK kısıtını güncelle (vergi eklendi)
ALTER TABLE public.masraflar
  DROP CONSTRAINT IF EXISTS masraflar_kategori_check;

ALTER TABLE public.masraflar
  ADD CONSTRAINT masraflar_kategori_check
  CHECK (kategori IN ('malzeme', 'taseron', 'is_makinesi', 'personel', 'vergi', 'diger'));

-- 3. PostgREST cache yenile
NOTIFY pgrst, 'reload schema';
