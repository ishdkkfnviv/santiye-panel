'use client'

import { useState, useRef } from 'react'
import { masrafEkle } from '@/lib/actions/masraf'
import SesliKomut from '@/components/ai/SesliKomut'

const KATEGORILER = [
  {
    id: 'malzeme',
    label: 'Malzeme',
    altKategoriler: [
      'Demir / Çelik', 'Beton / Hazır Beton', 'Tuğla / Briket', 'Çimento',
      'Kum / Mıcır', 'Alçı / Sıva', 'Boya', 'Fayans / Seramik',
      'Doğrama / Pencere', 'İzolasyon', 'Elektrik Malzemesi', 'Su Tesisatı', 'Diğer',
    ],
  },
  {
    id: 'taseron',
    label: 'Taşeron',
    altKategoriler: [
      'Betonarme Taşeronu', 'Duvar / Sıva Taşeronu', 'Boya Taşeronu',
      'Elektrik Taşeronu', 'Tesisat Taşeronu', 'Çatı Taşeronu',
      'Zemin / Kaplama Taşeronu', 'Alçıpan Taşeronu', 'Diğer',
    ],
  },
  {
    id: 'is_makinesi',
    label: 'İş Makinesi',
    altKategoriler: [
      'Ekskavatör / Kepçe', 'Vinç', 'Forklift', 'Beton Mikseri',
      'Kompresör', 'Jeneratör', 'Kamyon / Damperli', 'Diğer',
    ],
  },
  {
    id: 'personel',
    label: 'Personel',
    altKategoriler: [
      'Usta Yevmiyesi', 'Kalıpçı', 'Demirci', 'Sıvacı', 'Boyacı',
      'Fayansçı', 'Elektrikçi', 'Tesisatçı', 'İşçi (Çırak)',
      'Şantiye Şefi', 'Mühendis', 'Diğer',
    ],
  },
  {
    id: 'vergi',
    label: 'Vergi',
    altKategoriler: [
      'KDV', 'Stopaj', 'Damga Vergisi', 'SGK Primi', 'Gelir Vergisi', 'Diğer Vergi',
    ],
  },
  {
    id: 'diger',
    label: 'Diğer',
    altKategoriler: [
      'Yakıt / Mazot', 'Nakliye', 'Kira (Şantiye)', 'Kira (Araç)',
      'Elektrik Faturası', 'Su Faturası', 'Sigorta', 'Ruhsat / Harç',
      'Muhasebe / Danışmanlık', 'Diğer',
    ],
  },
]

const KATEGORI_RENK: Record<string, string> = {
  malzeme:     'text-vurgu    bg-vurgu/10    border-vurgu/40',
  taseron:     'text-blue-400 bg-blue-500/10 border-blue-500/40',
  is_makinesi: 'text-kar      bg-kar/10      border-kar/40',
  personel:    'text-purple-400 bg-purple-500/10 border-purple-500/40',
  vergi:       'text-zarar    bg-zarar/10    border-zarar/40',
  diger:       'text-metin-2  bg-yuzey2      border-kenar',
}

const KATEGORI_EMOJI: Record<string, string> = {
  malzeme: '🧱', taseron: '🏗️', is_makinesi: '🚜', personel: '👷', vergi: '🧾', diger: '📦',
}

interface AISonuc {
  tutar?: number
  kdv?: number
  tarih?: string
  firma?: string
  malzeme?: string
  kategori_tahmini?: string
}

