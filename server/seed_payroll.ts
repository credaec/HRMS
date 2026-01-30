
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const email = 'naresh@example.com';

    // Find Employee
    const user = await prisma.user.findUnique({
        where: { email },
        include: { employee: true },
    });

    if (!user || !user.employee) {
        console.error('User Naresh not found. Run seed_naresh.ts first.');
        return;
    }

    const employeeId = user.employee.id;

    console.log(`Seeding Payroll for ${user.email} (${employeeId})...`);

    // 1. Create Salary Structure (Approx 12LPA)
    // Monthly: Basic (40k), HRA (20k), Special (30k), Conveyance (2k), Other (8k) = 100k Gross
    const struct = await prisma.salaryStructure.upsert({
        where: { employeeId },
        update: {},
        create: {
            employeeId,
            basic: 40000,
            hra: 20000,
            specialAllowance: 30000,
            conveyance: 2000,
            otherAllowance: 8000,
            pfEnabled: true,
            esicEnabled: false,
            ptEnabled: true,
        }
    });

    console.log('Salary Structure Created/Found');

    // 2. Create Past 3 Months Payroll (Oct, Nov, Dec 2024)
    // Net Calculation Logic (Simplified):
    // Gross: 100,000
    // PF (12% of Basic): 4800
    // PT: 200
    // TDS (Simulated): 8000
    // Total Ded: 13000
    // Net: 87000

    const months = [
        { month: 10, year: 2025, status: 'PAID', payDate: new Date('2025-10-31') },
        { month: 11, year: 2025, status: 'PAID', payDate: new Date('2025-11-30') },
        { month: 12, year: 2025, status: 'PAID', payDate: new Date('2025-12-30') }, // Paid a day early for NYE
    ];

    for (const m of months) {
        const breakdown = JSON.stringify({
            earnings: {
                basic: 40000, hra: 20000, special: 30000, conveyance: 2000, other: 8000
            },
            deductions: {
                pf: 4800, pt: 200, tds: 8000
            }
        });

        await prisma.payrollRun.upsert({
            where: {
                employeeId_month_year: {
                    employeeId, month: m.month, year: m.year
                }
            },
            update: {},
            create: {
                employeeId,
                month: m.month,
                year: m.year,
                totalEarnings: 100000,
                totalDeductions: 13000,
                netSalary: 87000,
                breakdown,
                status: m.status,
                paymentDate: m.payDate
            }
        });
        console.log(`Processed Payroll for ${m.month}/${m.year}`);
    }

    console.log('Payroll Seeding Complete.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
