import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper: Get today's date at 00:00:00 UTC (or consistent midday to avoid timezone issues)
const getTodayDate = () => {
    const today = new Date();
    today.setUTCHours(12, 0, 0, 0);
    return today;
};

// GET /api/v1/attendance/status
export const getStatus = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user.id;
        const employee = await prisma.employee.findUnique({ where: { userId } });

        if (!employee) {
            res.status(404).json({ message: 'Employee profile not found' });
            return;
        }

        const date = getTodayDate();

        const attendance = await prisma.attendance.findUnique({
            where: {
                employeeId_date: {
                    employeeId: employee.id,
                    date: date
                }
            },
            include: {
                logs: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!attendance) {
            res.json({
                status: 'ABSENT',
                clockedIn: false,
                totalHours: 0,
                logs: []
            });
            return;
        }

        // Check if currently clocked in (last log has no punchOut)
        const lastLog = attendance.logs[0];
        const clockedIn = lastLog && !lastLog.punchOut;

        res.json({
            status: attendance.status,
            clockedIn,
            lastPunchIn: lastLog?.punchIn,
            firstPunchIn: attendance.firstPunchIn,
            lastPunchOut: attendance.lastPunchOut,
            totalHours: attendance.totalHours || 0,
            logs: attendance.logs,
            regularizationStatus: attendance.regularizationStatus
        });

    } catch (error) {
        console.error('Error fetching attendance status:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// POST /api/v1/attendance/clock-in
export const clockIn = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user.id;
        const { latitude, longitude, address } = req.body;

        const employee = await prisma.employee.findUnique({ where: { userId } });

        if (!employee) {
            res.status(404).json({ message: 'Employee profile not found' });
            return;
        }

        const date = getTodayDate();

        // Find existing attendance record for today
        let attendance = await prisma.attendance.findUnique({
            where: {
                employeeId_date: {
                    employeeId: employee.id,
                    date: date
                }
            },
            include: { logs: true }
        });

        // Validation: Cannot clock in if already clocked in
        if (attendance) {
            const lastLog = await prisma.attendanceLog.findFirst({
                where: { attendanceId: attendance.id },
                orderBy: { createdAt: 'desc' }
            });

            if (lastLog && !lastLog.punchOut) {
                res.status(400).json({ message: 'Already clocked in' });
                return;
            }
        }

        // Create Attendance record if not exists
        if (!attendance) {
            attendance = await prisma.attendance.create({
                data: {
                    employeeId: employee.id,
                    date: date,
                    status: 'PRESENT',
                    firstPunchIn: new Date(),
                    latitude: latitude,
                    longitude: longitude
                },
                include: { logs: true }
            });
        }

        // Create new Log entry
        const log = await prisma.attendanceLog.create({
            data: {
                attendanceId: attendance.id,
                punchIn: new Date(),
                punchInLoc: address,
                coords: JSON.stringify({ lat: latitude, lng: longitude })
            }
        });

        res.json({ message: 'Clocked in successfully', log });

    } catch (error) {
        console.error('Error in clock-in:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// POST /api/v1/attendance/clock-out
export const clockOut = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user.id;
        const { latitude, longitude, address } = req.body;

        const employee = await prisma.employee.findUnique({ where: { userId } });
        if (!employee) {
            res.status(404).json({ message: 'Employee profile not found' });
            return;
        }

        const date = getTodayDate();

        const attendance = await prisma.attendance.findUnique({
            where: {
                employeeId_date: {
                    employeeId: employee.id,
                    date: date
                }
            }
        });

        if (!attendance) {
            res.status(400).json({ message: 'No attendance record found for today' });
            return;
        }

        // Find the open log
        const lastLog = await prisma.attendanceLog.findFirst({
            where: {
                attendanceId: attendance.id,
                punchOut: null
            },
            orderBy: { createdAt: 'desc' }
        });

        if (!lastLog) {
            res.status(400).json({ message: 'Not clocked in' });
            return;
        }

        const now = new Date();
        const durationMs = now.getTime() - new Date(lastLog.punchIn).getTime();
        const durationHours = durationMs / (1000 * 60 * 60);

        // Update Log
        await prisma.attendanceLog.update({
            where: { id: lastLog.id },
            data: {
                punchOut: now,
                punchOutLoc: address,
                duration: durationHours
            }
        });

        // Update Attendance Total Hours
        const currentTotal = attendance.totalHours || 0;
        await prisma.attendance.update({
            where: { id: attendance.id },
            data: {
                lastPunchOut: now,
                totalHours: currentTotal + durationHours
            }
        });

        res.json({ message: 'Clocked out successfully' });

    } catch (error) {
        console.error('Error in clock-out:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
// GET /api/v1/attendance/summary
export const getMonthlySummary = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user.id;
        const { month, year } = req.query;

        const date = new Date();
        const currentMonth = month ? parseInt(month as string) - 1 : date.getMonth();
        const currentYear = year ? parseInt(year as string) : date.getFullYear();

        // Calculate start and end of the requested month
        const start = new Date(currentYear, currentMonth, 1);
        const end = new Date(currentYear, currentMonth + 1, 0);

        const employee = await prisma.employee.findUnique({ where: { userId } });
        if (!employee) {
            res.status(404).json({ message: 'Employee profile not found' });
            return;
        }

        // Fetch attendance for the range
        const attendanceRecords = await prisma.attendance.findMany({
            where: {
                employeeId: employee.id,
                date: {
                    gte: start,
                    lte: end
                }
            }
        });

        const totalDays = end.getDate();
        const workingDays = attendanceRecords.length;

        // Calculate weekends (Sat/Sun)
        let daysOff = 0;
        for (let d = 1; d <= totalDays; d++) {
            const currentDay = new Date(currentYear, currentMonth, d);
            const dayOfWeek = currentDay.getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) { // 0=Sun, 6=Sat
                daysOff++;
            }
        }

        // Placeholders (can be expanded later with real Leave/Holiday tables)
        const totalHolidays = 0; // Configured to 0 as per accurate system data (no holiday table yet)
        const totalLeaves = 0;
        const totalNoPay = 0;

        res.json({
            totalDays,
            workingDays,
            daysOff,
            totalHolidays,
            totalLeaves,
            totalNoPay,
            month: currentMonth + 1,
            year: currentYear
        });

    } catch (error) {
        console.error('Error fetching monthly summary:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// GET /api/v1/attendance/history
export const getHistory = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user.id;
        const { startDate, endDate } = req.query;

        console.log(`[DEBUG] getHistory called for user ${userId}`);
        console.log(`[DEBUG] Params: startDate=${startDate}, endDate=${endDate}`);

        const employee = await prisma.employee.findUnique({ where: { userId } });
        if (!employee) {
            console.log('[DEBUG] Employee not found');
            res.status(404).json({ message: 'Employee profile not found' });
            return;
        }

        const whereClause: any = {
            employeeId: employee.id
        };

        if (startDate && endDate) {
            // Ensure endDate covers the entire day
            const endOfDay = new Date(endDate as string);
            endOfDay.setUTCHours(23, 59, 59, 999);

            const startDay = new Date(startDate as string);

            console.log(`[DEBUG] Date Range: ${startDay.toISOString()} to ${endOfDay.toISOString()}`);

            whereClause.date = {
                gte: startDay,
                lte: endOfDay
            };
        }

        const logs = await prisma.attendance.findMany({
            where: whereClause,
            orderBy: { date: 'desc' },
            include: { logs: true }
        });

        console.log(`[DEBUG] Found ${logs.length} attendance records`);
        if (logs.length > 0) {
            console.log(`[DEBUG] First record date: ${logs[0].date}`);
        }

        res.json(logs);

    } catch (error) {
        console.error('Error fetching attendance history:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// GET /api/v1/attendance/all-history (Admin/Executive View)
export const getAllAttendance = async (req: Request, res: Response): Promise<void> => {
    try {
        const { startDate, endDate } = req.query;

        const whereClause: any = {};

        if (startDate && endDate) {
            const endOfDay = new Date(endDate as string);
            endOfDay.setUTCHours(23, 59, 59, 999);
            const startDay = new Date(startDate as string);

            whereClause.date = {
                gte: startDay,
                lte: endOfDay
            };
        }

        const logs = await prisma.attendance.findMany({
            where: whereClause,
            orderBy: { date: 'desc' },
            include: {
                logs: true,
                employee: {
                    select: {
                        firstName: true,
                        lastName: true,
                        employeeCode: true,
                        department: true,
                        designation: true
                    }
                }
            }
        });

        res.json(logs);
    } catch (error) {
        console.error('Error fetching all attendance history:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Regularization Request
export const requestRegularization = async (req: Request, res: Response): Promise<void> => {
    try {
        const { attendanceId, reason, newPunchIn, newPunchOut } = req.body;

        // Store technical details in reason field as JSON
        const regularizationData = JSON.stringify({
            reasonText: reason,
            newPunchIn,
            newPunchOut
        });

        await prisma.attendance.update({
            where: { id: attendanceId },
            data: {
                regularizationStatus: 'PENDING',
                regularizationReason: regularizationData,
                regularizationDate: new Date()
            }
        });

        res.json({ message: 'Regularization requested successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Pending Requests (Manager View)
export const getPendingRegularizations = async (req: Request, res: Response): Promise<void> => {
    try {
        // In a real app, filter by manager's team. For now, fetch all pending.
        const requests = await prisma.attendance.findMany({
            where: { regularizationStatus: 'PENDING' },
            include: { employee: true },
            orderBy: { date: 'desc' }
        });

        // Parse reason JSON for frontend
        const formatted = requests.map(r => {
            let details = {};
            try {
                details = JSON.parse(r.regularizationReason || '{}');
            } catch (e) {
                details = { reasonText: r.regularizationReason };
            }
            return { ...r, ...details };
        });

        res.json(formatted);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Approve Regularization
export const approveRegularization = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const approverId = (req as any).user.id; // Manager ID

        const record = await prisma.attendance.findUnique({ where: { id } });
        if (!record) {
            res.status(404).json({ message: 'Record not found' });
            return;
        }

        let changes: any = {
            regularizationStatus: 'APPROVED',
            approverId,
            status: 'PRESENT' // Auto-mark as present
        };

        // Apply Time Changes
        if (record.regularizationReason) {
            try {
                const { newPunchIn, newPunchOut } = JSON.parse(record.regularizationReason);

                let firstPunchIn = record.firstPunchIn;
                let lastPunchOut = record.lastPunchOut;

                if (newPunchIn) {
                    // Combine record date with new time
                    const [hours, minutes] = newPunchIn.split(':');
                    const date = new Date(record.date);
                    date.setHours(parseInt(hours), parseInt(minutes), 0);
                    firstPunchIn = date;
                    changes.firstPunchIn = firstPunchIn;
                }

                if (newPunchOut) {
                    const [hours, minutes] = newPunchOut.split(':');
                    const date = new Date(record.date);
                    date.setHours(parseInt(hours), parseInt(minutes), 0);
                    lastPunchOut = date;
                    changes.lastPunchOut = lastPunchOut;
                }

                // Recalculate Hours
                if (firstPunchIn && lastPunchOut) {
                    const diffMs = new Date(lastPunchOut).getTime() - new Date(firstPunchIn).getTime();
                    changes.totalHours = diffMs / (1000 * 60 * 60);
                }

            } catch (e) {
                console.error("Failed to parse regularization reason", e);
            }
        }

        await prisma.attendance.update({
            where: { id },
            data: changes
        });

        res.json({ message: 'Regularization approved and attendance updated' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Reject Regularization
export const rejectRegularization = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        await prisma.attendance.update({
            where: { id },
            data: { regularizationStatus: 'REJECTED' }
        });
        res.json({ message: 'Regularization rejected' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
