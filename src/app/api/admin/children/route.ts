import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  const session = await auth()

  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { firstName, lastName, birthDate, notes, parentIds, schedule } = body

    // Validate required fields
    if (!firstName || !lastName || !birthDate || !parentIds || !Array.isArray(parentIds) || parentIds.length === 0) {
      return NextResponse.json(
        { error: 'Chybí povinná pole' },
        { status: 400 }
      )
    }

    if (!schedule || !Array.isArray(schedule) || schedule.length === 0) {
      return NextResponse.json(
        { error: 'Musíte vybrat alespoň jeden den v týdnu' },
        { status: 400 }
      )
    }

    // Create child with schedule
    const child = await prisma.child.create({
      data: {
        firstName,
        lastName,
        birthDate: new Date(birthDate),
        notes: notes || null,
        parents: {
          connect: parentIds.map(id => ({ id }))
        },
        schedule: {
          create: schedule.map(dayOfWeek => ({ dayOfWeek }))
        }
      },
      include: {
        parents: true,
        schedule: true
      }
    })

    return NextResponse.json({ child }, { status: 201 })
  } catch (error) {
    console.error('Error creating child:', error)
    return NextResponse.json(
      { error: 'Nepodařilo se vytvořit dítě' },
      { status: 500 }
    )
  }
}
