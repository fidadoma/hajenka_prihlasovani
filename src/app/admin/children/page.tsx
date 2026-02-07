import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export default async function ChildrenPage() {
  const children = await prisma.child.findMany({
    include: {
      parents: true,
      schedule: true
    },
    orderBy: {
      firstName: 'asc'
    }
  })

  const dayNames = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So']

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-forest-800">Děti</h1>
        <Link
          href="/admin/children/new"
          className="bg-forest-600 text-white px-4 py-2 rounded hover:bg-forest-700 transition"
        >
          Přidat dítě
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Jméno dítěte
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rodiče
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rozvrh
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Akce
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {children.map((child) => (
              <tr key={child.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{child.firstName} {child.lastName}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">
                    {child.parents.map(parent => parent.name).join(', ')}
                  </div>
                  <div className="text-sm text-gray-500">
                    {child.parents.map(parent => parent.email).join(', ')}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(day => {
                      const hasDay = child.schedule.some(s => s.dayOfWeek === day)
                      return (
                        <span
                          key={day}
                          className={`px-2 py-1 text-xs rounded ${
                            hasDay
                              ? 'bg-forest-100 text-forest-800 font-semibold'
                              : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          {dayNames[day]}
                        </span>
                      )
                    })}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Link
                    href={`/admin/children/${child.id}/edit`}
                    className="text-forest-600 hover:text-forest-900 mr-4"
                  >
                    Upravit
                  </Link>
                  <Link
                    href={`/admin/children/${child.id}/delete`}
                    className="text-red-600 hover:text-red-900"
                  >
                    Smazat
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {children.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Žádné děti nenalezeny
          </div>
        )}
      </div>
    </div>
  )
}
