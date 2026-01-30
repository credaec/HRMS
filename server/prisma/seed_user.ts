import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@example.com';
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    // 1. Create User
    const user = await prisma.user.upsert({
        where: { email },
        update: { password: hashedPassword },
        create: {
            email,
            password: hashedPassword,
            role: 'SUPER_ADMIN',
        },
    });

    console.log(`User created: ${user.email}`);

    // 2. Create Employee Profile (Linked to User)
    // Check if employee exists
    let employee = await prisma.employee.findFirst({
        where: { userId: user.id }
    });

    if (!employee) {
        employee = await prisma.employee.create({
            data: {
                userId: user.id,
                employeeCode: 'EMP001',
                firstName: 'Super',
                lastName: 'Admin',
                department: 'Management',
                designation: 'Director',
                joiningDate: new Date(),
                status: 'ACTIVE',
            }
        });
        console.log(`Employee profile created: ${employee.employeeCode}`);
    }

    // 3. Create Leave Balance for 2025
    const year = 2025;
    await prisma.leaveBalance.upsert({
        where: { employeeId_year: { employeeId: employee.id, year } },
        update: {},
        create: {
            employeeId: employee.id,
            year,
            el: 15,
            cl: 12,
            sl: 10,
            compOff: 0
        }
    });

    console.log('Leave Balance initialized.');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
