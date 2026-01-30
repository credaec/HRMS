
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'dhiraj@credaec.com';
    const password = 'admin123';

    console.log(`Checking user: ${email}`);

    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        console.error('❌ User NOT FOUND in database.');
        return;
    }

    console.log(`✅ User found. ID: ${user.id}, Role: ${user.role}`);
    console.log(`Stored Hash: ${user.password}`);

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
        console.log('✅ Password MATCHES.');
    } else {
        console.error('❌ Password DOES NOT MATCH.');
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
