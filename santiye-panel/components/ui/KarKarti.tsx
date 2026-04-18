'use client'

import { formatTL, formatYuzde, karMarji, VERGI_ORANI } from '@/lib/utils/formatters'

interface KarKartiProps {
  toplamHakedis: number
  toplamMasraf: number
  bankaMasraf?: number
  buyuk?: boolean
}

export default function KarKarti({
  toplamHakedis,
  toplamMasraf,
  bankaMasraf = 0,
  buyuk = false,
}: KarKartiProps) {
  const netKar = toplamHakedis - toplamMasraf
  const marj = karMarji(netKar, toplamHakedis)
  const karlimi = netKar >= 0
  const marjYuzde = Math.min(Math.abs(marj), 100)

  // Gerçek Net Kâr hesabı
  const vergiyeTabiKar = toplamHakedis - bankaMasraf
  const tahminiVergi = vergiyeTabiKar > 0 ? vergiyeTabiKar * VERGI_ORANI : 0
  const gercekNetKar = netKar - tahminiVergi
  const gercekKarlimi = gercekNetKar >= 0

  return (
    <div className={`${buyuk ? 'col-span-2' : ''} space-y-4`}>
      {/* Ana Net Kâr Kartı */}
      <div
        className={`kart relative overflow-hidden ${
          karlimi ? 'glow-kar border-kar/20' : 'glow-zarar border-zarar/20'
        }`}
      >
        <div
          className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 ${
            karlimi ? 'bg-kar' : 'bg-zarar'
          }`}
        />

        <div className="relative">
          <p className="etiket">Net Kâr / Zarar</p>

          <div className={`font-baslik font-bold tracking-tight ${
            buyuk ? 'text-5xl lg:text-6xl' : 'text-4xl'
          } ${karlimi ? 'text-kar' : 'text-zarar'}`}>
            {karlimi ? '+' : ''}{formatTL(netKar)}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <div className={`flex items-center gap-1 text-sm font-govde font-medium ${
              karlimi ? 'text-kar' : 'text-zarar'
            }`}>
              {karlimi ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                </svg>
              )}
              Kâr Marjı: {formatYuzde(marj)}
            </div>
          </div>

          {toplamHakedis > 0 && (
            <div className="mt-4">
              <div className="h-2 bg-kenar rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ease-out ${
                    karlimi ? 'bg-kar' : 'bg-zarar'
                  }`}
                  style={{ width: `${marjYuzde}%` }}
                />
              </div>
              <div className="flex justify-between mt-1.5 text-xs text-metin-3 font-govde">
                <span>Masraf: {formatTL(toplamMasraf)}</span>
                <span>Hakediş: {formatTL(toplamHakedis)}</span>
              </div>
            </div>
          )}

          {toplamHakedis === 0 && (
            <p className="mt-3 text-xs text-metin-3 font-govde">
              Hakediş girişi yapılmadı henüz.
            </p>
          )}
        </div>
      </div>

      {/* Gerçek Net Kâr — Vergi Sonrası */}
      {toplamHakedis > 0 && (
        <div className={`kart relative overflow-hidden border-dashed ${
          gercekKarlimi ? 'border-kar/30' : 'border-zarar/30'
        }`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-zarar/10 border border-zarar/20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-zarar" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
                  </svg>
                </div>
                <p className="etiket mb-0">Gerçek Net Kâr (Vergi Sonrası)</p>
              </div>

              {/* Hesap detayı */}
              <div className="space-y-1.5 text-sm font-govde mb-3">
                <div className="flex justify-between text-metin-3">
                  <span>Vergiye Tabi Kâr (Banka masrafları düşülmüş)</span>
                  <span className="text-metin-2">{formatTL(vergiyeTabiKar)}</span>
                </div>
                <div className="flex justify-between text-zarar">
                  <span>Tahmini Vergi (%{(VERGI_ORANI * 100).toFixed(0)})</span>
                  <span className="font-medium">-{formatTL(tahminiVergi)}</span>
                </div>
                {bankaMasraf > 0 && bankaMasraf !== toplamMasraf && (
                  <div className="flex justify-between text-metin-3 text-xs pt-1 border-t border-kenar/30">
                    <span>Banka (faturalı): {formatTL(bankaMasraf)} · Nakit: {formatTL(toplamMasraf - bankaMasraf)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Büyük rakam */}
            <div className="text-right flex-shrink-0">
              <p className={`font-baslik text-3xl lg:text-4xl font-bold ${
                gercekKarlimi ? 'text-kar' : 'text-zarar'
              }`}>
                {gercekKarlimi ? '+' : ''}{formatTL(gercekNetKar)}
              </p>
              <p className="text-xs text-metin-3 font-govde mt-1">
                Elinize kalan
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
