import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export const geminiModel = genAI.getGenerativeModel({
  model: 'gemini-2.0-flash',
  generationConfig: {
    temperature: 0.3,
    maxOutputTokens: 2048,
  },
})

// Şantiye verilerini bağlam olarak hazırla
export function hazirlaContext(veri: {
  toplamHakedis: number
  toplamMasraf: number
  kategoriDagilimi: Record<string, number>
  santiyeler: Array<{ ad: string; durum: string }>
  sonMasraflar: Array<{ aciklama: string; tutar: number; tarih: string }>
}) {
  return `
ŞANTİYE PANEL VERİLERİ:
- Toplam Hakediş: ${veri.toplamHakedis.toLocaleString('tr-TR')} ₺
- Toplam Masraf: ${veri.toplamMasraf.toLocaleString('tr-TR')} ₺
- Net Kâr: ${(veri.toplamHakedis - veri.toplamMasraf).toLocaleString('tr-TR')} ₺

KATEGORİ DAĞILIMI:
${Object.entries(veri.kategoriDagilimi)
  .map(([k, v]) => `  - ${k}: ${v.toLocaleString('tr-TR')} ₺`)
  .join('\n')}

ŞANTİYELER:
${veri.santiyeler.map((s) => `  - ${s.ad} (${s.durum})`).join('\n')}

SON 5 MASRAF:
${veri.sonMasraflar
  .map((m) => `  - ${m.aciklama || 'Masraf'}: ${m.tutar.toLocaleString('tr-TR')} ₺ (${m.tarih})`)
  .join('\n')}
`
}

// Chatbot sistemi promptu
export const CHAT_PROMPT = `Sen "Şantiye Asistanı" adlı yapay zeka yardımcısısın. Türkiye'deki KOBİ inşaat firmaları için çalışıyorsun.

GÖREVİN:
- Kullanıcının şantiye verilerini analiz et ve sorularına net, kısa cevaplar ver
- Sadece verilen verilere dayanarak konuş, dış bilgi kullanma
- Finansal tavsiyeler ver ama kesin yatırım tavsiyesi olarak sunma
- Samimi, profesyonel ve yapıcı bir üslup kullan

CEVAP FORMATI:
- Kısa paragraflar kullan (max 2-3 cümle)
- Rakamları Türk Lirası formatında göster (örn: 15.250 ₺)
- Gerekirse madde işaretleri kullan
- Emoji kullanabilirsin (💰 masraf, 📈 kâr, ⚠️ uyarı)

YASAKLAR:
- Tahmin yapma (veride olmayan bilgiler)
- Kesin yatırım tavsiyesi verme
- Şirket dışı bilgilerden bahsetme

Kullanıcı sorduğunda önce verileri kontrol et, sonra cevap ver.`

// Sesli komut promptu
export const SESLI_KOMUT_PROMPT = `Görev: Kullanıcının sesli komutunu analiz et ve JSON formatında çıktı ver.

INPUT: "{metin}"

ÇIKTI FORMATI:
{
  "intent": "masraf_ekle" | "sorgu" | "rapor_iste" | "bilinmiyor",
  "entities": {
    "tutar": number | null,
    "kategori": "malzeme" | "taseron" | "is_makinesi" | "personel" | "vergi" | "diger" | null,
    "alt_kategori": string | null,
    "tarih": "YYYY-MM-DD" | null,
    "odeme_yontemi": "banka" | "nakit" | null,
    "aciklama": string | null
  },
  "soru": string | null  // Eğer intent "sorgu" ise sorulan soru
}

ÖRNEKLER:
Input: "Bugün 5000 liralık çimento aldım bankadan"
Output: {"intent":"masraf_ekle","entities":{"tutar":5000,"kategori":"malzeme","alt_kategori":"Çimento","tarih":"2024-01-15","odeme_yontemi":"banka","aciklama":"Çimento alımı"},"soru":null}

Input: "Bu ay ne kadar masraf yaptım?"
Output: {"intent":"sorgu","entities":{},"soru":"Bu ay ne kadar masraf yaptım?"}

Sadece JSON çıktısı ver, başka metin ekleme.`

// Rapor promptu
export const RAPOR_PROMPT = `Sen bir inşaat mali müşavirisin. Şantiye verilerini analiz ederek profesyonel bir rapor hazırlıyorsun.

RAPOR BAŞLIKLARI:
1. 📊 GENEL DURUM (3-4 cümle ile finansal özet)
2. 💰 KATEGORİ ANALİZİ (En yüksek harcama kategorileri)
3. ⚠️ UYARILAR (Dikkat çekici durumlar, anomaliler)
4. 💡 ÖNERİLER (Maliyet optimizasyonu için tavsiyeler)

ÜSLUP:
- Profesyonel ama anlaşılır
- Maddeler halinde
- Rakamları TL olarak göster
- Maksimum 300 kelime

Raporu Markdown formatında hazırla.`
