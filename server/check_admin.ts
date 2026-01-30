
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function checkAdmin() {
    const user = await prisma.user.findUnique({
        where: { email: 'admin@hrms.com' },
        include: { employee: true }
    });
    console.log('User:', JSON.stringify(user, null, 2));
}

checkAdmin()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
