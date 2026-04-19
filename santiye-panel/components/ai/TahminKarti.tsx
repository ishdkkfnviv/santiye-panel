'use client'

import { useState } from 'react'
import { formatTL } from '@/lib/utils/formatters'

interface TahminKartiProps {
  toplamHakedis: number
  toplamMasraf: number
  aylikVeriler: Array<{ ay: string; masraf: number; hakedis: number }>
}

export default function TahminKarti({
  toplamHakedis,
  toplamMasraf,
  aylikVeriler,
}: TahminKartiProps) {
  const [yukleniyor, setYukleniyor] = useState(false)
  const [tahmin, setTahmin] = useState<any>(null)

  async function tahminAl() {
    setYukleniyor(true)
    try {
      const res = await fetch('/api/ai/tahmin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toplamHakedis,
          toplamMasraf,
          aylikVeriler,
        }),
      })

      if (!res.ok) throw new Error('Tahmin hatası')

      const data = await res.json()
      setTahmin(data)
    } catch (err) {
      console.error('Tahmin alınamadı:', err)
    } finally {
      setYukleniyor(false)
    }
  }

  // Basit hesaplama (API yoksa local)
  const sonAyMasraf = aylikVeriler[aylikVeriler.length - 1]?.masraf || toplamMasraf
  const oncekiAyMasraf = aylikVeriler[aylikVeriler.length - 2]?.masraf || sonAyMasraf
  const ortalamaArtis = sonAyMasraf > 0 ? (sonAyMasraf - oncekiAyMasraf) / oncekiAyMasraf : 0
  const tahminiAySonuMasraf = sonAyMasraf * (1 + Math.max(0, ortalamaArtis))
  const tahminiNetKar = toplamHakedis - tahminiAySonuMasraf

  return (
    <div className="kart">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <div>
            <h3 className="font-baslik text-lg font-bold text-metin-1">AI Tahminler</h3>
            <p className="text-xs text-metin-3 font-govde">Trend analizine göre projeksiyon</p>
          </div>
        </div>
        <button
          onClick={tahminAl}
          disabled={yukleniyor}
          className="text-xs text-vurgu hover:text-vurgu-koyu font-govde font-medium transition-colors"
        >
          {yukleniyor ? 'Hesaplanıyor...' : 'Yenile'}
        </button>
      </div>

      <div className="space-y-3">
        {/* Tahmini Ay Sonu Masraf */}
        <div className="bg-yuzey2 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-metin-3 font-govde">Tahmini Ay Sonu Masraf</span>
            <span className="font-baslik text-lg font-bold text-metin-1">{formatTL(tahminiAySonuMasraf)}</span>
          </div>
          {ortalamaArtis > 0 && (
            <p className="text-xs text-zarar font-govde mt-1">
              ⚠️ Trende göre %{(ortalamaArtis * 100).toFixed(0)} artış bekleniyor
            </p>
          )}
        </div>

        {/* Tahmini Net Kâr */}
        <div className="bg-yuzey2 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-metin-3 font-govde">Tahmini Net Kâr</span>
            <span className={`font-baslik text-lg font-bold ${tahminiNetKar >= 0 ? 'text-kar' : 'text-zarar'}`}>
              {tahminiNetKar >= 0 ? '+' : ''}{formatTL(tahminiNetKar)}
            </span>
          </div>
        </div>

        {/* Öneriler */}
        <div className="border border-vurgu/20 rounded-lg p-3 bg-vurgu/5">
          <p className="text-xs text-vurgu font-govde font-medium mb-1 flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            AI Önerisi
          </p>
          <p className="text-xs text-metin-2 font-govde">
            {ortalamaArtis > 0.2
              ? 'Masraf artış trendi yüksek. Malzeme alımlarını toplu yaparak indirim almayı deneyin.'
              : tahminiNetKar < 0
              ? 'Kâr marjı negatif görünüyor. Hakediş artışı veya masraf kısıntısı değerlendirin.'
              : 'Mali durum stabil. Mevcut stratejiyi sürdürebilirsiniz.'}
          </p>
        </div>
      </div>
    </div>
  )
}
