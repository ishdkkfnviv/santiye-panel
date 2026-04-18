// Para birimi formatı — Türk Lirası
export function formatTL(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Kısa para formatı (1.250.000 → 1,25M ₺)
export function formatTLKisa(amount: number): string {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(2).replace('.', ',')} M₺`
  }
  if (amount >= 1_000) {
    return `${(amount / 1_000).toFixed(1).replace('.', ',')} B₺`
  }
  return formatTL(amount)
}

// Yüzde formatı
export function formatYuzde(value: number, decimals = 1): string {
  return `%${value.toFixed(decimals).replace('.', ',')}`
}

// Tarih formatı — Türkçe
export function formatTarih(dateStr: string | Date): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

// Kısa tarih
export function formatTarihKisa(dateStr: string | Date): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

// Kâr marjı hesabı
export function karMarji(netKar: number, toplamHakedis: number): number {
  if (toplamHakedis === 0) return 0
  return (netKar / toplamHakedis) * 100
}

// Vergi oranı sabiti
export const VERGI_ORANI = 0.20

// Kategori etiketleri
export const kategoriEtiket: Record<string, string> = {
  malzeme: 'Malzeme',
  taseron: 'Taşeron',
  is_makinesi: 'İş Makinesi',
  personel: 'Personel',
  vergi: 'Vergi',
  diger: 'Diğer',
}

export const kategoriRenk: Record<string, string> = {
  malzeme: '#F5A623',
  taseron: '#3B82F6',
  is_makinesi: '#22C55E',
  personel: '#8B5CF6',
  vergi: '#EF4444',
  diger: '#64748B',
}

// Ödeme yöntemi
export const odemeYontemiEtiket: Record<string, string> = {
  banka: 'Banka (Faturalı)',
  nakit: 'Nakit (Elden)',
}

export const odemeYontemiRenk: Record<string, string> = {
  banka: 'text-blue-400 bg-blue-500/10 border-blue-500/40',
  nakit: 'text-vurgu bg-vurgu/10 border-vurgu/40',
}

export const durumEtiket: Record<string, string> = {
  aktif: 'Aktif',
  tamamlandi: 'Tamamlandı',
  askida: 'Askıda',
}

export const durumRenk: Record<string, string> = {
  aktif: 'text-kar bg-kar/10 border-kar/30',
  tamamlandi: 'text-metin-2 bg-yuzey2 border-kenar',
  askida: 'text-vurgu bg-vurgu/10 border-vurgu/30',
}
