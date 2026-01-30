import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import bcrypt from 'bcryptjs';

export const getEmployees = async (req: Request, res: Response) => {
    try {
        const { status } = req.query;
        const where: any = {};

        if (status) {
            where.status = status;
        }

        const employees = await prisma.employee.findMany({
            where,
            include: {
                user: {
                    select: { email: true, role: true }
                },
                departmentRel: true, // Include department details
                designationRel: true // Include designation details
            },
            orderBy: { joiningDate: 'desc' }
        });
        res.json(employees);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getEmployeeById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const employee = await prisma.employee.findUnique({
            where: { id },
            include: {
                user: { select: { email: true, role: true } },
                manager: { select: { firstName: true, lastName: true, designation: true } },
                subordinates: { select: { firstName: true, lastName: true, designation: true, profilePicture: true } },
                departmentRel: true,
                designationRel: true,
                dependents: true,
                qualifications: true,
                experience: true,
                bankDetails: true,
                emergencyContact: true,
                documents: true,
                salaryStructure: true
            }
        });
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        res.json(employee);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createEmployee = async (req: Request, res: Response) => {
    try {
        const {
            email, password, role,
            firstName, lastName, employeeCode,
            department, designation, joiningDate,
            gender, phone, address
        } = req.body;

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) return res.status(400).json({ message: 'Email already in use' });

        const existingCode = await prisma.employee.findUnique({ where: { employeeCode } });
        if (existingCode) return res.status(400).json({ message: 'Employee Code already exists' });

        const hashedPassword = await bcrypt.hash(password || 'welcome123', 10);

        const result = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    role: role || 'EMPLOYEE',
                }
            });

            const employee = await tx.employee.create({
                data: {
                    userId: user.id,
                    firstName,
                    lastName,
                    employeeCode,
                    department,
                    designation,
                    joiningDate: new Date(joiningDate),
                    status: 'PROBATION',
                    gender,
                    phone,
                    address
                }
            });

            // Initialize Salary Structure with defaults (can be updated later)
            await tx.salaryStructure.create({
                data: {
                    employeeId: employee.id,
                    basic: 0,
                    hra: 0,
                    conveyance: 0,
                    specialAllowance: 0,
                    otherAllowance: 0
                }
            });

            return employee;
        });

        res.status(201).json(result);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateEmployee = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const data = req.body;

        // Separate User fields from Employee fields if needed
        // For now assume direct employee updates
        // Check if status is transitioning from PROBATION to ACTIVE
        const currentEmp = await prisma.employee.findUnique({ where: { id } });
        const isConfirming = currentEmp?.status === 'PROBATION' && (data.status === 'ACTIVE' || data.status === 'CONFIRMED');

        const employee = await prisma.employee.update({
            where: { id },
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                department: data.department,
                designation: data.designation,
                status: data.status,
                phone: data.phone,
                address: data.address
            }
        });

        if (isConfirming) {
            const { LeaveRuleEngine } = require('../services/leave-rule.engine');
            await LeaveRuleEngine.onConfirmation(id);
        }

        res.json(employee);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get Current Profile
export const getProfile = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const employee = await prisma.employee.findUnique({
            where: { userId },
            include: {
                user: { select: { email: true, role: true } },
                dependents: true,
                qualifications: true,
                experience: true,
                bankDetails: true,
                emergencyContact: true,
                documents: true,
                manager: { select: { firstName: true, lastName: true, designation: true } },
                subordinates: { select: { firstName: true, lastName: true, designation: true, profilePicture: true } }
            }
        });
        if (!employee) return res.status(404).json({ message: 'Profile not found' });
        res.json(employee);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// ... (existing updateProfile, updateAvatar methods) ...

// --- Dependents, Quals, Exp ... (Keep existing)

