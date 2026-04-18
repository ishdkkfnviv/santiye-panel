'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function GirisPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [sifre, setSifre] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState<string | null>(null)

  async function handleGiris(e: React.FormEvent) {
    e.preventDefault()
    setYukleniyor(true)
    setHata(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: sifre,
    })

    if (error) {
      setHata('E-posta veya şifre hatalı. Lütfen tekrar deneyin.')
      setYukleniyor(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-zemin bg-grid flex items-center justify-center p-4">
      {/* Arka plan efekti */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-vurgu/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-fade-up">
        {/* Logo / Başlık */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-vurgu/10 border border-vurgu/30 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-vurgu" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="font-baslik text-4xl font-bold text-metin-1 tracking-wide">
            ŞANTİYE PANEL
          </h1>
          <p className="text-metin-3 text-sm mt-1 font-govde">
            Maliyet & Kâr Takip Sistemi
          </p>
        </div>

        {/* Form Kartı */}
        <div className="kart glow-vurgu">
          <h2 className="font-baslik text-2xl font-bold text-metin-1 mb-6">
            Giriş Yap
          </h2>

          <form onSubmit={handleGiris} className="space-y-4">
            <div>
              <label className="etiket">E-Posta</label>
              <input
                type="email"
                className="input-base"
                placeholder="ornek@firma.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="etiket">Şifre</label>
              <input
                type="password"
                className="input-base"
                placeholder="••••••••"
                value={sifre}
                onChange={(e) => setSifre(e.target.value)}
                required
              />
            </div>

            {hata && (
              <div className="bg-zarar/10 border border-zarar/30 rounded-lg px-4 py-3 text-zarar text-sm font-govde">
                {hata}
              </div>
            )}

            <button
              type="submit"
              disabled={yukleniyor}
              className="btn-primary w-full mt-2 flex items-center justify-center gap-2"
            >
              {yukleniyor ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Giriş yapılıyor...
                </>
              ) : (
                'Giriş Yap'
              )}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-kenar text-center">
            <p className="text-metin-3 text-sm font-govde">
              Hesabınız yok mu?{' '}
              <a href="/kayit" className="text-vurgu hover:text-vurgu-koyu font-medium transition-colors">
                Kayıt Ol
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
