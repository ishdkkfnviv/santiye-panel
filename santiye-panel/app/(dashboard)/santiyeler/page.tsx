import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatTL, formatTarihKisa, durumEtiket, durumRenk } from '@/lib/utils/formatters'

export default async function SantiyelerPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: santiyeler } = await supabase
    .from('santiyeler')
    .select('id, ad, konum, durum, baslangic_tarihi, created_at')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  // Her şantiye için özet rakamları çek
  const santiyeIdler = (santiyeler || []).map((s) => s.id)

  const { data: hakedisler } = await supabase
    .from('hakedisler')
    .select('santiye_id, tutar')
    .in('santiye_id', santiyeIdler.length ? santiyeIdler : ['00000000-0000-0000-0000-000000000000'])

  const { data: masraflar } = await supabase
    .from('masraflar')
    .select('santiye_id, tutar')
    .in('santiye_id', santiyeIdler.length ? santiyeIdler : ['00000000-0000-0000-0000-000000000000'])

  // Şantiye bazlı toplam hesapla
  function toplamHesapla(liste: { santiye_id: string; tutar: number }[], id: string) {
    return (liste || []).filter((x) => x.santiye_id === id).reduce((t, x) => t + Number(x.tutar), 0)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-baslik text-4xl font-bold text-metin-1 tracking-wide">ŞANTİYELER</h1>
          <p className="text-metin-3 text-sm font-govde mt-0.5">
            {(santiyeler || []).length} şantiye kayıtlı
          </p>
        </div>
        <Link href="/santiyeler/yeni" className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">Yeni Şantiye</span>
        </Link>
      </div>

      {(santiyeler || []).length === 0 ? (
        <div className="kart flex flex-col items-center justify-center py-20 text-center border-dashed">
          <div className="w-20 h-20 bg-vurgu/10 border border-vurgu/20 rounded-2xl flex items-center justify-center mb-5">
            <svg className="w-10 h-10 text-vurgu opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
            </svg>
          </div>
          <h3 className="font-baslik text-3xl font-bold text-metin-1 mb-2">Şantiye Bulunamadı</h3>
          <p className="text-metin-3 text-sm font-govde mb-6 max-w-xs">
            Masraf takibine başlamak için ilk şantiyenizi ekleyin.
          </p>
          <Link href="/santiyeler/yeni" className="btn-primary">
            İlk Şantiyeyi Oluştur
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(santiyeler || []).map((s, i) => {
            const hak = toplamHesapla(hakedisler || [], s.id)
            const mas = toplamHesapla(masraflar || [], s.id)
            const netKar = hak - mas
            const karlimi = netKar >= 0

            return (
              <Link
                key={s.id}
                href={`/santiyeler/${s.id}`}
                className="kart hover:border-vurgu/30 hover:scale-[1.01] transition-all duration-200 block group"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-baslik text-xl font-bold text-metin-1 group-hover:text-vurgu transition-colors truncate">
                      {s.ad}
                    </h3>
                    {s.konum && (
                      <p className="text-xs text-metin-3 font-govde mt-0.5 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {s.konum}
                      </p>
                    )}
                  </div>
                  <span className={`text-xs font-govde px-2.5 py-1 rounded-full border ml-2 flex-shrink-0 ${durumRenk[s.durum] || durumRenk['askida']}`}>
                    {durumEtiket[s.durum] || s.durum}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-yuzey2 rounded-lg p-3">
                    <p className="text-xs text-metin-3 font-govde mb-1">Hakediş</p>
                    <p className="font-baslik text-lg font-bold text-vurgu">{formatTL(hak)}</p>
                  </div>
                  <div className="bg-yuzey2 rounded-lg p-3">
                    <p className="text-xs text-metin-3 font-govde mb-1">Masraf</p>
                    <p className="font-baslik text-lg font-bold text-metin-2">{formatTL(mas)}</p>
                  </div>
                </div>

                <div className={`flex items-center justify-between pt-3 border-t border-kenar`}>
                  <span className="text-xs text-metin-3 font-govde">Net Kâr</span>
                  <span className={`font-baslik text-xl font-bold ${karlimi ? 'text-kar' : 'text-zarar'}`}>
                    {karlimi ? '+' : ''}{formatTL(netKar)}
                  </span>
                </div>

                {s.baslangic_tarihi && (
                  <p className="text-xs text-metin-3 font-govde mt-2">
                    Başlangıç: {formatTarihKisa(s.baslangic_tarihi)}
                  </p>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
