'use client'

import { useState } from 'react'
import { format, addDays, isBefore, isAfter, getDay } from 'date-fns'
import { cs } from 'date-fns/locale'
import toast from 'react-hot-toast'

interface ParentDashboardProps {
  user: any
  settings: any
}

export default function ParentDashboard({ user, settings }: ParentDashboardProps) {
  const [selectedChild, setSelectedChild] = useState(user.children[0]?.id || '')
  const [selectedDate, setSelectedDate] = useState(new Date())

  const child = user.children.find((c: any) => c.id === selectedChild)

  const handleAbsence = async (date: Date, childId: string) => {
    try {
      const response = await fetch('/api/absences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, childId })
      })

      if (!response.ok) throw new Error()

      const data = await response.json()

      if (data.status === 'TIMELY') {
        toast.success('Dítě omluveno včas - nárok na náhradu a vratku')
      } else {
        toast('Pozdní omluva - bez nároku na náhradu', { icon: '⚠️',})
      }
    } catch {
      toast.error('Nepodařilo se omluvit dítě')
    }
  }

  const handleReplacement = async (date: Date, childId: string) => {
    try {
      const response = await fetch('/api/replacements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, childId })
      })

      if (!response.ok) throw new Error()

      toast.success('Náhrada úspěšně zarezervována')
    } catch {
      toast.error('Nepodařilo se zarezervovat náhradu')
    }
  }

  const getReplacementCredits = () => {
    if (!child) return 0
    const timelyAbsences = child.absences?.filter((a: any) => a.status === 'TIMELY').length || 0
    const usedReplacements = child.replacements?.filter((r: any) => r.used).length || 0
    return timelyAbsences - usedReplacements
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-forest-600 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="font-bold text-lg">Rodičovský portál</h1>
          <div className="flex items-center gap-4">
            <span>{user.name}</span>
            <a href="/api/auth/signout" className="bg-forest-500 px-4 py-2 rounded hover:bg-forest-400">
              Odhlásit
            </a>
          </div>
        </div>
      </nav>

      <main className="container mx-auto p-6">
        {user.children.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600">Zatím nemáte registrované žádné dítě.</p>
            <p className="text-sm text-gray-500 mt-2">Kontaktujte vedení školky pro přidání dítěte.</p>
          </div>
        ) : (
          <>
            {user.children.length > 1 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vyberte dítě:
                </label>
                <select
                  value={selectedChild}
                  onChange={(e) => setSelectedChild(e.target.value)}
                  className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-forest-500"
                >
                  {user.children.map((child: any) => (
                    <option key={child.id} value={child.id}>
                      {child.firstName} {child.lastName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-semibold mb-4">Kalendář docházky</h2>

                  <div className="mb-4">
                    <p className="text-sm text-gray-600">
                      Fixní rozvrh: {child?.schedule.map((s: any) =>
                        ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'][s.dayOfWeek]
                      ).join(', ') || 'Není nastaven'}
                    </p>
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {Array.from({ length: 30 }, (_, i) => {
                      const date = addDays(new Date(), i)
                      const dayOfWeek = getDay(date)
                      const isScheduled = child?.schedule.some((s: any) => s.dayOfWeek === dayOfWeek)
                      const hasAbsence = child?.absences.some((a: any) =>
                        new Date(a.date).toDateString() === date.toDateString()
                      )
                      const hasReplacement = child?.replacements.some((r: any) =>
                        new Date(r.date).toDateString() === date.toDateString()
                      )

                      return (
                        <div
                          key={i}
                          className={`p-3 border rounded text-center ${
                            isScheduled ? 'bg-forest-50' : 'bg-gray-50'
                          } ${hasAbsence ? 'bg-red-100' : ''} ${hasReplacement ? 'bg-blue-100' : ''}`}
                        >
                          <div className="text-xs text-gray-500">
                            {format(date, 'EEE', { locale: cs })}
                          </div>
                          <div className="font-semibold">
                            {format(date, 'd.M.')}
                          </div>
                          {isScheduled && !hasAbsence && (
                            <button
                              onClick={() => handleAbsence(date, selectedChild)}
                              className="text-xs bg-red-500 text-white px-2 py-1 rounded mt-1"
                            >
                              Omluvit
                            </button>
                          )}
                          {!isScheduled && !hasReplacement && getReplacementCredits() > 0 && (
                            <button
                              onClick={() => handleReplacement(date, selectedChild)}
                              className="text-xs bg-blue-500 text-white px-2 py-1 rounded mt-1"
                            >
                              Náhrada
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div>
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-3">Náhrady</h3>
                  <p className="text-3xl font-bold text-forest-600">
                    {getReplacementCredits()}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    Dostupných náhrad k čerpání
                  </p>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold mb-3">Pravidla</h3>
                  <ul className="text-sm text-gray-600 space-y-2">
                    <li>• Deadline pro omluvy: {settings?.deadlineHour || 19}:00 den předem</li>
                    <li>• Včasná omluva = náhrada + vratka</li>
                    <li>• Pozdní omluva = bez náhrady</li>
                    <li>• Náhrady platí do konce šk. roku</li>
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}