export const updateBankDetails = async (req: Request, res: Response) => {
    try {
        const currentUser = (req as any).user;
        let targetEmployeeId;

        if (['SUPER_ADMIN', 'HR_ADMIN'].includes(currentUser.role) && req.body.employeeId) {
            targetEmployeeId = req.body.employeeId;
        } else {
            const employee = await prisma.employee.findUnique({ where: { userId: currentUser.id } });
            if (!employee) return res.status(404).json({ message: 'Employee not found' });
            targetEmployeeId = employee.id;
        }

        const bankDetails = await prisma.bankDetails.upsert({
            where: { employeeId: targetEmployeeId },
            update: req.body,
            create: { ...req.body, employeeId: targetEmployeeId }
        });
        res.json(bankDetails);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateEmergencyContact = async (req: Request, res: Response) => {
    try {
        const currentUser = (req as any).user;
        let targetEmployeeId;

        if (['SUPER_ADMIN', 'HR_ADMIN'].includes(currentUser.role) && req.body.employeeId) {
            targetEmployeeId = req.body.employeeId;
        } else {
            const employee = await prisma.employee.findUnique({ where: { userId: currentUser.id } });
            if (!employee) return res.status(404).json({ message: 'Employee not found' });
            targetEmployeeId = employee.id;
        }

        const contact = await prisma.emergencyContact.upsert({
            where: { employeeId: targetEmployeeId },
            update: req.body,
            create: { ...req.body, employeeId: targetEmployeeId }
        });
        res.json(contact);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Update Current Profile
export const updateProfile = async (req: Request, res: Response) => {
    try {
        const currentUser = (req as any).user;
        const data = req.body;
        let whereClause;

        // If Admin and ID is provided in params (e.g. /employees/:id) or body, use that
        // Note: The route might be /employees/me or /employees/:id.
        // We assume this controller is used for generic updates.
        // For simplicity, let's look at req.params.id if it exists, otherwise fallback to user.id
        // But original code used `updateProfile` on `userId`.
        // We will switch to finding employee first.

        let targetEmployeeId;
        if (['SUPER_ADMIN', 'HR_ADMIN'].includes(currentUser.role) && req.params.id) {
            targetEmployeeId = req.params.id;
        } else {
            const employee = await prisma.employee.findUnique({ where: { userId: currentUser.id } });
            if (!employee) return res.status(404).json({ message: 'Employee not found' });
            targetEmployeeId = employee.id;
        }

        const employee = await prisma.employee.update({
            where: { id: targetEmployeeId },
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                middleName: data.middleName,
                gender: data.gender,
                dob: data.dob ? new Date(data.dob) : undefined,
                bloodGroup: data.bloodGroup,
                maritalStatus: data.maritalStatus,
                marriageDate: data.marriageDate ? new Date(data.marriageDate) : null,
                nationality: data.nationality,
                personalEmail: data.personalEmail,
                phone: data.phone,
                address: data.address,
            }
        });

        res.json(employee);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Update Avatar
export const updateAvatar = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;

        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const avatarUrl = `/uploads/${req.file.filename}`;

        const employee = await prisma.employee.update({
            where: { userId },
            data: {
                profilePicture: avatarUrl
            }
        });

        res.json({ message: 'Avatar updated', avatar: avatarUrl, employee });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// --- Dependents ---
export const addDependent = async (req: Request, res: Response) => {
    try {
        const currentUser = (req as any).user;
        let targetEmployeeId;

        if (['SUPER_ADMIN', 'HR_ADMIN'].includes(currentUser.role) && req.body.employeeId) {
            targetEmployeeId = req.body.employeeId;
        } else {
            const employee = await prisma.employee.findUnique({ where: { userId: currentUser.id } });
            if (!employee) return res.status(404).json({ message: 'Employee not found' });
            targetEmployeeId = employee.id;
        }

        const dependent = await prisma.dependent.create({
            data: {
                ...req.body,
                employeeId: targetEmployeeId,
                dob: req.body.dob ? new Date(req.body.dob) : null
            }
        });
        res.json(dependent);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteDependent = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.dependent.delete({ where: { id } });
        res.json({ message: 'Dependent removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// --- Qualifications ---
export const addQualification = async (req: Request, res: Response) => {
    try {
        const currentUser = (req as any).user;
        let targetEmployeeId;

        if (['SUPER_ADMIN', 'HR_ADMIN'].includes(currentUser.role) && req.body.employeeId) {
            targetEmployeeId = req.body.employeeId;
        } else {
            const employee = await prisma.employee.findUnique({ where: { userId: currentUser.id } });
            if (!employee) return res.status(404).json({ message: 'Employee not found' });
            targetEmployeeId = employee.id;
        }

        const qualification = await prisma.qualification.create({
            data: {
                ...req.body,
                employeeId: targetEmployeeId,
                yearOfPassing: parseInt(req.body.yearOfPassing)
            }
        });
        res.json(qualification);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteQualification = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.qualification.delete({ where: { id } });
        res.json({ message: 'Qualification removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// --- Experience ---
export const addExperience = async (req: Request, res: Response) => {
    try {
        const currentUser = (req as any).user;
        let targetEmployeeId;

        if (['SUPER_ADMIN', 'HR_ADMIN'].includes(currentUser.role) && req.body.employeeId) {
            targetEmployeeId = req.body.employeeId;
        } else {
            const employee = await prisma.employee.findUnique({ where: { userId: currentUser.id } });
            if (!employee) return res.status(404).json({ message: 'Employee not found' });
            targetEmployeeId = employee.id;
        }

        const experience = await prisma.experience.create({
            data: {
                ...req.body,
                employeeId: targetEmployeeId,
                startDate: new Date(req.body.startDate),
                endDate: req.body.endDate ? new Date(req.body.endDate) : null
            }
        });
        res.json(experience);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteExperience = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.experience.delete({ where: { id } });
        res.json({ message: 'Experience removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
// --- Documents ---
export const addDocument = async (req: Request, res: Response) => {
    try {
        const currentUser = (req as any).user;
        let targetEmployeeId;

        if (['SUPER_ADMIN', 'HR_ADMIN'].includes(currentUser.role) && req.body.employeeId) {
            targetEmployeeId = req.body.employeeId;
        } else {
            const employee = await prisma.employee.findUnique({ where: { userId: currentUser.id } });
            if (!employee) return res.status(404).json({ message: 'Employee not found' });
            targetEmployeeId = employee.id;
        }

        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

        const { title } = req.body;
        const url = `/uploads/${req.file.filename}`;
        const type = req.file.mimetype.split('/')[1].toUpperCase(); // e.g. PDF, PNG

        const document = await prisma.document.create({
            data: {
                employeeId: targetEmployeeId,
                title: title || req.file.originalname,
                type: type,
                url: url
            }
        });
        res.json(document);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteDocument = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.document.delete({ where: { id } });
        // Optional: Delete file from disk using fs.unlink
        res.json({ message: 'Document removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// --- Onboarding Dashboard Stats ---
export const getOnboardingStats = async (req: Request, res: Response) => {
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const newHiresCount = await prisma.employee.count({
            where: {
                joiningDate: {
                    gte: thirtyDaysAgo
                }
            }
        });

        const probationCount = await prisma.employee.count({
            where: {
                status: 'PROBATION'
            }
        });

        const activeCount = await prisma.employee.count({
            where: {
                status: 'ACTIVE'
            }
        });

        // Get recent hires list
        const recentHires = await prisma.employee.findMany({
            where: {
                joiningDate: {
                    gte: thirtyDaysAgo
                }
            },
            take: 5,
            orderBy: {
                joiningDate: 'desc'
            },
            include: {
                departmentRel: true,
                designationRel: true
            }
        });

        // Pending Documents logic (Example: Employees in Probation with < 2 documents)
        const pendingDocsEmployees = await prisma.employee.findMany({
            where: {
                status: 'PROBATION',
                documents: {
                    none: {}
                }
            },
            take: 5,
            select: {
                id: true,
                firstName: true,
                lastName: true,
                joiningDate: true,
                departmentRel: { select: { name: true } }
            }
        });

        res.json({
            newHiresCount,
            probationCount,
            activeCount,
            recentHires,
            pendingDocsEmployees
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
export const getUpcomingEvents = async (req: Request, res: Response) => {
    try {
        const today = new Date();
        const nextMonth = new Date();
        nextMonth.setDate(today.getDate() + 30);

        const holidays = await prisma.holiday.findMany({
            where: {
                date: {
                    gte: today,
                    lte: nextMonth
                }
            },
            orderBy: { date: 'asc' }
        });

        const employees = await prisma.employee.findMany({
            where: { status: 'ACTIVE' },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                dob: true,
                departmentRel: { select: { name: true } }
            }
        });

        const birthdays = employees.filter(emp => {
            if (!emp.dob) return false;
            const dob = new Date(emp.dob);
            const thisYearBirthday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
            if (thisYearBirthday < today) {
                thisYearBirthday.setFullYear(today.getFullYear() + 1);
            }
            return thisYearBirthday >= today && thisYearBirthday <= nextMonth;
        }).map(emp => ({
            type: 'BIRTHDAY',
            date: new Date(today.getFullYear(), new Date(emp.dob!).getMonth(), new Date(emp.dob!).getDate()),
            title: `Birthday: ${emp.firstName} ${emp.lastName}`,
            description: emp.departmentRel?.name || ''
        }));

        const events = [
            ...holidays.map(h => ({ type: 'HOLIDAY', date: h.date, title: h.name, description: h.description })),
            ...birthdays
        ].sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());

        res.json(events);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
