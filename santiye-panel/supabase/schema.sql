-- ============================================================
-- Şantiye Panel — Supabase Veritabanı Şeması
-- Bu dosyayı Supabase > SQL Editor'a yapıştırın ve çalıştırın
-- ============================================================

-- Uzantılar
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. TABLO: santiyeler
-- ============================================================
CREATE TABLE IF NOT EXISTS public.santiyeler (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ad               TEXT NOT NULL,
  konum            TEXT,
  durum            TEXT NOT NULL DEFAULT 'aktif'
                   CHECK (durum IN ('aktif', 'tamamlandi', 'askida')),
  baslangic_tarihi DATE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. TABLO: masraflar
-- ============================================================
CREATE TABLE IF NOT EXISTS public.masraflar (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  santiye_id    UUID NOT NULL REFERENCES public.santiyeler(id) ON DELETE CASCADE,
  kategori      TEXT NOT NULL CHECK (kategori IN ('malzeme', 'iscilik', 'genel_gider')),
  alt_kategori  TEXT NOT NULL,
  aciklama      TEXT,
  tutar         NUMERIC(14, 2) NOT NULL CHECK (tutar > 0),
  tarih         DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. TABLO: hakedisler
-- ============================================================
CREATE TABLE IF NOT EXISTS public.hakedisler (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  santiye_id  UUID NOT NULL REFERENCES public.santiyeler(id) ON DELETE CASCADE,
  aciklama    TEXT,
  tutar       NUMERIC(14, 2) NOT NULL CHECK (tutar > 0),
  tarih       DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 4. ROW LEVEL SECURITY (RLS) — Zorunlu!
-- ============================================================

-- RLS'yi etkinleştir
ALTER TABLE public.santiyeler ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.masraflar   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hakedisler  ENABLE ROW LEVEL SECURITY;

-- santiyeler politikası: sadece kendi şantiyelerini görsün
CREATE POLICY "Kullanici kendi santiyelerini yonetir"
  ON public.santiyeler FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- masraflar politikası: sadece kendi şantiyelerinin masraflarını görsün
CREATE POLICY "Kullanici kendi masraflarini yonetir"
  ON public.masraflar FOR ALL
  USING (
    santiye_id IN (
      SELECT id FROM public.santiyeler WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    santiye_id IN (
      SELECT id FROM public.santiyeler WHERE user_id = auth.uid()
    )
  );

-- hakedisler politikası
CREATE POLICY "Kullanici kendi hakedislerini yonetir"
  ON public.hakedisler FOR ALL
  USING (
    santiye_id IN (
      SELECT id FROM public.santiyeler WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    santiye_id IN (
      SELECT id FROM public.santiyeler WHERE user_id = auth.uid()
    )
  );

-- ============================================================
-- 5. İNDEKSLER — Performans
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_santiyeler_user_id    ON public.santiyeler(user_id);
CREATE INDEX IF NOT EXISTS idx_masraflar_santiye_id  ON public.masraflar(santiye_id);
CREATE INDEX IF NOT EXISTS idx_masraflar_kategori    ON public.masraflar(kategori);
CREATE INDEX IF NOT EXISTS idx_masraflar_tarih       ON public.masraflar(tarih);
CREATE INDEX IF NOT EXISTS idx_hakedisler_santiye_id ON public.hakedisler(santiye_id);

-- ============================================================
-- 6. ANALİZ SORGUSU — Örnek
-- "En çok hangi kalemden zarar ediyorum?"
-- ============================================================
-- SELECT
--   kategori,
--   alt_kategori,
--   SUM(tutar)    AS toplam_tutar,
--   COUNT(*)      AS islem_sayisi,
--   AVG(tutar)    AS ortalama_tutar
-- FROM public.masraflar
-- WHERE santiye_id = '<santiye-uuid>'
-- GROUP BY kategori, alt_kategori
-- ORDER BY toplam_tutar DESC;
