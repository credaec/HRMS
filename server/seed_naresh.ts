
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'naresh@example.com';
    const password = await bcrypt.hash('password123', 10);

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        console.log('User Naresh already exists.');
        return;
    }

    // Create User
    const user = await prisma.user.create({
        data: {
            email,
            password,
            role: 'EMPLOYEE',
            employee: {
                create: {
                    firstName: 'Naresh',
                    lastName: 'Prajaparti',
                    employeeCode: 'EMP' + Math.floor(1000 + Math.random() * 9000),
                    joiningDate: new Date('2024-01-01'),
                    department: 'Engineering',
                    designation: 'Software Engineer',
                    status: 'ACTIVE', // Critical for active view
                    balance: {
                        create: {
                            year: 2025,
                            el: 15,
                            cl: 12,
                            sl: 10,
                            elUsed: 0,
                            clUsed: 0,
                            slUsed: 0,
                            compOff: 0
                        }
                    }
                },
            },
        },
        include: {
            employee: true,
        }
    });

    console.log(`Created user: ${user.email} (Role: ${user.role})`);
    console.log(`Employee ID: ${user.employee?.id}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
