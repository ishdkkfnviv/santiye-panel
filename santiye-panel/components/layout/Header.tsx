import { createClient } from '@/lib/supabase/server'

export default async function Header({ baslik }: { baslik?: string }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const ad = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Kullanıcı'

  const simdikiSaat = new Date().toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  })
  const simdikiTarih = new Date().toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <header className="h-16 bg-yuzey/80 backdrop-blur-sm border-b border-kenar flex items-center justify-between px-5 sticky top-0 z-30">
      <div>
        {baslik ? (
          <h1 className="font-baslik text-2xl font-bold text-metin-1 tracking-wide">
            {baslik}
          </h1>
        ) : (
          <div>
            <p className="text-xs text-metin-3 font-govde capitalize">{simdikiTarih}</p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 bg-yuzey2 border border-kenar rounded-lg px-3 py-1.5">
          <span className="w-2 h-2 bg-kar rounded-full animate-pulse-slow" />
          <span className="text-xs text-metin-2 font-govde">{simdikiSaat}</span>
        </div>

        <div className="flex items-center gap-2 bg-yuzey2 border border-kenar rounded-lg px-3 py-1.5">
          <div className="w-6 h-6 bg-vurgu/20 border border-vurgu/30 rounded-full flex items-center justify-center">
            <span className="text-vurgu text-xs font-baslik font-bold">
              {ad.charAt(0).toUpperCase()}
            </span>
          </div>
          <span className="text-sm text-metin-2 font-govde hidden sm:block max-w-24 truncate">
            {ad}
          </span>
        </div>
      </div>
    </header>
  )
}
