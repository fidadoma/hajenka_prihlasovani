'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function ExportPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString().split('T')[0]
  )
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split('T')[0]
  )

  const handleExport = async () => {
    setIsLoading(true)

    try {
      const response = await fetch(`/api/export?start=${startDate}&end=${endDate}`)

      if (!response.ok) {
        throw new Error('Export failed')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `vratky-stravneho-${format(new Date(), 'yyyy-MM-dd')}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success('Export dokončen')
    } catch (error) {
      toast.error('Export se nezdařil')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-forest-800">Export vratek stravného</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Parametry exportu</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Datum od
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Datum do
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>
          </div>
        </div>

        <div className="bg-forest-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold text-forest-700 mb-2">Co bude exportováno:</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• Všechny včasné omluvy v zadaném období</li>
            <li>• Jméno rodiče, email, číslo účtu</li>
            <li>• Celková částka k vrácení za každého rodiče</li>
            <li>• Formát CSV pro import do bankovního systému</li>
          </ul>
        </div>

        <button
          onClick={handleExport}
          disabled={isLoading}
          className="w-full md:w-auto px-6 py-3 bg-forest-600 text-white rounded-lg hover:bg-forest-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Generování...' : 'Stáhnout CSV export'}
        </button>
      </div>
    </div>
  )
}