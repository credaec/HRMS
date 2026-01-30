
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDesignations = async (req: Request, res: Response) => {
    try {
        const designations = await prisma.designation.findMany({
            include: { _count: { select: { employees: true } } },
            orderBy: { level: 'desc' }
        });
        res.json(designations);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching designations' });
    }
};

export const createDesignation = async (req: Request, res: Response) => {
    try {
        const { name, level } = req.body;
        const designation = await prisma.designation.create({
            data: { name, level: parseInt(level) }
        });
        res.json(designation);
    } catch (error) {
        res.status(500).json({ message: 'Error creating designation' });
    }
};

export const updateDesignation = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, level } = req.body;
        const designation = await prisma.designation.update({
            where: { id },
            data: { name, level: parseInt(level) }
        });
        res.json(designation);
    } catch (error) {
        res.status(500).json({ message: 'Error updating designation' });
    }
};

export const deleteDesignation = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.designation.delete({ where: { id } });
        res.json({ message: 'Designation deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting designation' });
    }
};
