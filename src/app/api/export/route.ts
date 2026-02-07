import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Papa from 'papaparse'

export async function GET(request: Request) {
  const session = await auth()

  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const startDate = searchParams.get('start')
  const endDate = searchParams.get('end')

  if (!startDate || !endDate) {
    return NextResponse.json({ error: 'Start and end dates required' }, { status: 400 })
  }

  // Get settings for meal price
  const settings = await prisma.settings.findFirst()
  const mealPrice = settings?.mealPrice || 80

  // Get all timely absences in the date range
  const absences = await prisma.absence.findMany({
    where: {
      status: 'TIMELY',
      date: {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    },
    include: {
      child: {
        include: {
          parents: true
        }
      }
    }
  })

  // Group absences by parent and calculate refunds
  const refundsByParent = new Map<string, {
    name: string
    email: string
    bankAccount: string | null
    absenceCount: number
    totalRefund: number
  }>()

  for (const absence of absences) {
    for (const parent of absence.child.parents) {
      const existing = refundsByParent.get(parent.id) || {
        name: parent.name,
        email: parent.email,
        bankAccount: parent.bankAccount,
        absenceCount: 0,
        totalRefund: 0
      }

      existing.absenceCount += 1
      existing.totalRefund += mealPrice

      refundsByParent.set(parent.id, existing)
    }
  }

  // Convert to CSV format
  const csvData = Array.from(refundsByParent.values()).map(refund => ({
    'Jméno rodiče': refund.name,
    'Email': refund.email,
    'Číslo účtu': refund.bankAccount || '',
    'Počet omluvených dnů': refund.absenceCount,
    'Částka k vrácení (Kč)': refund.totalRefund
  }))

  const csv = Papa.unparse(csvData, {
    header: true,
    delimiter: ';'
  })

  // Return CSV file
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="vratky-stravneho.csv"`
    }
  })
}