export default function MasrafEklePage() {
  const [kategori, setKategori] = useState<string>('')
  const [altKategori, setAltKategori] = useState<string>('')
  const [odemeYontemi, setOdemeYontemi] = useState<string>('nakit')
  const [tutar, setTutar] = useState<string>('')
  const [tarih, setTarih] = useState<string>(new Date().toISOString().split('T')[0])
  const [aciklama, setAciklama] = useState<string>('')

  // AI Fatura Analizi
  const [aiYukleniyor, setAiYukleniyor] = useState(false)
  const [aiSonuc, setAiSonuc] = useState<AISonuc | null>(null)
  const [aiHata, setAiHata] = useState<string | null>(null)
  const [onizleme, setOnizleme] = useState<string | null>(null)
  const dosyaRef = useRef<HTMLInputElement>(null)

  const secilenKat = KATEGORILER.find((k) => k.id === kategori)

  async function fotoAnaliz(dosya: File) {
    setAiYukleniyor(true)
    setAiHata(null)
    setAiSonuc(null)

    // Önizleme oluştur
    const reader = new FileReader()
    reader.onload = (e) => setOnizleme(e.target?.result as string)
    reader.readAsDataURL(dosya)

    try {
      const formData = new FormData()
      formData.append('image', dosya)

      const res = await fetch('/api/fatura-analiz', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'AI analizi başarısız')
      }

      const data: AISonuc = await res.json()
      setAiSonuc(data)

      // Alanları otomatik doldur
      if (data.tutar) setTutar(String(data.tutar))
      if (data.tarih) setTarih(data.tarih)
      if (data.firma || data.malzeme) {
        setAciklama([data.firma, data.malzeme].filter(Boolean).join(' — '))
      }
      if (data.kategori_tahmini) {
        const eslesen = KATEGORILER.find((k) => k.id === data.kategori_tahmini)
        if (eslesen) {
          setKategori(data.kategori_tahmini)
          setAltKategori('')
        }
      }
      // Fatura varsa muhtemelen Banka
      setOdemeYontemi('banka')
    } catch (err: unknown) {
      setAiHata(err instanceof Error ? err.message : 'Bilinmeyen hata')
    } finally {
      setAiYukleniyor(false)
    }
  }

  function dosyaSecildi(e: React.ChangeEvent<HTMLInputElement>) {
    const dosya = e.target.files?.[0]
    if (dosya) fotoAnaliz(dosya)
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Başlık */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="text-metin-3 hover:text-metin-1 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="font-baslik text-4xl font-bold text-metin-1 tracking-wide">MASRAF EKLE</h1>
      </div>

      {/* FOTOĞRAF YÜKLE — AI Fatura Analizi */}
      <div className="kart border-dashed border-vurgu/30">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-vurgu/10 border border-vurgu/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-vurgu" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-govde font-medium text-metin-1">Fatura Fotoğrafı ile Otomatik Doldur</p>
            <p className="text-xs text-metin-3 font-govde">AI faturadaki tutar, tarih ve firma bilgisini okur</p>
          </div>
        </div>

        {/* Yükleme alanı */}
        <input
          ref={dosyaRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={dosyaSecildi}
        />

        {onizleme ? (
          <div className="relative">
            <img
              src={onizleme}
              alt="Fatura önizleme"
              className="w-full h-40 object-cover rounded-lg border border-kenar"
            />
            <button
              type="button"
              onClick={() => { setOnizleme(null); setAiSonuc(null); if (dosyaRef.current) dosyaRef.current.value = '' }}
              className="absolute top-2 right-2 w-6 h-6 bg-zemin/80 rounded-full flex items-center justify-center text-metin-3 hover:text-zarar transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => dosyaRef.current?.click()}
            disabled={aiYukleniyor}
            className="w-full py-6 border-2 border-dashed border-kenar hover:border-vurgu/40 rounded-xl flex flex-col items-center gap-2 text-metin-3 hover:text-vurgu transition-all duration-200"
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm font-govde font-medium">Fatura fotoğrafı yükle veya çek</span>
          </button>
        )}

        {/* AI Yükleniyor */}
        {aiYukleniyor && (
          <div className="mt-3 flex items-center gap-2 text-vurgu text-sm font-govde">
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            AI faturayı analiz ediyor...
          </div>
        )}

        {/* AI Hata */}
        {aiHata && (
          <div className="mt-3 bg-zarar/10 border border-zarar/30 rounded-lg px-3 py-2 text-zarar text-xs font-govde">
            {aiHata}
          </div>
        )}

        {/* AI Sonuç — Onay kartı */}
        {aiSonuc && !aiYukleniyor && (
          <div className="mt-3 bg-kar/5 border border-kar/20 rounded-lg p-3 space-y-2">
            <p className="text-xs font-govde font-medium text-kar flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              AI Analizi Tamamlandı — Alanlar otomatik dolduruldu
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-govde">
              {aiSonuc.tutar && (
                <div><span className="text-metin-3">Tutar:</span> <span className="text-metin-1 font-medium">{aiSonuc.tutar} ₺</span></div>
              )}
              {aiSonuc.kdv && (
                <div><span className="text-metin-3">KDV:</span> <span className="text-metin-1 font-medium">{aiSonuc.kdv} ₺</span></div>
              )}
              {aiSonuc.tarih && (
                <div><span className="text-metin-3">Tarih:</span> <span className="text-metin-1 font-medium">{aiSonuc.tarih}</span></div>
              )}
              {aiSonuc.firma && (
                <div><span className="text-metin-3">Firma:</span> <span className="text-metin-1 font-medium">{aiSonuc.firma}</span></div>
              )}
              {aiSonuc.malzeme && (
                <div className="col-span-2"><span className="text-metin-3">İçerik:</span> <span className="text-metin-1 font-medium">{aiSonuc.malzeme}</span></div>
              )}
            </div>
            <p className="text-xs text-metin-3 font-govde mt-1">
              Alanları kontrol edin, gerekirse düzenleyin ve kaydedin.
            </p>
          </div>
        )}
      </div>

      {/* SESLİ KOMUT */}
      <div className="kart border-dashed border-vurgu/30">
        <SesliKomut
          onSonuc={(sonuc) => {
            if (sonuc.tutar) setTutar(String(sonuc.tutar))
            if (sonuc.tarih) setTarih(sonuc.tarih)
            if (sonuc.kategori) {
              setKategori(sonuc.kategori)
              setAltKategori(sonuc.alt_kategori || '')
            }
            if (sonuc.odeme_yontemi) setOdemeYontemi(sonuc.odeme_yontemi)
            if (sonuc.aciklama) setAciklama(sonuc.aciklama)
          }}
          onSoru={(soru) => {
            // Soru sorulduğunda chatbot'a yönlendirilebilir
            alert(`Soru: ${soru}\n\nBu özellik yakında eklenecek!`)
          }}
        />
      </div>

      {/* MASRAF FORMU */}
      <div className="kart space-y-5">
        <form action={masrafEkle} className="space-y-5">
          <SantiyeIdInput />

          {/* KATEGORİ DROPDOWN */}
          <div>
            <label className="etiket">Kategori *</label>
            <div className="relative">
              <select
                name="kategori"
                className="input-base appearance-none pr-10"
                value={kategori}
                onChange={(e) => { setKategori(e.target.value); setAltKategori('') }}
                required
              >
                <option value="">— Kategori seçiniz —</option>
                {KATEGORILER.map((k) => (
                  <option key={k.id} value={k.id}>
                    {KATEGORI_EMOJI[k.id]} {k.label}
                  </option>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-metin-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            {kategori && (
              <div className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-govde font-medium ${KATEGORI_RENK[kategori]}`}>
                <span>{KATEGORI_EMOJI[kategori]}</span>
                <span>{secilenKat?.label}</span>
              </div>
            )}
          </div>

          {/* ALT KATEGORİ */}
          <div>
            <label className="etiket">Alt Kategori *</label>
            <div className="relative">
              <select
                name="alt_kategori"
                className="input-base appearance-none pr-10 disabled:opacity-40 disabled:cursor-not-allowed"
                value={altKategori}
                onChange={(e) => setAltKategori(e.target.value)}
                disabled={!kategori}
                required
              >
                <option value="">
                  {kategori ? '— Alt kategori seçiniz —' : '← Önce kategori seçin'}
                </option>
                {secilenKat?.altKategoriler.map((ak) => (
                  <option key={ak} value={ak}>{ak}</option>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-metin-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* TUTAR */}
          <div>
            <label className="etiket">Tutar (₺) *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-metin-3 font-baslik font-bold text-lg">₺</span>
              <input
                name="tutar"
                type="number"
                min="1"
                step="1"
                className="input-base pl-8 font-baslik text-lg font-bold"
                placeholder="0"
                value={tutar}
                onChange={(e) => setTutar(e.target.value)}
                required
              />
            </div>
          </div>

          {/* TARİH */}
          <div>
            <label className="etiket">Tarih *</label>
            <input
              name="tarih"
              type="date"
              className="input-base"
              value={tarih}
              onChange={(e) => setTarih(e.target.value)}
              required
            />
          </div>

          {/* ÖDEME YÖNTEMİ */}
          <div>
            <label className="etiket">Ödeme Yöntemi *</label>
            <input type="hidden" name="odeme_yontemi" value={odemeYontemi} />
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setOdemeYontemi('banka')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all duration-200 font-govde text-sm font-medium ${
                  odemeYontemi === 'banka'
                    ? 'border-blue-500/50 bg-blue-500/10 text-blue-400'
                    : 'border-kenar bg-yuzey2 text-metin-3 hover:border-kenar/80'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Banka (Faturalı)
              </button>
              <button
                type="button"
                onClick={() => setOdemeYontemi('nakit')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all duration-200 font-govde text-sm font-medium ${
                  odemeYontemi === 'nakit'
                    ? 'border-vurgu/50 bg-vurgu/10 text-vurgu'
                    : 'border-kenar bg-yuzey2 text-metin-3 hover:border-kenar/80'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Nakit (Elden)
              </button>
            </div>
            {odemeYontemi === 'nakit' && (
              <p className="mt-2 text-xs text-vurgu/80 font-govde flex items-center gap-1">
                <svg className="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Nakit masraflar kasadan düşer ama vergi matrahını azaltmaz
              </p>
            )}
          </div>

          {/* AÇIKLAMA */}
          <div>
            <label className="etiket">Açıklama (İsteğe Bağlı)</label>
            <input
              name="aciklama"
              type="text"
              className="input-base"
              placeholder="Fatura no, tedarikçi adı vb."
              value={aciklama}
              onChange={(e) => setAciklama(e.target.value)}
            />
          </div>

          {/* BUTONLAR */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="btn-ghost flex-1"
            >
              İptal
            </button>
            <button type="submit" className="btn-primary flex-1">
              Masrafı Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function SantiyeIdInput() {
  const id = typeof window !== 'undefined'
    ? window.location.pathname.split('/')[2]
    : ''
  return <input type="hidden" name="santiye_id" value={id} />
}
