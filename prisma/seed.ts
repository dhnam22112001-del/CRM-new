import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const customers = [
    {
      full_name: 'John Doe',
      phone: '0987654321',
      email: 'john@example.com',
      age: 30,
      gender: 'Male',
      status: 'converted',
      note: 'Very interested in Holter patches.',
    },
    {
      full_name: 'Jane Smith',
      phone: '0123456789',
      email: 'jane@example.com',
      age: 45,
      gender: 'Female',
      status: 'contacted',
      note: 'Needs more info on pricing.',
    },
    {
      full_name: 'Bob Wilson',
      phone: '0112233445',
      email: 'bob@example.com',
      age: 52,
      gender: 'Male',
      status: 'new',
      note: 'Attended the launch event.',
    },
  ];

  for (const c of customers) {
    await prisma.customer.upsert({
      where: { phone: c.phone },
      update: {},
      create: c,
    });
  }

  console.log('Seed data created!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
