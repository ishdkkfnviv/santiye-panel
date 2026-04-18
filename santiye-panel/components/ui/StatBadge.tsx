interface StatBadgeProps {
  etiket: string
  deger: string
  renk?: 'varsayilan' | 'vurgu' | 'kar' | 'zarar' | 'mavi' | 'mor'
  icon?: React.ReactNode
  animasyon?: boolean
}

const renkMap = {
  varsayilan: 'text-metin-1',
  vurgu: 'text-vurgu',
  kar: 'text-kar',
  zarar: 'text-zarar',
  mavi: 'text-blue-400',
  mor: 'text-purple-400',
}

export default function StatBadge({
  etiket,
  deger,
  renk = 'varsayilan',
  icon,
  animasyon = false,
}: StatBadgeProps) {
  return (
    <div className={`kart hover:border-kenar/80 transition-all duration-200 ${animasyon ? 'animate-fade-up' : ''}`}>
      <div className="flex items-start justify-between">
        <p className="etiket">{etiket}</p>
        {icon && (
          <div className="text-metin-3 opacity-60">
            {icon}
          </div>
        )}
      </div>
      <p className={`font-baslik text-3xl font-bold tracking-tight mt-1 ${renkMap[renk]}`}>
        {deger}
      </p>
    </div>
  )
}
