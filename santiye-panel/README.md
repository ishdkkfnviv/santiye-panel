# Şantiye Panel — Maliyet & Kâr Takip Sistemi

Türkiye'deki KOBİ inşaat firmaları için şantiye bazlı masraf ve kâr takip uygulaması.

**Stack:** Next.js 15 · Supabase · Tailwind CSS · TypeScript · Recharts

---

## Kurulum

### 1. Bağımlılıkları Yükle

```bash
npm install
```

### 2. Supabase Projesi Oluştur

1. [supabase.com](https://supabase.com) → Yeni proje oluştur
2. **SQL Editor** → `supabase/schema.sql` içeriğini yapıştır ve çalıştır
3. **Settings > API** → Project URL ve anon key'i kopyala

### 3. Ortam Değişkenlerini Ayarla

Proje kökünde `.env.local` dosyası oluştur:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 4. Geliştirme Sunucusunu Başlat

```bash
npm run dev
```

Tarayıcıda açın: [http://localhost:3000](http://localhost:3000)

---

## Özellikler

| Özellik | Durum |
|---------|-------|
| Supabase Auth (E-posta + Şifre) | ✅ |
| Şantiye CRUD | ✅ |
| Masraf girişi (3 kategori, alt kategoriler) | ✅ |
| Hakediş girişi | ✅ |
| Net Kâr & Kâr Marjı hesabı | ✅ |
| Masraf dağılım grafiği (Recharts) | ✅ |
| Karanlık tema | ✅ |
| Mobil uyumlu | ✅ |
| RLS (Row Level Security) | ✅ |

---

## Proje Yapısı

```
santiye-panel/
├── app/
│   ├── (auth)/giris/           ← Giriş sayfası
│   ├── (auth)/kayit/           ← Kayıt sayfası
│   ├── (dashboard)/            ← Korumalı alan
│   │   ├── page.tsx            ← Ana Dashboard
│   │   └── santiyeler/         ← Şantiye yönetimi
│   └── api/auth/callback/      ← Supabase OAuth
├── components/
│   ├── layout/                 ← Sidebar, Header
│   ├── ui/                     ← KarKarti, StatBadge, formlar
│   └── charts/                 ← MasrafDagilimi (Recharts)
├── lib/
│   ├── supabase/               ← Client & Server konfigürasyonu
│   ├── actions/                ← Server Actions (CRUD)
│   └── utils/formatters.ts     ← ₺ formatı, tarih, yüzde
└── supabase/schema.sql         ← Veritabanı şeması + RLS
```

---

## Veritabanı Şeması

```
santiyeler   →  masraflar   (1-N)
santiyeler   →  hakedisler  (1-N)
```

`masraflar.kategori` alanı: `malzeme | iscilik | genel_gider`  
`masraflar.alt_kategori` alanı: Demir, Beton, Usta Yevmiyesi vb.

Bu yapı sayesinde ileride **"En çok hangi kalemden zarar ediyorum?"** analizi doğrudan SQL ile çekilebilir.
