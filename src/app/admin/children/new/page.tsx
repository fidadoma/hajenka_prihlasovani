'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'

type Parent = {
  id: string
  name: string
  email: string
}

export default function NewChildPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [parents, setParents] = useState<Parent[]>([])
  const [selectedDays, setSelectedDays] = useState<number[]>([])

  useEffect(() => {
    // Fetch parents
    fetch('/api/admin/parents')
      .then(res => res.json())
      .then(data => setParents(data.parents || []))
      .catch(err => console.error('Error loading parents:', err))
  }, [])

  const handleDayToggle = (day: number) => {
    setSelectedDays(prev =>
      prev.includes(day)
        ? prev.filter(d => d !== day)
        : [...prev, day]
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const parentIds = formData.getAll('parentIds') as string[]

    if (parentIds.length === 0) {
      toast.error('Musíte vybrat alespoň jednoho rodiče')
      setIsLoading(false)
      return
    }

    if (selectedDays.length === 0) {
      toast.error('Musíte vybrat alespoň jeden den v týdnu')
      setIsLoading(false)
      return
    }

    const data = {
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      birthDate: formData.get('birthDate') as string,
      notes: formData.get('notes') as string || null,
      parentIds,
      schedule: selectedDays
    }

    try {
      const response = await fetch('/api/admin/children', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Něco se pokazilo')
      }

      toast.success('Dítě bylo přidáno')
      router.push('/admin/children')
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Něco se pokazilo')
    } finally {
      setIsLoading(false)
    }
  }

  const dayNames = [
    { value: 1, label: 'Pondělí' },
    { value: 2, label: 'Úterý' },
    { value: 3, label: 'Středa' },
    { value: 4, label: 'Čtvrtek' },
    { value: 5, label: 'Pátek' }
  ]

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/admin/children"
          className="text-forest-600 hover:text-forest-800 flex items-center gap-2"
        >
          ← Zpět na seznam
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
        <h1 className="text-2xl font-bold text-forest-800 mb-6">Nové dítě</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                Křestní jméno *
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                Příjmení *
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="birthDate" className="block text-sm font-medium text-gray-700 mb-1">
              Datum narození *
            </label>
            <input
              type="date"
              id="birthDate"
              name="birthDate"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
              Poznámky (volitelné)
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
              placeholder="Alergie, speciální potřeby, atd."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rodiče *
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-md p-3">
              {parents.length === 0 ? (
                <p className="text-gray-500 text-sm">Načítání rodičů...</p>
              ) : (
                parents.map(parent => (
                  <label key={parent.id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      name="parentIds"
                      value={parent.id}
                      className="rounded border-gray-300 text-forest-600 focus:ring-forest-500"
                    />
                    <span className="text-sm">
                      {parent.name} ({parent.email})
                    </span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rozvrh *
            </label>
            <div className="space-y-2">
              {dayNames.map(day => (
                <label key={day.value} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                  <input
                    type="checkbox"
                    checked={selectedDays.includes(day.value)}
                    onChange={() => handleDayToggle(day.value)}
                    className="rounded border-gray-300 text-forest-600 focus:ring-forest-500"
                  />
                  <span className="text-sm font-medium">{day.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-forest-600 text-white rounded hover:bg-forest-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isLoading ? 'Přidávání...' : 'Přidat dítě'}
            </button>
            <Link
              href="/admin/children"
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
            >
              Zrušit
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
