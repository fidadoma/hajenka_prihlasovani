'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

type Settings = {
  capacity: number
  deadlineHour: number
  mealPrice: number
  schoolYearEnd: string
}

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [settings, setSettings] = useState<Settings>({
    capacity: 20,
    deadlineHour: 19,
    mealPrice: 80,
    schoolYearEnd: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    // Fetch current settings
    fetch('/api/admin/settings')
      .then(res => res.json())
      .then(data => {
        if (data.settings) {
          setSettings({
            capacity: data.settings.capacity,
            deadlineHour: data.settings.deadlineHour,
            mealPrice: data.settings.mealPrice,
            schoolYearEnd: new Date(data.settings.schoolYearEnd).toISOString().split('T')[0]
          })
        }
      })
      .catch(err => console.error('Error loading settings:', err))
      .finally(() => setIsFetching(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      capacity: parseInt(formData.get('capacity') as string),
      deadlineHour: parseInt(formData.get('deadlineHour') as string),
      mealPrice: parseFloat(formData.get('mealPrice') as string),
      schoolYearEnd: formData.get('schoolYearEnd') as string
    }

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Něco se pokazilo')
      }

      toast.success('Nastavení bylo uloženo')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Něco se pokazilo')
    } finally {
      setIsLoading(false)
    }
  }

  if (isFetching) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Načítání nastavení...</div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-forest-800 mb-6">Nastavení systému</h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="capacity" className="block text-sm font-medium text-gray-700 mb-1">
              Kapacita školky *
            </label>
            <input
              type="number"
              id="capacity"
              name="capacity"
              required
              min="1"
              defaultValue={settings.capacity}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Maximální počet dětí na jeden den
            </p>
          </div>

          <div>
            <label htmlFor="deadlineHour" className="block text-sm font-medium text-gray-700 mb-1">
              Hodina deadline pro omluvy *
            </label>
            <input
              type="number"
              id="deadlineHour"
              name="deadlineHour"
              required
              min="0"
              max="23"
              defaultValue={settings.deadlineHour}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Hodina předchozího dne, do které musí být dítě omluveno (0-23)
            </p>
          </div>

          <div>
            <label htmlFor="mealPrice" className="block text-sm font-medium text-gray-700 mb-1">
              Cena stravného (Kč) *
            </label>
            <input
              type="number"
              id="mealPrice"
              name="mealPrice"
              required
              min="0"
              step="0.01"
              defaultValue={settings.mealPrice}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Cena za jedno stravné pro výpočet vratek
            </p>
          </div>

          <div>
            <label htmlFor="schoolYearEnd" className="block text-sm font-medium text-gray-700 mb-1">
              Konec školního roku *
            </label>
            <input
              type="date"
              id="schoolYearEnd"
              name="schoolYearEnd"
              required
              defaultValue={settings.schoolYearEnd}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Datum konce školního roku pro evidenci náhrad
            </p>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-forest-600 text-white rounded hover:bg-forest-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isLoading ? 'Ukládání...' : 'Uložit nastavení'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
