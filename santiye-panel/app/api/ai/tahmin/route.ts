import { NextRequest, NextResponse } from 'next/server'
import { requireAiUser } from '@/lib/ai/utils'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAiUser()
    if (auth.response) return auth.response

    const { toplamHakedis = 0, toplamMasraf = 0, aylikVeriler = [] } = await request.json()

    const sonAyMasraf = aylikVeriler[aylikVeriler.length - 1]?.masraf ?? toplamMasraf
    const oncekiAyMasraf = aylikVeriler[aylikVeriler.length - 2]?.masraf ?? sonAyMasraf
    const artisOrani =
      oncekiAyMasraf > 0 ? (sonAyMasraf - oncekiAyMasraf) / oncekiAyMasraf : 0
    const tahminiAySonuMasraf = sonAyMasraf * (1 + Math.max(0, artisOrani))
    const tahminiNetKar = toplamHakedis - tahminiAySonuMasraf

    return NextResponse.json({
      tahminiAySonuMasraf,
      tahminiNetKar,
      artisOrani,
    })
  } catch (error) {
    console.error('Tahmin API hatası:', error)
    return NextResponse.json({ error: 'Tahmin oluşturulamadı' }, { status: 500 })
  }
}