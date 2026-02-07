import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Only teachers and admins can mark attendance
  if (!['TEACHER', 'ADMIN'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { childId, date, present } = await request.json()

  const attendanceDate = new Date(date)
  attendanceDate.setHours(0, 0, 0, 0)

  // Upsert attendance record
  const attendance = await prisma.attendance.upsert({
    where: {
      childId_date: {
        childId,
        date: attendanceDate
      }
    },
    update: {
      present,
      markedAt: new Date(),
      markedBy: session.user.id
    },
    create: {
      childId,
      date: attendanceDate,
      present,
      markedBy: session.user.id
    }
  })

  return NextResponse.json({ attendance })
}

export async function GET(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const dateParam = searchParams.get('date')

  if (!dateParam) {
    return NextResponse.json({ error: 'Date parameter required' }, { status: 400 })
  }

  const date = new Date(dateParam)
  date.setHours(0, 0, 0, 0)

  const attendance = await prisma.attendance.findMany({
    where: { date },
    include: {
      child: true
    }
  })

  return NextResponse.json({ attendance })
}