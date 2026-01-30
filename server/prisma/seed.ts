const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@hrms.com';
    const password = await bcrypt.hash('admin123', 10);

    const existing = await prisma.user.findUnique({ where: { email } });

    if (!existing) {
        await prisma.user.create({
            data: {
                email,
                password,
                role: 'SUPER_ADMIN',
                employee: {
                    create: {
                        firstName: 'Super',
                        lastName: 'Admin',
                        employeeCode: 'ADMIN001',
                        joiningDate: new Date(),
                        status: 'ACTIVE',
                        designation: 'System Administrator',
                        department: 'IT'
                    }
                }
            }
        });
        console.log('Super Admin created: admin@hrms.com / admin123');
    } else {
        console.log('Super Admin already exists');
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
