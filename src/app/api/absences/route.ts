import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isAfter, setHours, setMinutes, subDays } from 'date-fns'

export async function POST(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { childId, date } = await request.json()

  // Verify the user is parent of this child
  if (session.user.role === 'PARENT') {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { children: true }
    })

    if (!user?.children.some(c => c.id === childId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }
  }

  // Get deadline settings
  const settings = await prisma.settings.findFirst()
  const deadlineHour = settings?.deadlineHour || 19

  // Check if absence is timely (before deadline)
  const absenceDate = new Date(date)
  const deadline = setHours(setMinutes(subDays(absenceDate, 1), 0), deadlineHour)
  const now = new Date()

  const status = isAfter(now, deadline) ? 'LATE' : 'TIMELY'

  // Create absence
  const absence = await prisma.absence.create({
    data: {
      childId,
      date: absenceDate,
      status,
      createdBy: session.user.id
    }
  })

  // If timely, create a replacement credit
  if (status === 'TIMELY') {
    // The replacement credit is implicit - counted from timely absences minus used replacements
    // No need to create a separate record here
  }

  return NextResponse.json({ absence, status })
}

export async function DELETE(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const absenceId = searchParams.get('id')

  if (!absenceId) {
    return NextResponse.json({ error: 'Missing absence ID' }, { status: 400 })
  }

  const absence = await prisma.absence.findUnique({
    where: { id: absenceId },
    include: { child: { include: { parents: true } } }
  })

  if (!absence) {
    return NextResponse.json({ error: 'Absence not found' }, { status: 404 })
  }

  // Verify permission
  if (session.user.role === 'PARENT' &&
      !absence.child.parents.some(p => p.id === session.user.id)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  await prisma.absence.delete({
    where: { id: absenceId }
  })

  return NextResponse.json({ success: true })
}