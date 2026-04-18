import { hakedisEkle } from '@/lib/actions/hakedis'
import Link from 'next/link'

interface Props {
  params: Promise<{ id: string }>
}

export default async function HakedisEklePage({ params }: Props) {
  const { id } = await params

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/santiyeler/${id}`} className="text-metin-3 hover:text-metin-1 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="font-baslik text-4xl font-bold text-metin-1 tracking-wide">HAKEDİŞ EKLE</h1>
      </div>

      <div className="kart">
        <div className="flex items-center gap-3 mb-6 p-4 bg-vurgu/10 border border-vurgu/20 rounded-xl">
          <svg className="w-8 h-8 text-vurgu flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
          </svg>
          <p className="text-sm text-metin-2 font-govde">
            Hakediş; işverenden veya sözleşmeden alınan toplam ödemedir. Net kâr bu değerden masraflar düşülerek hesaplanır.
          </p>
        </div>

        <form action={hakedisEkle} className="space-y-4">
          <input type="hidden" name="santiye_id" value={id} />

          <div>
            <label className="etiket">Hakediş Tutarı (₺) *</label>
            <input
              name="tutar"
              type="number"
              min="0"
              step="1"
              className="input-base text-xl font-baslik"
              placeholder="0"
              required
            />
          </div>

          <div>
            <label className="etiket">Tarih *</label>
            <input
              name="tarih"
              type="date"
              className="input-base"
              defaultValue={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <div>
            <label className="etiket">Açıklama</label>
            <input
              name="aciklama"
              type="text"
              className="input-base"
              placeholder="örn. 1. Hakediş, Mayıs Ödemesi"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Link href={`/santiyeler/${id}`} className="btn-ghost flex-1 text-center">
              İptal
            </Link>
            <button type="submit" className="btn-primary flex-1">
              Hakediş Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
