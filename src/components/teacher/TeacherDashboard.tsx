'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { cs } from 'date-fns/locale'
import toast from 'react-hot-toast'

interface TeacherDashboardProps {
  children: any[]
  date: Date
}

export default function TeacherDashboard({ children, date }: TeacherDashboardProps) {
  const [attendanceData, setAttendanceData] = useState<Record<string, boolean>>({})

  const markAttendance = async (childId: string, present: boolean) => {
    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ childId, date, present })
      })

      if (!response.ok) throw new Error()

      setAttendanceData(prev => ({ ...prev, [childId]: present }))
      toast.success('Docházka zaznamenána')
    } catch {
      toast.error('Nepodařilo se zaznamenat docházku')
    }
  }

  const getChildStatus = (child: any) => {
    if (child.absences?.length > 0) {
      return child.absences[0].status === 'TIMELY' ? 'Omluveno včas' : 'Omluveno pozdě'
    }
    if (child.replacements?.length > 0) {
      return 'Náhrada'
    }
    return 'Řádná docházka'
  }

  const presentCount = Object.values(attendanceData).filter(Boolean).length
  const totalExpected = children.filter(c => !c.absences?.length).length

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-forest-600 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="font-bold text-lg">Evidence docházky</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm">
              {format(date, 'EEEE d. MMMM yyyy', { locale: cs })}
            </span>
            <a href="/api/auth/signout" className="bg-forest-500 px-4 py-2 rounded hover:bg-forest-400">
              Odhlásit
            </a>
          </div>
        </div>
      </nav>

      <main className="container mx-auto p-6">
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-600">Očekáváno</p>
              <p className="text-2xl font-bold text-forest-600">{totalExpected}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Přítomno</p>
              <p className="text-2xl font-bold text-green-600">{presentCount}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Nepřítomno</p>
              <p className="text-2xl font-bold text-red-600">{totalExpected - presentCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Seznam dětí na dnešek</h2>

            {children.length === 0 ? (
              <p className="text-gray-500">Dnes nejsou přihlášeny žádné děti.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Jméno</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-center py-3 px-4">Docházka</th>
                    </tr>
                  </thead>
                  <tbody>
                    {children.map((child) => {
                      const status = getChildStatus(child)
                      const isAbsent = child.absences?.length > 0
                      const attendance = child.attendances?.[0]
                      const isPresent = attendanceData[child.id] ?? attendance?.present

                      return (
                        <tr key={child.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="font-medium">
                              {child.firstName} {child.lastName}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                              status === 'Omluveno včas' ? 'bg-yellow-100 text-yellow-800' :
                              status === 'Omluveno pozdě' ? 'bg-orange-100 text-orange-800' :
                              status === 'Náhrada' ? 'bg-blue-100 text-blue-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {isAbsent ? (
                              <span className="text-gray-400">Omluveno</span>
                            ) : (
                              <div className="flex justify-center gap-2">
                                <button
                                  onClick={() => markAttendance(child.id, true)}
                                  className={`px-3 py-1 rounded ${
                                    isPresent
                                      ? 'bg-green-500 text-white'
                                      : 'bg-gray-200 hover:bg-gray-300'
                                  }`}
                                >
                                  Přítomen
                                </button>
                                <button
                                  onClick={() => markAttendance(child.id, false)}
                                  className={`px-3 py-1 rounded ${
                                    isPresent === false
                                      ? 'bg-red-500 text-white'
                                      : 'bg-gray-200 hover:bg-gray-300'
                                  }`}
                                >
                                  Nepřítomen
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}