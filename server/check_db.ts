
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const email = 'naresh@example.com';
    const user = await prisma.user.findUnique({
        where: { email },
        include: { employee: true },
    });

    if (!user) {
        console.log('User not found');
        return;
    }

    console.log('User found:', user.id);
    console.log('Employee found:', user.employee?.id);

    if (user.employee) {
        const runs = await prisma.payrollRun.findMany({
            where: { employeeId: user.employee.id },
            orderBy: [{ year: 'desc' }, { month: 'desc' }],
            take: 12
        });
        console.log('Payroll Runs:', runs.length);
        runs.forEach(r => console.log(`${r.month}/${r.year}: ${r.netSalary}`));

        const struct = await prisma.salaryStructure.findUnique({
            where: { employeeId: user.employee.id }
        });
        console.log('Structure:', struct);
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
