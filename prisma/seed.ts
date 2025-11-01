// prisma/seed.ts
import { prisma } from '../src/utils/db'
import bcrypt from 'bcryptjs'

async function main() {
  const password = await bcrypt.hash('admin123', 10)

  await prisma.user.upsert({
    where: { email: 'admin@store.com' },
    update: {},
    create: {
      email: 'admin@store.com',
      password,
      name: 'Admin User',
      role: 'ADMIN',
    },
  })

  await prisma.product.createMany({
    data: [
      { name: 'Laptop Pro', price: 1299, stock: 10, category: 'Electronics' },
      { name: 'Wireless Mouse', price: 39, stock: 50, category: 'Accessories' },
      { name: 'USB-C Hub', price: 59, stock: 30, category: 'Accessories' },
    ],
    skipDuplicates: true,
  })

  console.log('🌱 Seed data inserted')
}

main()
  .then(() => prisma.$disconnect())
  .catch(e => {
    console.error(e)
    prisma.$disconnect()
    process.exit(1)
  })
