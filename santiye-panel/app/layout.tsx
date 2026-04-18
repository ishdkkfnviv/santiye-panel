import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Şantiye Panel — Maliyet & Kâr Takibi',
  description:
    'Türkiye\'deki KOBİ inşaat firmaları için şantiye bazlı maliyet ve kâr takip uygulaması',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr" className="dark">
      <body className="bg-zemin text-metin-1 font-govde antialiased">
        {children}
      </body>
    </html>
  )
}
