import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import path from 'path';
import fs from 'fs';

// Upload Document
export const uploadDocument = async (req: any, res: Response) => {
    try {
        const { employeeId, title, type } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const document = await prisma.document.create({
            data: {
                employeeId,
                title,
                type: type || 'FILE',
                url: `/uploads/${file.filename}`
            }
        });

        res.status(201).json(document);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get Documents for Employee
export const getDocuments = async (req: Request, res: Response) => {
    try {
        const { employeeId } = req.params;
        const documents = await prisma.document.findMany({
            where: { employeeId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(documents);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Document
export const deleteDocument = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const document = await prisma.document.findUnique({ where: { id } });

        if (!document) return res.status(404).json({ message: 'Document not found' });

        // Delete file from disk
        const filePath = path.join(__dirname, '../../', document.url);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await prisma.document.delete({ where: { id } });
        res.json({ message: 'Document deleted' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
