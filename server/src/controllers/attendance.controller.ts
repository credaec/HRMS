import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getAttendance = async (req: any, res: Response) => {
    try {
        const { employeeId } = req.user;
        // If admin is viewing, might want filter. For now, let's assume "My Attendance" or "Team Attendance"
        // This endpoint will return current user's attendance
        const attendance = await prisma.attendance.findMany({
            where: { employeeId },
            orderBy: { date: 'desc' }
        });
        res.json(attendance);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getTodayStatus = async (req: any, res: Response) => {
    try {
        const { employeeId } = req.user;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const record = await prisma.attendance.findFirst({
            where: {
                employeeId,
                date: today
            }
        });
        res.json(record);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const punchIn = async (req: any, res: Response) => {
    try {
        const { employeeId } = req.user;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const existing = await prisma.attendance.findFirst({
            where: { employeeId, date: today }
        });

        if (existing) {
            return res.status(400).json({ message: 'Already punched in for today' });
        }

        const record = await prisma.attendance.create({
            data: {
                employeeId,
                date: today,
                firstPunchIn: new Date(),
                status: 'PRESENT' // Mark as present initially
            }
        });

        res.json(record);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const punchOut = async (req: any, res: Response) => {
    try {
        const { employeeId } = req.user;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const record = await prisma.attendance.findFirst({
            where: { employeeId, date: today }
        });

        if (!record) {
            return res.status(400).json({ message: 'You have not punched in yet' });
        }

        if (record.lastPunchOut) {
            // For MVP, single punch out. In future, update or allow multiple.
            return res.status(400).json({ message: 'Already punched out today' });
        }

        const now = new Date();
        // Calculate total hours
        const start = new Date(record.firstPunchIn!);
        const diffMs = now.getTime() - start.getTime();
        const hours = diffMs / (1000 * 60 * 60);

        const updated = await prisma.attendance.update({
            where: { id: record.id },
            data: {
                lastPunchOut: now,
                totalHours: parseFloat(hours.toFixed(2)),
                status: hours < 4 ? 'HALF_DAY' : 'PRESENT' // Simple rule
            }
        });

        // Comp-Off Logic
        const dateObj = new Date(record.date);
        const day = dateObj.getDay();
        const isWeekend = day === 0 || day === 6; // Sun or Sat

        const isHoliday = await prisma.holiday.findFirst({
            where: {
                date: record.date
            }
        });

        if ((isWeekend || isHoliday) && hours > 4.5) {
            const credits = hours > 9 ? 1.0 : 0.5;

            // Check if request already exists to avoid duplicates (e.g. if re-punching)
            const existingCompOff = await prisma.compOffRequest.findFirst({
                where: {
                    employeeId,
                    workDate: record.date
                }
            });

            if (!existingCompOff) {
                await prisma.compOffRequest.create({
                    data: {
                        employeeId,
                        workDate: record.date,
                        hoursWorked: parseFloat(hours.toFixed(2)),
                        credits,
                        reason: isHoliday ? `Worked on Holiday: ${isHoliday.name}` : 'Worked on Weekend'
                    }
                });
            }
        }

        res.json(updated);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
