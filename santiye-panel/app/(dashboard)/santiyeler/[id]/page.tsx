import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import KarKarti from '@/components/ui/KarKarti'
import MasrafDagilimi from '@/components/charts/MasrafDagilimi'
import { masrafSil } from '@/lib/actions/masraf'
import { hakedisSil } from '@/lib/actions/hakedis'
import { formatTL, formatTarihKisa, durumEtiket, durumRenk, kategoriEtiket, kategoriRenk } from '@/lib/utils/formatters'

interface Props {
  params: Promise<{ id: string }>
}

export default async function SantiyeDetayPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: santiye } = await supabase
    .from('santiyeler')
    .select('*')
    .eq('id', id)
    .eq('user_id', user!.id)
    .single()

  if (!santiye) notFound()

  const [{ data: masraflar }, { data: hakedisler }] = await Promise.all([
    supabase.from('masraflar').select('*').eq('santiye_id', id).order('tarih', { ascending: false }),
    supabase.from('hakedisler').select('*').eq('santiye_id', id).order('tarih', { ascending: false }),
  ])

  const toplamHakedis = (hakedisler || []).reduce((t, h) => t + Number(h.tutar), 0)
  const toplamMasraf = (masraflar || []).reduce((t, m) => t + Number(m.tutar), 0)
  const bankaMasraf = (masraflar || []).filter((m: { odeme_yontemi?: string }) => m.odeme_yontemi === 'banka').reduce((t: number, m: { tutar: number }) => t + Number(m.tutar), 0)

  // Kategori dağılımı
  const kategoriToplam: Record<string, number> = {}
  ;(masraflar || []).forEach((m) => {
    kategoriToplam[m.kategori] = (kategoriToplam[m.kategori] || 0) + Number(m.tutar)
  })
  const grafikData = Object.entries(kategoriToplam).map(([kat, val]) => ({
    name: kategoriEtiket[kat] || kat,
    value: val,
    fill: kategoriRenk[kat] || '#94A3B8',
  }))

  return (
    <div className="space-y-6">
      {/* Başlık */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <Link href="/santiyeler" className="text-metin-3 hover:text-metin-1 transition-colors mt-1.5 flex-shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="min-w-0">
            <h1 className="font-baslik text-3xl lg:text-4xl font-bold text-metin-1 tracking-wide leading-tight">
              {santiye.ad.toUpperCase()}
            </h1>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              {santiye.konum && (
                <span className="text-xs text-metin-3 font-govde flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  {santiye.konum}
                </span>
              )}
              <span className={`text-xs font-govde px-2.5 py-1 rounded-full border ${durumRenk[santiye.durum]}`}>
                {durumEtiket[santiye.durum]}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-shrink-0">
          <Link href={`/santiyeler/${id}/masraf-ekle`} className="btn-primary flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:inline">Masraf</span>
          </Link>
          <Link href={`/santiyeler/${id}/hakedis-ekle`} className="btn-ghost border border-kenar flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1" />
            </svg>
            <span className="hidden sm:inline">Hakediş</span>
          </Link>
        </div>
      </div>

      {/* Kâr Kartı */}
      <KarKarti toplamHakedis={toplamHakedis} toplamMasraf={toplamMasraf} bankaMasraf={bankaMasraf} buyuk />

      {/* Grafik + Hakediş Listesi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pasta Grafik */}
        <MasrafDagilimi data={grafikData} toplamMasraf={toplamMasraf} />

        {/* Hakediş Listesi */}
        <div className="kart">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-baslik text-xl font-bold text-metin-1">Hakediş Kayıtları</h3>
            <Link href={`/santiyeler/${id}/hakedis-ekle`} className="text-xs text-vurgu hover:text-vurgu-koyu font-govde transition-colors">
              + Ekle
            </Link>
          </div>

          {(hakedisler || []).length === 0 ? (
            <p className="text-metin-3 text-sm font-govde py-6 text-center">
              Henüz hakediş girilmedi.
            </p>
          ) : (
            <div className="space-y-2">
              {(hakedisler || []).map((h) => (
                <div key={h.id} className="flex items-center justify-between py-2.5 border-b border-kenar/50 last:border-0">
                  <div>
                    <p className="text-sm font-govde text-metin-1 font-medium">
                      {h.aciklama || 'Hakediş'}
                    </p>
                    <p className="text-xs text-metin-3 font-govde">{formatTarihKisa(h.tarih)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-vurgu font-baslik text-lg font-bold">+{formatTL(h.tutar)}</span>
                    <form action={async () => { 'use server'; await hakedisSil(h.id, id) }}>
                      <button type="submit" className="text-metin-3 hover:text-zarar transition-colors p-1">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Toplam */}
          {(hakedisler || []).length > 0 && (
            <div className="mt-3 pt-3 border-t border-kenar flex justify-between">
              <span className="text-sm font-govde text-metin-3">Toplam Hakediş</span>
              <span className="font-baslik text-xl font-bold text-vurgu">{formatTL(toplamHakedis)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Masraf Tablosu */}
      <div className="kart">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-baslik text-xl font-bold text-metin-1">Masraf Kayıtları</h3>
          <Link href={`/santiyeler/${id}/masraf-ekle`} className="text-xs text-vurgu hover:text-vurgu-koyu font-govde transition-colors">
            + Ekle
          </Link>
        </div>

        {(masraflar || []).length === 0 ? (
          <p className="text-metin-3 text-sm font-govde py-6 text-center">
            Bu şantiye için henüz masraf girilmedi.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-govde">
              <thead>
                <tr className="border-b border-kenar">
                  <th className="text-left text-metin-3 text-xs font-medium pb-3 uppercase tracking-wider">Tarih</th>
                  <th className="text-left text-metin-3 text-xs font-medium pb-3 uppercase tracking-wider">Kategori</th>
                  <th className="text-left text-metin-3 text-xs font-medium pb-3 uppercase tracking-wider">Açıklama</th>
                  <th className="text-right text-metin-3 text-xs font-medium pb-3 uppercase tracking-wider">Tutar</th>
                  <th className="w-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-kenar/50">
                {(masraflar || []).map((m) => (
                  <tr key={m.id} className="hover:bg-yuzey2/50 transition-colors">
                    <td className="py-3 text-metin-3 text-xs">{formatTarihKisa(m.tarih)}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: kategoriRenk[m.kategori] || '#94A3B8' }}
                        />
                        <span className="text-metin-2">
                          {m.alt_kategori || kategoriEtiket[m.kategori]}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-metin-2 max-w-xs truncate">
                      {m.aciklama || '—'}
                    </td>
                    <td className="py-3 text-right text-zarar font-semibold">
                      -{formatTL(m.tutar)}
                    </td>
                    <td className="py-3">
                      <form action={async () => { 'use server'; await masrafSil(m.id, id) }}>
                        <button type="submit" className="text-metin-3 hover:text-zarar transition-colors p-1">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-kenar">
                  <td colSpan={3} className="pt-3 text-metin-3 text-sm">Toplam Masraf</td>
                  <td className="pt-3 text-right font-baslik text-xl font-bold text-zarar">
                    -{formatTL(toplamMasraf)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
