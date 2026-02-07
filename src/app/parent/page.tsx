import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import ParentDashboard from '@/components/parent/ParentDashboard'

export default async function ParentPage() {
  const session = await auth()

  if (!session || session.user.role !== 'PARENT') {
    redirect('/login')
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      children: {
        include: {
          schedule: true,
          absences: {
            where: {
              date: {
                gte: new Date(new Date().setHours(0, 0, 0, 0))
              }
            }
          },
          replacements: {
            where: {
              date: {
                gte: new Date(new Date().setHours(0, 0, 0, 0))
              }
            }
          }
        }
      }
    }
  })

  if (!user) {
    redirect('/login')
  }

  const settings = await prisma.settings.findFirst()

  return <ParentDashboard user={user} settings={settings} />
}