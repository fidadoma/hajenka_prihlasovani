import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import TeacherDashboard from '@/components/teacher/TeacherDashboard'

export default async function TeacherPage() {
  const session = await auth()

  if (!session || !['TEACHER', 'ADMIN'].includes(session.user.role)) {
    redirect('/login')
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dayOfWeek = today.getDay()

  // Get children scheduled for today
  const scheduledChildren = await prisma.child.findMany({
    where: {
      schedule: {
        some: {
          dayOfWeek: dayOfWeek
        }
      }
    },
    include: {
      schedule: true,
      absences: {
        where: {
          date: today
        }
      },
      replacements: {
        where: {
          date: today
        }
      },
      attendances: {
        where: {
          date: today
        }
      }
    }
  })

  // Get children with replacements for today
  const replacementChildren = await prisma.child.findMany({
    where: {
      replacements: {
        some: {
          date: today
        }
      },
      schedule: {
        none: {
          dayOfWeek: dayOfWeek
        }
      }
    },
    include: {
      replacements: {
        where: {
          date: today
        }
      },
      attendances: {
        where: {
          date: today
        }
      }
    }
  })

  const allChildren = [...scheduledChildren, ...replacementChildren]

  return <TeacherDashboard children={allChildren} date={today} />
}