import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getDashboardStats = async (req: any, res: Response) => {
    try {
        const { role, employeeId } = req.user;

        // Quick Stats
        // Active Employees today (punched in)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Filter logic based on role
        let employeeCountFilter = {};
        let attendanceFilter: any = { date: today };
        let pendingLeaveFilter: any = { status: 'PENDING' };

        if (role === 'MANAGER') {
            const team = await prisma.employee.findMany({ where: { managerId: employeeId }, select: { id: true } });
            const teamIds = team.map(e => e.id);

            employeeCountFilter = { managerId: employeeId };
            attendanceFilter = { date: today, employeeId: { in: teamIds } };
            pendingLeaveFilter = { status: 'PENDING', employeeId: { in: teamIds } };
        }

        const totalEmployees = await prisma.employee.count({ where: employeeCountFilter });

        const presentToday = await prisma.attendance.count({
            where: attendanceFilter
        });

        // Pending Leaves
        const pendingLeaves = await prisma.leaveRequest.count({
            where: pendingLeaveFilter
        });

        // Recent Activities (Leave requests creation)
        const recentActivities = await prisma.leaveRequest.findMany({
            take: 5,
            where: role === 'MANAGER' ? pendingLeaveFilter : {},
            orderBy: { createdAt: 'desc' },
            include: { employee: { select: { firstName: true, lastName: true } } }
        });

        // Employee specific stats
        let myPendingLeaves = 0;
        if (role === 'EMPLOYEE') {
            myPendingLeaves = await prisma.leaveRequest.count({
                where: { employeeId, status: 'PENDING' }
            });
        }

        res.json({
            totalEmployees,
            presentToday,
            pendingLeaves,
            recentActivities,
            myPendingLeaves
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getCompanyDailyStats = async (req: Request, res: Response) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 1. Unique employees clocked in today
        const activeToday = await prisma.attendance.count({
            where: {
                date: {
                    gte: today,
                    lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
                },
                // status: { in: ['PRESENT', 'HALF_DAY'] } // Optional: strict status check
            }
        });

        // 2. Employees on approved leave today
        const onLeaveToday = await prisma.leaveRequest.count({
            where: {
                status: 'APPROVED',
                startDate: { lte: new Date() },
                endDate: { gte: today }
            }
        });

        res.json({
            activeToday,
            onLeaveToday
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
