
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'dhiraj@credaec.com';
    const password = await bcrypt.hash('admin123', 10);

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        console.log('User Dhiraj already exists.');
        return;
    }

    // Create User (SUPER_ADMIN)
    const user = await prisma.user.create({
        data: {
            email,
            password,
            role: 'SUPER_ADMIN', // Critical: Allows access to Admin Panels
            employee: {
                create: {
                    firstName: 'Dhiraj',
                    lastName: 'Vasu',
                    employeeCode: 'CEO001',
                    joiningDate: new Date('2020-01-01'), // Founder date
                    department: 'Executive',
                    designation: 'Co-Founder and CEO',
                    status: 'ACTIVE',
                    gender: 'Male',
                    phone: '+91 99999 88888',
                    balance: {
                        create: {
                            year: 2025,
                            el: 30, // Principals might have more leave or unlimited
                            cl: 12,
                            sl: 10,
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

    console.log(`Created Admin: ${user.email} (Role: ${user.role})`);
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
