'use client'

import { useState, useRef } from 'react'

interface SesliKomutProps {
  onSonuc: (sonuc: {
    tutar?: number
    kategori?: string
    alt_kategori?: string
    tarih?: string
    odeme_yontemi?: string
    aciklama?: string
  }) => void
  onSoru?: (soru: string) => void
}

export default function SesliKomut({ onSonuc, onSoru }: SesliKomutProps) {
  const [dinleniyor, setDinleniyor] = useState(false)
  const [metin, setMetin] = useState('')
  const [aiAnaliz, setAiAnaliz] = useState<any>(null)
  const recognitionRef = useRef<any>(null)

  function baslatDinleme() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Tarayıcınız sesli komutu desteklemiyor. Chrome kullanın.')
      return
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.lang = 'tr-TR'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onstart = () => {
      setDinleniyor(true)
      setMetin('')
      setAiAnaliz(null)
    }

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setMetin(transcript)
      analizEt(transcript)
    }

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
      setDinleniyor(false)
    }

    recognition.onend = () => {
      setDinleniyor(false)
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  async function analizEt(metin: string) {
    try {
      const res = await fetch('/api/ai/sesli-komut', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metin }),
      })

      if (!res.ok) throw new Error('Analiz hatası')

      const data = await res.json()
      setAiAnaliz(data)

      if (data.intent === 'masraf_ekle' && data.entities) {
        onSonuc(data.entities)
      } else if (data.intent === 'sorgu' && data.soru && onSoru) {
        onSoru(data.soru)
      }
    } catch (err) {
      console.error('Sesli komut analiz hatası:', err)
    }
  }

  return (
    <div className="space-y-3">
      {/* Mikrofon Butonu */}
      <button
        type="button"
        onClick={baslatDinleme}
        disabled={dinleniyor}
        className={`w-full py-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-center gap-3 ${
          dinleniyor
            ? 'border-zarar bg-zarar/10 text-zarar animate-pulse'
            : 'border-vurgu/50 bg-vurgu/5 text-vurgu hover:bg-vurgu/10'
        }`}
      >
        {dinleniyor ? (
          <>
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <rect x="6" y="4" width="4" height="10" rx="2" fill="currentColor" />
              <rect x="14" y="4" width="4" height="10" rx="2" fill="currentColor" />
            </svg>
            <span className="font-govde font-medium">Dinleniyor... Konuşun</span>
          </>
        ) : (
          <>
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
            <span className="font-govde font-medium">Sesli Komut</span>
          </>
        )}
      </button>

      {/* Örnek Komutlar */}
      {!dinleniyor && !metin && (
        <div className="text-xs text-metin-3 font-govde space-y-1">
          <p>Örnekler:</p>
          <ul className="list-disc list-inside space-y-0.5">
            <li>"Bugün 5000 liralık çimento aldım bankadan"</li>
            <li>"Nakit 2000 lira işçi yevmiyesi ödedim"</li>
            <li>"Bu ay ne kadar kâr ettim?"</li>
          </ul>
        </div>
      )}

      {/* Tanınan Metin */}
      {metin && (
        <div className="bg-yuzey2 border border-kenar rounded-lg p-3">
          <p className="text-xs text-metin-3 font-govde mb-1">Tanındı:</p>
          <p className="text-sm text-metin-1 font-govde">"{metin}"</p>
        </div>
      )}

      {/* AI Analiz Sonucu */}
      {aiAnaliz && aiAnaliz.intent === 'masraf_ekle' && (
        <div className="bg-kar/5 border border-kar/20 rounded-lg p-3">
          <p className="text-xs text-kar font-govde font-medium mb-2 flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Form otomatik dolduruldu
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs font-govde">
            {aiAnaliz.entities.tutar && (
              <div><span className="text-metin-3">Tutar:</span> <span className="text-metin-1">{aiAnaliz.entities.tutar} ₺</span></div>
            )}
            {aiAnaliz.entities.kategori && (
              <div><span className="text-metin-3">Kategori:</span> <span className="text-metin-1">{aiAnaliz.entities.kategori}</span></div>
            )}
            {aiAnaliz.entities.odeme_yontemi && (
              <div><span className="text-metin-3">Ödeme:</span> <span className="text-metin-1">{aiAnaliz.entities.odeme_yontemi}</span></div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
