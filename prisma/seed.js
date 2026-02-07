const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  // Create default admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@skolka.cz' },
    update: {},
    create: {
      email: 'admin@skolka.cz',
      name: 'Administrátor',
      password: hashedPassword,
      role: 'ADMIN',
    },
  })

  console.log({ admin })

  // Create default settings
  const settings = await prisma.settings.upsert({
    where: { id: 'main' },
    update: {},
    create: {
      id: 'main',
      capacity: 20,
      deadlineHour: 19,
      mealPrice: 80,
      schoolYearEnd: new Date(new Date().getFullYear() + 1, 5, 30), // June 30th next year
    },
  })

  console.log({ settings })

  // Create sample teacher
  const teacherPassword = await bcrypt.hash('teacher123', 10)
  const teacher = await prisma.user.upsert({
    where: { email: 'pruvodce@skolka.cz' },
    update: {},
    create: {
      email: 'pruvodce@skolka.cz',
      name: 'Průvodkyně Tereza',
      password: teacherPassword,
      role: 'TEACHER',
    },
  })

  console.log({ teacher })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })