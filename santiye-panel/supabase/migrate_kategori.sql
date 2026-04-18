-- ============================================================
-- Kategori güncelleme migrasyonu
-- Supabase SQL Editor'da çalıştırın
-- ============================================================

-- Eski CHECK kısıtını kaldır
ALTER TABLE public.masraflar
  DROP CONSTRAINT IF EXISTS masraflar_kategori_check;

-- Yeni kategorilerle yeniden ekle
ALTER TABLE public.masraflar
  ADD CONSTRAINT masraflar_kategori_check
  CHECK (kategori IN ('malzeme', 'taseron', 'is_makinesi', 'personel', 'diger'));

-- PostgREST schema cache'ini yenile
NOTIFY pgrst, 'reload schema';
