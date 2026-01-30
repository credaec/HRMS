import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, role, firstName, lastName, employeeCode } = req.body;

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                role: role || 'EMPLOYEE',
                employee: {
                    create: {
                        firstName,
                        lastName,
                        employeeCode,
                        joiningDate: new Date(),
                    }
                }
            }
        });

        res.status(201).json({ message: 'User registered successfully', userId: user.id });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // DEBUG LOGGING
        console.log(`[LOGIN DEBUG] Attempt - Email: '${email}', Password: '${password}'`);


        const user = await prisma.user.findUnique({ where: { email }, include: { employee: true } });
        if (!user) {
            console.log(`[LOGIN DEBUG] User Not Found for email: '${email}'`);
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign(
            { id: user.id, role: user.role, employeeId: user.employee?.id },
            process.env.JWT_SECRET as string,
            { expiresIn: '1d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000
        });

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                name: user.employee ? `${user.employee.firstName} ${user.employee.lastName}` : 'Admin',
                employeeId: user.employee?.id
            }
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const logout = (req: Request, res: Response) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
};

export const getProfile = async (req: any, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            include: { employee: true }
        });
        res.json(user);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
export const verifyPassword = async (req: Request, res: Response) => {
    try {
        const { password } = req.body;
        const userId = (req as any).user?.id;

        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

        res.json({ message: 'Password verified' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
