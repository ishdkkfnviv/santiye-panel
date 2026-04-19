import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import KarKarti from '@/components/ui/KarKarti'
import StatBadge from '@/components/ui/StatBadge'
import MasrafDagilimi from '@/components/charts/MasrafDagilimi'
import TahminKarti from '@/components/ai/TahminKarti'
import ChatBot from '@/components/ai/ChatBot'
import { formatTL, formatTarihKisa, durumEtiket, durumRenk, kategoriEtiket, kategoriRenk } from '@/lib/utils/formatters'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Tüm şantiyeler
  const { data: santiyeler } = await supabase
    .from('santiyeler')
    .select('id, ad, durum')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  const santiyeIdler = (santiyeler || []).map((s) => s.id)

  // Toplam hakediş
  const { data: hakedisData } = await supabase
    .from('hakedisler')
    .select('tutar')
    .in('santiye_id', santiyeIdler.length ? santiyeIdler : ['00000000-0000-0000-0000-000000000000'])

  // Toplam masraf
  const { data: masrafData } = await supabase
    .from('masraflar')
    .select('tutar, kategori, odeme_yontemi')
    .in('santiye_id', santiyeIdler.length ? santiyeIdler : ['00000000-0000-0000-0000-000000000000'])

  // Son masraflar
  const { data: sonMasraflar } = await supabase
    .from('masraflar')
    .select('id, aciklama, tutar, kategori, tarih, santiye_id')
    .in('santiye_id', santiyeIdler.length ? santiyeIdler : ['00000000-0000-0000-0000-000000000000'])
    .order('created_at', { ascending: false })
    .limit(5)

  const toplamHakedis = (hakedisData || []).reduce((t, h) => t + Number(h.tutar), 0)
  const toplamMasraf = (masrafData || []).reduce((t, m) => t + Number(m.tutar), 0)
  const bankaMasraf = (masrafData || []).filter((m) => m.odeme_yontemi === 'banka').reduce((t, m) => t + Number(m.tutar), 0)
  const aktifSantiyeSayisi = (santiyeler || []).filter((s) => s.durum === 'aktif').length

  // Kategori dağılımı
  const kategoriToplam: Record<string, number> = {}
  ;(masrafData || []).forEach((m) => {
    kategoriToplam[m.kategori] = (kategoriToplam[m.kategori] || 0) + Number(m.tutar)
  })

  // Şantiye adlarını eşle
  const santiyeMap: Record<string, string> = {}
  ;(santiyeler || []).forEach((s) => { santiyeMap[s.id] = s.ad })

  return (
    <div className="space-y-6">
      {/* Başlık */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-baslik text-4xl font-bold text-metin-1 tracking-wide">KONTROL PANELİ</h1>
          <p className="text-metin-3 text-sm font-govde mt-0.5">Tüm şantiyelerin genel özeti</p>
        </div>
        <Link href="/santiyeler/yeni" className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">Yeni Şantiye</span>
        </Link>
      </div>

      {/* Ana Metrik Kartları */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBadge
          etiket="Toplam Hakediş"
          deger={formatTL(toplamHakedis)}
          renk="vurgu"
          animasyon
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          }
        />
        <StatBadge
          etiket="Toplam Masraf"
          deger={formatTL(toplamMasraf)}
          renk="zarar"
          animasyon
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
            </svg>
          }
        />
        <StatBadge
          etiket="Aktif Şantiye"
          deger={`${aktifSantiyeSayisi} Adet`}
          renk="kar"
          animasyon
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1" />
            </svg>
          }
        />
        <StatBadge
          etiket="Toplam Şantiye"
          deger={`${(santiyeler || []).length} Adet`}
          animasyon
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          }
        />
      </div>

      {/* Net Kâr Büyük Kart */}
      <KarKarti
        toplamHakedis={toplamHakedis}
        toplamMasraf={toplamMasraf}
        bankaMasraf={bankaMasraf}
        buyuk
      />

      {/* Alt Bölüm: Pasta Grafik + Son Masraflar + AI Tahmin */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pasta Grafik — Kategori Dağılımı */}
        <MasrafDagilimi
          data={Object.entries(kategoriToplam).map(([kat, val]) => ({
            name: kategoriEtiket[kat] || kat,
            value: val,
            fill: kategoriRenk[kat] || '#94A3B8',
          }))}
          toplamMasraf={toplamMasraf}
        />

        {/* Son Masraflar */}
        <div className="kart">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-baslik text-xl font-bold text-metin-1">Son Masraflar</h3>
            <Link href="/santiyeler" className="text-xs text-vurgu hover:text-vurgu-koyu font-govde transition-colors">
              Tümünü Gör →
            </Link>
          </div>
          {(sonMasraflar || []).length === 0 ? (
            <p className="text-metin-3 text-sm font-govde py-4 text-center">
              Henüz masraf girişi yapılmadı.
            </p>
          ) : (
            <div className="space-y-2">
              {(sonMasraflar || []).map((masraf) => (
                <div
                  key={masraf.id}
                  className="flex items-center justify-between py-2.5 border-b border-kenar/50 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: kategoriRenk[masraf.kategori] || '#94A3B8' }}
                    />
                    <div>
                      <p className="text-sm font-govde text-metin-1 font-medium">
                        {masraf.aciklama || kategoriEtiket[masraf.kategori]}
                      </p>
                      <p className="text-xs text-metin-3 font-govde">
                        {santiyeMap[masraf.santiye_id] || '—'} · {formatTarihKisa(masraf.tarih)}
                      </p>
                    </div>
                  </div>
                  <span className="text-zarar text-sm font-govde font-semibold flex-shrink-0">
                    -{formatTL(masraf.tutar)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Tahmin Kartı */}
        <TahminKarti
          toplamHakedis={toplamHakedis}
          toplamMasraf={toplamMasraf}
          aylikVeriler={[]}
        />
      </div>

      {/* Şantiye Listesi Özet */}
      {(santiyeler || []).length > 0 && (
        <div className="kart">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-baslik text-xl font-bold text-metin-1">Şantiyeler</h3>
            <Link href="/santiyeler" className="text-xs text-vurgu hover:text-vurgu-koyu font-govde transition-colors">
              Tümünü Yönet →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(santiyeler || []).slice(0, 6).map((s) => (
              <Link
                key={s.id}
                href={`/santiyeler/${s.id}`}
                className="bg-yuzey2 border border-kenar rounded-lg px-4 py-3 hover:border-vurgu/30 hover:bg-vurgu/5 transition-all duration-200 flex items-center justify-between"
              >
                <span className="text-sm font-govde font-medium text-metin-1 truncate">{s.ad}</span>
                <span className={`text-xs font-govde px-2 py-0.5 rounded-full border flex-shrink-0 ml-2 ${durumRenk[s.durum] || durumRenk['askida']}`}>
                  {durumEtiket[s.durum] || s.durum}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Boş durum — hiç şantiye yoksa */}
      {(santiyeler || []).length === 0 && (
        <div className="kart flex flex-col items-center justify-center py-16 text-center border-dashed">
          <div className="w-16 h-16 bg-vurgu/10 border border-vurgu/20 rounded-2xl flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-vurgu opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
            </svg>
          </div>
          <h3 className="font-baslik text-2xl font-bold text-metin-1 mb-2">Henüz Şantiye Yok</h3>
          <p className="text-metin-3 text-sm font-govde mb-6 max-w-xs">
            İlk şantiyenizi oluşturun ve masraf takibine hemen başlayın.
          </p>
          <Link href="/santiyeler/yeni" className="btn-primary">
            İlk Şantiyeyi Oluştur
          </Link>
        </div>
      )}
      <ChatBot
        contextData={{
          toplamHakedis,
          toplamMasraf,
          kategoriDagilimi: kategoriToplam,
          santiyeler: (santiyeler || []).map((s) => ({ ad: s.ad, durum: s.durum })),
          sonMasraflar: (sonMasraflar || []).map((m) => ({
            aciklama: m.aciklama || kategoriEtiket[m.kategori] || 'Masraf',
            tutar: Number(m.tutar),
            tarih: m.tarih,
          })),
        }}
      />
    </div>
  )
}
