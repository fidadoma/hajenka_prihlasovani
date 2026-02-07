import Link from 'next/link'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session || session.user.role !== 'ADMIN') {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-forest-700 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex gap-6">
            <Link href="/admin" className="font-bold text-lg">
              Admin Panel
            </Link>
            <Link href="/admin/users" className="hover:text-forest-200">
              Uživatelé
            </Link>
            <Link href="/admin/children" className="hover:text-forest-200">
              Děti
            </Link>
            <Link href="/admin/settings" className="hover:text-forest-200">
              Nastavení
            </Link>
            <Link href="/admin/export" className="hover:text-forest-200">
              Export
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span>{session.user.name}</span>
            <Link href="/api/auth/signout" className="bg-forest-600 px-4 py-2 rounded hover:bg-forest-500">
              Odhlásit
            </Link>
          </div>
        </div>
      </nav>
      <main className="container mx-auto p-6">
        {children}
      </main>
    </div>
  )
}