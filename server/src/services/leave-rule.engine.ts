import { PrismaClient } from '@prisma/client';
import cron from 'node-cron';

const prisma = new PrismaClient();

export class LeaveRuleEngine {

    // 1. Calculate Annual Entitlement
    static getEntitlements(tenureYears: number, isConfirmed: boolean) {
        // Default for Probation
        if (!isConfirmed) {
            return { cl: 0, sl: 0, elRate: 0.5 };
        }

        // Confirmed but < 3 Years
        if (tenureYears < 3) {
            return { cl: 4, sl: 5, elRate: 0.5 };
        }

        // Senior >= 3 Years
        return { cl: 6, sl: 5, elRate: 0.75 };
    }

    // 2. Monthly Accrual Job (EL)
    // Should run on 1st of every month at 00:00
    static async runMonthlyAccrual() {
        console.log('[CRON] Running monthly EL accrual...');
        const employees = await prisma.employee.findMany({
            where: { status: { in: ['ACTIVE', 'PROBATION'] } }
        });

        const currentYear = new Date().getFullYear();

        for (const emp of employees) {
            const tenureMs = new Date().getTime() - new Date(emp.joiningDate).getTime();
            const tenureYears = tenureMs / (1000 * 60 * 60 * 24 * 365.25);
            const isConfirmed = emp.status !== 'PROBATION';

            const { elRate } = this.getEntitlements(tenureYears, isConfirmed);

            // Upsert balance for this year
            await prisma.leaveBalance.upsert({
                where: {
                    employeeId_year: {
                        employeeId: emp.id,
                        year: currentYear
                    }
                },
                update: {
                    el: { increment: elRate }
                },
                create: {
                    employeeId: emp.id,
                    year: currentYear,
                    el: elRate, // First month credit
                    cl: 0, // Will be populated on confirmation or manual reset
                    sl: 0
                }
            });
        }
        console.log(`[CRON] Processed EL accrual for ${employees.length} employees.`);
    }

    // 3. On Confirmation Trigger
    // Call this when Admin changes status PROBATION -> ACTIVE
    static async onConfirmation(employeeId: string) {
        const emp = await prisma.employee.findUnique({ where: { id: employeeId } });
        if (!emp) return;

        const currentYear = new Date().getFullYear();
        const confirmationDate = new Date(); // Assuming today is confirmation day

        // Pro-rata Calculation
        // Formula: (12 - Confirmation Month + 1)
        // Jan = 0, so Month + 1 is accurate for "remaining months including current" if confirmed in Jan?
        // Requirement: "Confirmed in August... Eligible months = Aug-Dec = 5"
        // Aug is month index 7. 12 - 7 = 5. Correct.
        const currentMonthIndex = confirmationDate.getMonth(); // 0-11
        const eligibleMonths = 12 - currentMonthIndex;

        const tenureMs = confirmationDate.getTime() - new Date(emp.joiningDate).getTime();
        const tenureYears = tenureMs / (1000 * 60 * 60 * 24 * 365.25);

        const { cl: totalCL, sl: totalSL } = this.getEntitlements(tenureYears, true);

        const proRataCL = parseFloat(((totalCL / 12) * eligibleMonths).toFixed(2));
        const proRataSL = parseFloat(((totalSL / 12) * eligibleMonths).toFixed(2));

        // Update Balance
        await prisma.leaveBalance.upsert({
            where: {
                employeeId_year: {
                    employeeId: emp.id,
                    year: currentYear
                }
            },
            update: {
                cl: proRataCL,
                sl: proRataSL
                // EL continues accumulating, existing balance unlocks (UI logic handles lock display)
            },
            create: {
                employeeId: emp.id,
                year: currentYear,
                el: 0,
                cl: proRataCL,
                sl: proRataSL
            }
        });

        console.log(`[LEAVE] Confirmed ${emp.firstName}. Credited CL: ${proRataCL}, SL: ${proRataSL} for ${eligibleMonths} months.`);
    }

