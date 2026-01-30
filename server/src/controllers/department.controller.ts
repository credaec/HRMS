
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDepartments = async (req: Request, res: Response) => {
    try {
        const departments = await prisma.department.findMany({
            include: { _count: { select: { employees: true } } }
        });
        res.json(departments);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching departments' });
    }
};

export const createDepartment = async (req: Request, res: Response) => {
    try {
        const { name, code, headId } = req.body;
        const department = await prisma.department.create({
            data: { name, code, headId }
        });
        res.json(department);
    } catch (error) {
        res.status(500).json({ message: 'Error creating department' });
    }
};

export const updateDepartment = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, code, headId } = req.body;
        const department = await prisma.department.update({
            where: { id },
            data: { name, code, headId }
        });
        res.json(department);
    } catch (error) {
        res.status(500).json({ message: 'Error updating department' });
    }
};

export const deleteDepartment = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.department.delete({ where: { id } });
        res.json({ message: 'Department deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting department' });
    }
};
