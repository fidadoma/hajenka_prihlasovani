import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getDay } from 'date-fns'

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

  // Check if child has available replacement credits
  const child = await prisma.child.findUnique({
    where: { id: childId },
    include: {
      absences: {
        where: { status: 'TIMELY' }
      },
      replacements: true
    }
  })

  if (!child) {
    return NextResponse.json({ error: 'Child not found' }, { status: 404 })
  }

  const timelyAbsences = child.absences.length
  const usedReplacements = child.replacements.filter(r => r.used).length
  const availableCredits = timelyAbsences - usedReplacements

  if (availableCredits <= 0) {
    return NextResponse.json({ error: 'No replacement credits available' }, { status: 400 })
  }

  // Check capacity
  const requestedDate = new Date(date)
  const dayOfWeek = getDay(requestedDate)

  const settings = await prisma.settings.findFirst()
  const capacity = settings?.capacity || 20

  // Count children scheduled for this day
  const scheduledCount = await prisma.child.count({
    where: {
      schedule: {
        some: { dayOfWeek }
      },
      absences: {
        none: {
          date: requestedDate
        }
      }
    }
  })

  // Count existing replacements for this day
  const replacementsCount = await prisma.replacement.count({
    where: {
      date: requestedDate
    }
  })

  const availableSpots = capacity - scheduledCount + replacementsCount

  if (availableSpots <= 0) {
    return NextResponse.json({ error: 'No available spots for this date' }, { status: 400 })
  }

  // Create replacement
  const replacement = await prisma.replacement.create({
    data: {
      childId,
      date: requestedDate,
      createdBy: session.user.id,
      used: true
    }
  })

  return NextResponse.json({ replacement })
}

export async function DELETE(request: Request) {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const replacementId = searchParams.get('id')

  if (!replacementId) {
    return NextResponse.json({ error: 'Missing replacement ID' }, { status: 400 })
  }

  const replacement = await prisma.replacement.findUnique({
    where: { id: replacementId },
    include: { child: { include: { parents: true } } }
  })

  if (!replacement) {
    return NextResponse.json({ error: 'Replacement not found' }, { status: 404 })
  }

  // Verify permission
  if (session.user.role === 'PARENT' &&
      !replacement.child.parents.some(p => p.id === session.user.id)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  // Check deadline for cancellation
  const settings = await prisma.settings.findFirst()
  const deadlineHour = settings?.deadlineHour || 19

  // Logic for refunding replacement credit would go here

  await prisma.replacement.delete({
    where: { id: replacementId }
  })

  return NextResponse.json({ success: true })
}