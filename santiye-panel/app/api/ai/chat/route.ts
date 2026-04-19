import { NextRequest, NextResponse } from 'next/server'
import { geminiModel, hazirlaContext, CHAT_PROMPT } from '@/lib/ai/prompts'
import { requireAiUser } from '@/lib/ai/utils'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAiUser()
    if (auth.response) return auth.response

    const { mesaj, context } = await request.json()

    if (!mesaj) {
      return NextResponse.json({ error: 'Mesaj gerekli' }, { status: 400 })
    }

    const contextText = context ? hazirlaContext(context) : 'Veri bulunamadı.'

    const chat = geminiModel.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: CHAT_PROMPT }],
        },
        {
          role: 'model',
          parts: [{ text: 'Anlaşıldı. Şantiye Asistanı olarak hazırım.' }],
        },
        {
          role: 'user',
          parts: [{ text: `BAĞLAM:\n${contextText}` }],
        },
        {
          role: 'model',
          parts: [{ text: 'Bağlam alındı. Verilere göre cevap vereceğim.' }],
        },
      ],
    })

    const result = await chat.sendMessage(mesaj)
    const yanit = result.response.text()

    return NextResponse.json({ yanit })
  } catch (error) {
    console.error('Chat API hatası:', error)
    return NextResponse.json(
      { error: 'AI yanıtı alınamadı' },
      { status: 500 }
    )
  }
}
