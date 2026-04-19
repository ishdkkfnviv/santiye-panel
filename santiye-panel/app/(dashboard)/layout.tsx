import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import ChatBot from '@/components/ai/ChatBot'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-zemin">
      <Sidebar />
      <div className="lg:ml-60">
        <Header />
        <main className="p-4 lg:p-6 pb-20 lg:pb-6">
          {children}
        </main>
      </div>
      <ChatBot />
    </div>
  )
}
