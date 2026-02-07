import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()

  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const settings = await prisma.settings.findFirst()

    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { error: 'Nepodařilo se načíst nastavení' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  const session = await auth()

  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { capacity, deadlineHour, mealPrice, schoolYearEnd } = body

    // Validate required fields
    if (capacity === undefined || deadlineHour === undefined || mealPrice === undefined || !schoolYearEnd) {
      return NextResponse.json(
        { error: 'Chybí povinná pole' },
        { status: 400 }
      )
    }

    // Validate ranges
    if (capacity < 1) {
      return NextResponse.json(
        { error: 'Kapacita musí být alespoň 1' },
        { status: 400 }
      )
    }

    if (deadlineHour < 0 || deadlineHour > 23) {
      return NextResponse.json(
        { error: 'Hodina musí být mezi 0 a 23' },
        { status: 400 }
      )
    }

    if (mealPrice < 0) {
      return NextResponse.json(
        { error: 'Cena stravného nemůže být záporná' },
        { status: 400 }
      )
    }

    // Upsert settings (there should only be one settings record)
    const settings = await prisma.settings.upsert({
      where: {
        id: 'main'
      },
      update: {
        capacity,
        deadlineHour,
        mealPrice,
        schoolYearEnd: new Date(schoolYearEnd)
      },
      create: {
        id: 'main',
        capacity,
        deadlineHour,
        mealPrice,
        schoolYearEnd: new Date(schoolYearEnd)
      }
    })

    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json(
      { error: 'Nepodařilo se uložit nastavení' },
      { status: 500 }
    )
  }
}
