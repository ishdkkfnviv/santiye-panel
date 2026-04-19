import { NextRequest, NextResponse } from 'next/server'
import { geminiModel, SESLI_KOMUT_PROMPT } from '@/lib/ai/prompts'
import { extractJsonPayload, requireAiUser } from '@/lib/ai/utils'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAiUser()
    if (auth.response) return auth.response

    const { metin } = await request.json()

    if (!metin) {
      return NextResponse.json({ error: 'Metin gerekli' }, { status: 400 })
    }

    const prompt = `${SESLI_KOMUT_PROMPT}\n\nKULLANICI_METNI:\n${JSON.stringify(metin)}`
    const result = await geminiModel.generateContent(prompt)
    const yanit = result.response.text()

    try {
      const parsed = JSON.parse(extractJsonPayload(yanit))
      return NextResponse.json(parsed)
    } catch {
      return NextResponse.json({
        intent: 'bilinmiyor',
        entities: {},
        soru: metin,
      })
    }
  } catch (error) {
    console.error('Sesli komut API hatası:', error)
    return NextResponse.json(
      { error: 'Analiz başarısız' },
      { status: 500 }
    )
  }
}
