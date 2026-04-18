interface SantiyeKartiProps {
  id: string
  ad: string
  konum?: string
  durum: string
  toplamHakedis: number
  toplamMasraf: number
  baslangicTarihi?: string
}

export default function SantiyeKarti({}: SantiyeKartiProps) {
  // Bu bileşen şantiye listesinde Link ile sarılı kullanılır
  // Asıl render santiyeler/page.tsx içinde inline yapıldı
  // Gelecekte bağımsız bileşene çıkarılabilir
  return null
}