    // 4. Validate Application
    static async validateLeaveRequest(employeeId: string, type: string, startDate: Date, endDate: Date, days: number) {
        const emp = await prisma.employee.findUnique({
            where: { id: employeeId },
            include: { balance: true } // Relation added in scheme
        });

        if (!emp) throw new Error("Employee not found");

        const currentYear = startDate.getFullYear();

        // 1. Probation Checks
        if (emp.status === 'PROBATION') {
            if (type !== 'LWP') { // Assuming LWP is allowed? Or maybe strict NO leave?
                // Requirement: "Apply Leave button -> Disabled" (Frontend)
                // Backend safety:
                throw new Error("You are in probation. Only LWP is allowed or wait for confirmation.");
            }
        }

        // 2. Balance Check
        // Need to fetch specific year balance. The relation might be "balance" (singular? actually one-to-many usually, but here we can query)
        const balance = await prisma.leaveBalance.findUnique({
            where: {
                employeeId_year: {
                    employeeId: emp.id,
                    year: currentYear
                }
            }
        });

        if (!balance && type !== 'LWP') {
            throw new Error("Leave balance not initialized for this year.");
        }

        if (type === 'EL') {
            const elBal = balance!.el - balance!.elUsed;
            if (days > elBal) throw new Error(`Insufficient EL Balance. Available: ${elBal}`);
        } else if (type === 'CL') {
            const clBal = balance!.cl - balance!.clUsed;
            if (days > clBal) throw new Error(`Insufficient CL Balance. Available: ${clBal}`);
        } else if (type === 'SL') {
            const slBal = balance!.sl - balance!.slUsed;
            if (days > slBal) throw new Error(`Insufficient SL Balance. Available: ${slBal}`);
        }

        // 3. Overlap Check
        const existing = await prisma.leaveRequest.findFirst({
            where: {
                employeeId,
                status: { in: ['PENDING', 'APPROVED'] },
                OR: [
                    {
                        startDate: { lte: endDate },
                        endDate: { gte: startDate }
                    }
                ]
            }
        });

        if (existing) {
            throw new Error("Leave dates overlap with an existing request.");
        }

        return true;
    }

    // 5. Comp-Off Lapsing & Notifications
    static async processCompOffLapse() {
        console.log('[CRON] Processing Comp-Off Expiries...');
        const now = new Date();

        // A. Handle Lapsing (Expired > 90 Days)
        const expiredRequests = await prisma.compOffRequest.findMany({
            where: {
                status: 'APPROVED',
                isLapsed: false,
                expiryDate: { lt: now }
            }
        });

        for (const req of expiredRequests) {
            const remaining = req.credits - req.usedAmount;

            if (remaining > 0) {
                // Deduct from Balance
                // Note: We are deducting 'remaining' unused credits from the pool.
                // This assumes the pool reflects the sum of all 'CompOffRequest.credits'.
                try {
                    await prisma.leaveBalance.update({
                        where: { employeeId_year: { employeeId: req.employeeId, year: new Date().getFullYear() } },
                        data: {
                            compOff: { decrement: remaining }
                        }
                    });
                } catch (err: any) {
                    if (err.code === 'P2025') {
                        console.warn(`[COMP-OFF] Warning: No leave balance found for employee ${req.employeeId} to deduct lapsed credits.`);
                    } else {
                        throw err;
                    }
                }
            }

            await prisma.compOffRequest.update({
                where: { id: req.id },
                data: { isLapsed: true }
            });
            console.log(`[COMP-OFF] Lapsed request ${req.id} for employee ${req.employeeId}. Removed ${remaining} credits.`);
        }

        // B. Handle Notifications (Expires in 5 Days)
        const fiveDaysFromNow = new Date();
        fiveDaysFromNow.setDate(fiveDaysFromNow.getDate() + 5);

        const expiringRequests = await prisma.compOffRequest.findMany({
            where: {
                status: 'APPROVED',
                isLapsed: false,
                emailSent: false,
                expiryDate: { lte: fiveDaysFromNow, gt: now }
            },
            include: { employee: { include: { user: true } } }
        });

        for (const req of expiringRequests) {
            if (req.credits > req.usedAmount) {
                // Mock Email
                console.log(`[EMAIL] To: ${req.employee.user.email} | Subject: Action Required: Comp-Off Expiring Soon`);
                console.log(`Body: Your Comp-Off earned on ${req.workDate} will expire on ${req.expiryDate}. Please utilize it soon.`);

                await prisma.compOffRequest.update({
                    where: { id: req.id },
                    data: { emailSent: true }
                });
            }
        }
    }

    // 6. Initialize Cron
    static initCronJobs() {
        // Run at 00:00 on day-of-month 1
        cron.schedule('0 0 1 * *', async () => {
            try {
                await this.runMonthlyAccrual();
            } catch (error) {
                console.error('[CRON ERROR] Monthly Accrual Failed:', error);
            }
        });

        // Run Daily at 01:00 for Comp-Off Lapsing
        cron.schedule('0 1 * * *', async () => {
            try {
                await this.processCompOffLapse();
            } catch (error) {
                console.error('[CRON ERROR] Comp-Off Lapse Failed:', error);
            }
        });

        console.log('Cron jobs initialized: Monthly Leave Accrual, Daily Comp-Off Checks');
    }
}
