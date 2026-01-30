import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// Apply for Leave
export const applyLeave = async (req: any, res: Response) => {
    try {
        const { employeeId } = req.user;
        const { leaveType, startDate, endDate, reason, attachment } = req.body;

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (end < start) {
            return res.status(400).json({ message: 'End date cannot be before start date' });
        }

        const diffTime = Math.abs(end.getTime() - start.getTime());
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 for inclusive

        // Use Rule Engine for Validation
        const { LeaveRuleEngine } = require('../services/leave-rule.engine');
        await LeaveRuleEngine.validateLeaveRequest(employeeId, leaveType, start, end, days);

        // Transaction for Comp-Off FIFO
        await prisma.$transaction(async (tx: any) => {
            if (leaveType === 'COMP_OFF') {
                // FIFO Logic
                const availableRequests = await tx.compOffRequest.findMany({
                    where: {
                        employeeId,
                        status: 'APPROVED',
                        isLapsed: false,
                        credits: { gt: tx.compOffRequest.fields.usedAmount } // credits > usedAmount logic not directly supported in where clause easily with prisma < 5 in some variations but check
                        // Actually prisma filtering by field comparison is 'where: { credits: { gt: db.compOffRequest.fields.usedAmount } }' ? No.
                        // Fetch relevant and filter in JS if needed or raw query.
                        // Primitives: just fetch all Approved and filter in JS.
                    },
                    orderBy: { expiryDate: 'asc' }
                });

                // Filter strictly where credits > usedAmount (Prisma limitation bypass)
                const validRequests = availableRequests.filter((r: any) => r.credits > r.usedAmount);

                // Check total available
                const totalAvailable = validRequests.reduce((sum: number, r: any) => sum + (r.credits - r.usedAmount), 0);
                if (totalAvailable < days) {
                    throw new Error(`Insufficient Comp-Off Balance. Available: ${totalAvailable}, Requested: ${days}`);
                }

                let remainingToDeduct = days;
                for (const req of validRequests) {
                    if (remainingToDeduct <= 0) break;

                    const availableOnThis = req.credits - req.usedAmount;
                    const deduct = Math.min(remainingToDeduct, availableOnThis);

                    await tx.compOffRequest.update({
                        where: { id: req.id },
                        data: { usedAmount: { increment: deduct } }
                    });

                    remainingToDeduct -= deduct;
                }
            }

            const leaveRequest = await tx.leaveRequest.create({
                data: {
                    employeeId,
                    leaveType,
                    startDate: start,
                    endDate: end,
                    days,
                    reason,
                    attachment,
                    status: 'PENDING'
                }
            });

            const currentYear = start.getFullYear();
            if (['EL', 'CL', 'SL', 'COMP_OFF'].includes(leaveType)) {
                await tx.leaveBalance.update({
                    where: { employeeId_year: { employeeId, year: currentYear } },
                    data: {
                        [leaveType === 'COMP_OFF' ? 'compOffUsed' : leaveType.toLowerCase() + 'Used']: { increment: days }
                    }
                });
            }

            return leaveRequest;
        });

        res.status(201).json({ message: 'Leave Applied Successfully' });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

// Get Leave Balance
export const getLeaveBalance = async (req: any, res: Response) => {
    try {
        const { employeeId } = req.user;
        const currentYear = new Date().getFullYear();
        const balance = await prisma.leaveBalance.findUnique({
            where: { employeeId_year: { employeeId, year: currentYear } }
        });

        // If no balance record, return 0s (for probationers viewing first time)
        res.json(balance || { el: 0, cl: 0, sl: 0, compOff: 0, elUsed: 0, clUsed: 0, slUsed: 0, compOffUsed: 0, year: currentYear });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get My Leaves
export const getMyLeaves = async (req: any, res: Response) => {
    try {
        const { employeeId } = req.user;
        const leaves = await prisma.leaveRequest.findMany({
            where: { employeeId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(leaves);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get Pending Leaves (Manager/Admin View)
export const getPendingLeaves = async (req: any, res: Response) => {
    try {
        // In real app, filter by team. For MVP, all pending for Admins/Managers.
        const leaves = await prisma.leaveRequest.findMany({
            where: { status: 'PENDING' },
            orderBy: { createdAt: 'asc' },
            include: {
                employee: {
                    select: { firstName: true, lastName: true, employeeCode: true }
                }
            }
        });
        res.json(leaves);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Leaves (Executive View)
export const getAllLeaves = async (req: any, res: Response) => {
    try {
        const leaves = await prisma.leaveRequest.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                employee: {
                    select: { firstName: true, lastName: true, employeeCode: true, department: true }
                }
            }
        });
        res.json(leaves);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Approve/Reject Leave
export const updateLeaveStatus = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const { status, rejectionReason } = req.body; // status: APPROVED | REJECTED
        const { id: approverId } = req.user;

        const leave = await prisma.leaveRequest.update({
            where: { id },
            data: {
                status,
                approverId,
                rejectionReason: status === 'REJECTED' ? rejectionReason : null
            }
        });

        res.json(leave);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// --- COMP OFF CONTROLLERS ---

// Get Comp Off Requests (For Manager)
export const getCompOffRequests = async (req: any, res: Response) => {
    try {
        const requests = await prisma.compOffRequest.findMany({
            where: { status: 'PENDING' },
            include: {
                employee: {
                    select: { firstName: true, lastName: true, employeeCode: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(requests);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Approve Comp Off (Manager)
export const approveCompOff = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // APPROVED | REJECTED
        const { id: approverId } = req.user;

        const compOff = await prisma.compOffRequest.findUnique({ where: { id } });
        if (!compOff) return res.status(404).json({ message: 'Request not found' });

        if (status === 'APPROVED') {
            const expiryDate = new Date();
            expiryDate.setDate(expiryDate.getDate() + 90);

            await prisma.$transaction([
                prisma.compOffRequest.update({
                    where: { id },
                    data: {
                        status: 'APPROVED',
                        approverId,
                        expiryDate
                    }
                }),
                prisma.leaveBalance.update({
                    where: { employeeId_year: { employeeId: compOff.employeeId, year: new Date().getFullYear() } },
                    data: {
                        compOff: { increment: compOff.credits }
                    }
                })
            ]);
        } else {
            await prisma.compOffRequest.update({
                where: { id },
                data: { status: 'REJECTED', approverId }
            });
        }

        res.json({ message: `Comp-Off Request ${status}` });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get My Comp-Off History
export const getMyCompOffs = async (req: any, res: Response) => {
    try {
        const { employeeId } = req.user;
        const compOffs = await prisma.compOffRequest.findMany({
            where: { employeeId },
            orderBy: { workDate: 'desc' }
        });
        res.json(compOffs);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
