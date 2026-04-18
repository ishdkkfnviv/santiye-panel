import { santiyeOlustur } from '@/lib/actions/santiye'
import Link from 'next/link'

export default function YeniSantiyePage() {
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/santiyeler" className="text-metin-3 hover:text-metin-1 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="font-baslik text-4xl font-bold text-metin-1 tracking-wide">YENİ ŞANTİYE</h1>
      </div>

      <div className="kart">
        <form action={santiyeOlustur} className="space-y-5">
          <div>
            <label className="etiket">Şantiye Adı *</label>
            <input
              name="ad"
              type="text"
              className="input-base"
              placeholder="örn. Gül Sitesi A Blok"
              required
            />
          </div>

          <div>
            <label className="etiket">Konum / Adres</label>
            <input
              name="konum"
              type="text"
              className="input-base"
              placeholder="örn. Ankara, Çankaya"
            />
          </div>

          <div>
            <label className="etiket">Durum</label>
            <select name="durum" className="input-base" defaultValue="aktif">
              <option value="aktif">Aktif</option>
              <option value="askida">Askıda</option>
              <option value="tamamlandi">Tamamlandı</option>
            </select>
          </div>

          <div>
            <label className="etiket">Başlangıç Tarihi</label>
            <input
              name="baslangic_tarihi"
              type="date"
              className="input-base"
              defaultValue={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Link href="/santiyeler" className="btn-ghost flex-1 text-center">
              İptal
            </Link>
            <button type="submit" className="btn-primary flex-1">
              Şantiye Oluştur
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
