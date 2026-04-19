import { NextRequest, NextResponse } from 'next/server'
import { geminiModel, RAPOR_PROMPT } from '@/lib/ai/prompts'
import { requireAiUser } from '@/lib/ai/utils'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAiUser()
    if (auth.response) return auth.response

    const { veriler } = await request.json()

    const context = `
RAPOR VERİLERİ:
- Dönem: ${veriler.donem}
- Toplam Hakediş: ${veriler.toplamHakedis?.toLocaleString('tr-TR')} ₺
- Toplam Masraf: ${veriler.toplamMasraf?.toLocaleString('tr-TR')} ₺
- Net Kâr: ${(veriler.toplamHakedis - veriler.toplamMasraf)?.toLocaleString('tr-TR')} ₺

KATEGORİ DAĞILIMI:
${Object.entries(veriler.kategoriDagilimi || {})
  .map(([k, v]: [string, any]) => `  - ${k}: ${v?.toLocaleString('tr-TR')} ₺`)
  .join('\n')}

AYLIK KARŞILAŞTIRMA:
${(veriler.aylikKarsilastirma || [])
  .map((a: any) => `  - ${a.ay}: Masraf ${a.masraf?.toLocaleString('tr-TR')} ₺, Hakediş ${a.hakedis?.toLocaleString('tr-TR')} ₺`)
  .join('\n')}
`

    const prompt = `${RAPOR_PROMPT}\n\n${context}`
    const result = await geminiModel.generateContent(prompt)
    const rapor = result.response.text()

    return NextResponse.json({ rapor })
  } catch (error) {
    console.error('Rapor API hatası:', error)
    return NextResponse.json(
      { error: 'Rapor oluşturulamadı' },
      { status: 500 }
    )
  }
}
