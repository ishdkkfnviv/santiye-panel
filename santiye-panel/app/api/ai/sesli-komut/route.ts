import { NextRequest, NextResponse } from 'next/server'
import { geminiModel, SESLI_KOMUT_PROMPT } from '@/lib/ai/prompts'

export async function POST(request: NextRequest) {
  try {
    const { metin } = await request.json()

    if (!metin) {
      return NextResponse.json({ error: 'Metin gerekli' }, { status: 400 })
    }

    const prompt = SESLI_KOMUT_PROMPT.replace('{metin}', metin)
    const result = await geminiModel.generateContent(prompt)
    const yanit = result.response.text()

    // JSON parse et
    try {
      const parsed = JSON.parse(yanit.trim())
      return NextResponse.json(parsed)
    } catch {
      // JSON değilse manuel parse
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
