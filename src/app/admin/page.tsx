import { prisma } from '@/lib/prisma'

export default async function AdminDashboard() {
  const stats = await Promise.all([
    prisma.user.count(),
    prisma.child.count(),
    prisma.user.count({ where: { role: 'TEACHER' } }),
    prisma.user.count({ where: { role: 'PARENT' } }),
  ])

  const [totalUsers, totalChildren, totalTeachers, totalParents] = stats

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-forest-800">Administrace</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Celkem uživatelů</h3>
          <p className="text-3xl font-bold text-forest-700">{totalUsers}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Počet dětí</h3>
          <p className="text-3xl font-bold text-forest-700">{totalChildren}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Průvodkyně</h3>
          <p className="text-3xl font-bold text-forest-700">{totalTeachers}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Rodiče</h3>
          <p className="text-3xl font-bold text-forest-700">{totalParents}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Rychlé akce</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <a href="/admin/users/new" className="block p-4 bg-forest-50 rounded hover:bg-forest-100 transition">
            <h3 className="font-semibold text-forest-700">Přidat uživatele</h3>
            <p className="text-sm text-gray-600">Vytvořit nového rodiče nebo průvodkyni</p>
          </a>

          <a href="/admin/children/new" className="block p-4 bg-forest-50 rounded hover:bg-forest-100 transition">
            <h3 className="font-semibold text-forest-700">Přidat dítě</h3>
            <p className="text-sm text-gray-600">Registrovat nové dítě do školky</p>
          </a>

          <a href="/admin/export" className="block p-4 bg-forest-50 rounded hover:bg-forest-100 transition">
            <h3 className="font-semibold text-forest-700">Export vratky</h3>
            <p className="text-sm text-gray-600">Generovat CSV pro vratky stravného</p>
          </a>
        </div>
      </div>
    </div>
  )
}