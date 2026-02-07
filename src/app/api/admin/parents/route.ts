import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()

  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const parents = await prisma.user.findMany({
      where: {
        role: 'PARENT'
      },
      select: {
        id: true,
        name: true,
        email: true
      },
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json({ parents })
  } catch (error) {
    console.error('Error fetching parents:', error)
    return NextResponse.json(
      { error: 'Nepodařilo se načíst rodiče' },
      { status: 500 }
    )
  }
}
