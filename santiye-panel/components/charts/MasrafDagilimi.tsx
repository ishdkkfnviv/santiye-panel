'use client'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { formatTL } from '@/lib/utils/formatters'

interface GrafikVeri {
  name: string
  value: number
  fill: string
}

interface Props {
  data: GrafikVeri[]
  toplamMasraf: number
}

function OzelTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { fill: string } }> }) {
  if (active && payload && payload.length) {
    const item = payload[0]
    return (
      <div className="bg-yuzey border border-kenar rounded-lg px-3 py-2 shadow-xl">
        <p className="text-xs text-metin-3 font-govde mb-1">{item.name}</p>
        <p className="font-baslik text-lg font-bold" style={{ color: item.payload.fill }}>
          {formatTL(item.value)}
        </p>
      </div>
    )
  }
  return null
}

export default function MasrafDagilimi({ data, toplamMasraf }: Props) {
  if (data.length === 0) {
    return (
      <div className="kart flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-yuzey2 border border-kenar flex items-center justify-center mb-3">
          <svg className="w-8 h-8 text-metin-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
        </div>
        <p className="text-metin-3 text-sm font-govde">Masraf dağılımı grafik için veri yok</p>
      </div>
    )
  }

  return (
    <div className="kart">
      <h3 className="font-baslik text-xl font-bold text-metin-1 mb-1">Masraf Dağılımı</h3>
      <p className="text-xs text-metin-3 font-govde mb-4">Toplam: {formatTL(toplamMasraf)}</p>

      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<OzelTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Lejant */}
      <div className="space-y-2 mt-2">
        {data.map((item) => {
          const yuzde = toplamMasraf > 0 ? ((item.value / toplamMasraf) * 100).toFixed(0) : '0'
          return (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                <span className="text-sm font-govde text-metin-2">{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-metin-3 font-govde">%{yuzde}</span>
                <span className="text-sm font-govde font-medium text-metin-1">{formatTL(item.value)}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
