import { NextRequest, NextResponse } from 'next/server'

const GEMINI_API_KEY = process.env.GEMINI_API_KEY
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'

const SISTEM_PROMPTU = `Sen bir Türk inşaat faturası analiz asistanısın. Sana gönderilen fatura/fiş fotoğrafından şu bilgileri JSON olarak çıkar:

{
  "tutar": (KDV dahil toplam tutar, sadece sayı, kuruş nokta ile: 1234.56),
  "kdv": (KDV tutarı, sadece sayı),
  "tarih": (YYYY-MM-DD formatında),
  "firma": (Faturayı kesen firma adı),
  "malzeme": (Alınan malzeme/hizmetin kısa açıklaması),
  "kategori_tahmini": (şu seçeneklerden biri: "malzeme", "taseron", "is_makinesi", "personel", "vergi", "diger")
}

Kurallar:
- Sadece JSON döndür, başka metin ekleme
- Okunamayan alanları null yap
- Tutarı Türk Lirası olarak varsay
- Tarihi bulamazsan bugünün tarihini kullan
- Kategori tahmini için: demir/beton/çimento gibi malzemeler "malzeme", taşeron faturaları "taseron", vinç/kepçe kiraları "is_makinesi", maaş/yevmiye "personel", KDV/vergi "vergi", diğerleri "diger" olarak işaretle`

export async function POST(request: NextRequest) {
  if (!GEMINI_API_KEY) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY tanımlanmamış. .env.local dosyasına ekleyin.' },
      { status: 500 }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get('image') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Fotoğraf bulunamadı' }, { status: 400 })
    }

    // Dosyayı base64'e çevir
    const bytes = await file.arrayBuffer()
    const base64 = Buffer.from(bytes).toString('base64')
    const mimeType = file.type || 'image/jpeg'

    // Gemini API'ye gönder
    const geminiRes = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: SISTEM_PROMPTU },
              {
                inlineData: {
                  mimeType,
                  data: base64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 1024,
        },
      }),
    })

    if (!geminiRes.ok) {
      const errText = await geminiRes.text()
      console.error('Gemini API hatası:', errText)
      return NextResponse.json(
        { error: 'AI analizi başarısız oldu. API yanıtı geçersiz.' },
        { status: 502 }
      )
    }

    const geminiData = await geminiRes.json()
    const textContent =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || ''

    // JSON'u ayıkla (bazen markdown code block içinde döner)
    let jsonStr = textContent
    const jsonMatch = textContent.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (jsonMatch) {
      jsonStr = jsonMatch[1]
    }

    const sonuc = JSON.parse(jsonStr.trim())

    return NextResponse.json({
      tutar: sonuc.tutar ?? null,
      kdv: sonuc.kdv ?? null,
      tarih: sonuc.tarih ?? new Date().toISOString().split('T')[0],
      firma: sonuc.firma ?? null,
      malzeme: sonuc.malzeme ?? null,
      kategori_tahmini: sonuc.kategori_tahmini ?? 'diger',
    })
  } catch (err) {
    console.error('Fatura analiz hatası:', err)
    return NextResponse.json(
      { error: 'Fatura analizi sırasında bir hata oluştu.' },
      { status: 500 }
    )
  }
}
