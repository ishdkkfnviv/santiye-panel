import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-zemin">
      <Sidebar />
      {/* İçerik alanı — masaüstünde sidebar genişliği kadar sol boşluk */}
      <div className="lg:ml-60">
        <Header />
        <main className="p-4 lg:p-6 pb-20 lg:pb-6">
          {children}
        </main>
      </div>
    </div>
  )
}
