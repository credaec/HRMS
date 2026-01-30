
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get Salary Structure for logged-in employee
export const getMySalaryStructure = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }

        const employee = await prisma.employee.findUnique({
            where: { userId },
            include: { salaryStructure: true }
        });

        if (!employee || !employee.salaryStructure) {
            res.status(404).json({ message: 'Salary structure not found' });
            return;
        }

        res.json(employee.salaryStructure);
    } catch (error) {
        console.error('Error fetching structure:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Payroll History
export const getMyPayrollHistory = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }

        const employee = await prisma.employee.findUnique({
            where: { userId }
        });

        if (!employee) {
            res.status(404).json({ message: 'Employee not found' });
            return;
        }

        const history = await prisma.payrollRun.findMany({
            where: { employeeId: employee.id },
            orderBy: [{ year: 'desc' }, { month: 'desc' }],
            take: 12 // Last 12 months
        });

        res.json(history);
    } catch (error) {
        console.error('Error fetching payroll history:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Stats (YTD Earnings)
export const getPayrollStats = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }

        const employee = await prisma.employee.findUnique({
            where: { userId }
        });

        if (!employee) {
            res.status(404).json({ message: 'Employee not found' });
            return;
        }

        const currentYear = new Date().getFullYear();

        const runs = await prisma.payrollRun.findMany({
            where: {
                employeeId: employee.id,
                year: currentYear,
                status: 'PAID'
            }
        });

        const totalEarnings = runs.reduce((sum, run) => sum + run.netSalary, 0);

        // Get last salary
        const lastRun = await prisma.payrollRun.findFirst({
            where: { employeeId: employee.id, status: 'PAID' },
            orderBy: [{ year: 'desc' }, { month: 'desc' }]
        });

        const today = new Date(); // Re-declare today

        // Determine next payday
        let nextPayDay = new Date(today.getFullYear(), today.getMonth() + 1, 0); // Default: End of current month

        // If current month is already paid, next payday is end of next month
        if (lastRun && lastRun.month === (today.getMonth() + 1) && lastRun.year === today.getFullYear()) {
            nextPayDay = new Date(today.getFullYear(), today.getMonth() + 2, 0);
        }

        const daysToPay = Math.ceil((nextPayDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

        res.json({
            ytdEarnings: totalEarnings,
            nextPayDate: nextPayDay,
            daysToPay,
            lastNetSalary: lastRun?.netSalary || 0,
            lastPaymentDate: lastRun?.paymentDate
        });

    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ message: 'Server error' });
    }
}
