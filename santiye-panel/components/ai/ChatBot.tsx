'use client'

import { useState, useRef, useEffect } from 'react'
import { formatTL } from '@/lib/utils/formatters'

interface Mesaj {
  rol: 'kullanici' | 'asistan'
  icerik: string
  zaman: Date
}

interface ChatBotProps {
  contextData?: {
    toplamHakedis: number
    toplamMasraf: number
    kategoriDagilimi: Record<string, number>
    santiyeler: Array<{ ad: string; durum: string }>
    sonMasraflar: Array<{ aciklama: string; tutar: number; tarih: string }>
  }
}

export default function ChatBot({ contextData }: ChatBotProps) {
  const [acik, setAcik] = useState(false)
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([
    {
      rol: 'asistan',
      icerik: 'Merhaba! Ben Şantiye Asistanınım. 💬\n\nŞantiye verileriniz hakkında soru sorabilirsiniz:\n• "Bu ay ne kadar masraf yaptım?"\n• "En çok hangi kategoriye harcama yaptım?"\n• "Kar marjım nedir?"',
      zaman: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [mesajlar])

  async function gonder() {
    if (!input.trim() || yukleniyor) return

    const kullaniciMesaji = input.trim()
    setInput('')
    setMesajlar((prev) => [
      ...prev,
      { rol: 'kullanici', icerik: kullaniciMesaji, zaman: new Date() },
    ])
    setYukleniyor(true)

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mesaj: kullaniciMesaji,
          context: contextData,
        }),
      })

      if (!res.ok) throw new Error('API hatası')

      const data = await res.json()
      setMesajlar((prev) => [
        ...prev,
        { rol: 'asistan', icerik: data.yanit, zaman: new Date() },
      ])
    } catch {
      setMesajlar((prev) => [
        ...prev,
        {
          rol: 'asistan',
          icerik: 'Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin. ⚠️',
          zaman: new Date(),
        },
      ])
    } finally {
      setYukleniyor(false)
    }
  }

  if (!acik) {
    return (
      <button
        onClick={() => setAcik(true)}
        className="fixed bottom-4 right-4 z-50 w-14 h-14 bg-vurgu hover:bg-vurgu-koyu rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-105"
      >
        <svg className="w-7 h-7 text-zemin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </button>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 sm:w-96 bg-yuzey border border-kenar rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-vurgu px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-zemin/20 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5 text-zemin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="font-baslik font-bold text-zemin">Şantiye Asistanı</span>
        </div>
        <button
          onClick={() => setAcik(false)}
          className="text-zemin/80 hover:text-zemin transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Mesajlar */}
      <div ref={scrollRef} className="flex-1 max-h-80 overflow-y-auto p-4 space-y-3">
        {mesajlar.map((mesaj, i) => (
          <div
            key={i}
            className={`flex ${mesaj.rol === 'kullanici' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm font-govde whitespace-pre-wrap ${
                mesaj.rol === 'kullanici'
                  ? 'bg-vurgu text-zemin rounded-br-none'
                  : 'bg-yuzey2 text-metin-1 rounded-bl-none border border-kenar'
              }`}
            >
              {mesaj.icerik}
            </div>
          </div>
        ))}
        {yukleniyor && (
          <div className="flex justify-start">
            <div className="bg-yuzey2 border border-kenar rounded-2xl rounded-bl-none px-3 py-2 flex items-center gap-1">
              <span className="w-2 h-2 bg-metin-3 rounded-full animate-bounce" />
              <span className="w-2 h-2 bg-metin-3 rounded-full animate-bounce delay-100" />
              <span className="w-2 h-2 bg-metin-3 rounded-full animate-bounce delay-200" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-kenar bg-yuzey2">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && gonder()}
            placeholder="Soru sorun..."
            className="flex-1 bg-zemin border border-kenar rounded-lg px-3 py-2 text-sm text-metin-1 placeholder:text-metin-3 focus:outline-none focus:border-vurgu"
          />
          <button
            onClick={gonder}
            disabled={yukleniyor || !input.trim()}
            className="w-10 h-10 bg-vurgu hover:bg-vurgu-koyu disabled:opacity-50 rounded-lg flex items-center justify-center transition-colors"
          >
            <svg className="w-5 h-5 text-zemin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
