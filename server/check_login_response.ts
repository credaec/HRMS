
import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function checkLogin() {
    try {
        // 1. Reset password to ensure we know it
        const hashedPassword = await bcrypt.hash('admin', 10);
        await prisma.user.update({
            where: { email: 'admin@hrms.com' },
            data: { password: hashedPassword }
        });
        console.log('Password reset to "admin"');

        // 2. Try login
        const res = await axios.post('http://localhost:3000/api/v1/auth/login', {
            email: 'admin@hrms.com',
            password: 'admin'
        });
        console.log('Login Response User:', JSON.stringify(res.data.user, null, 2));
    } catch (e: any) {
        console.error('Login Failed:', e.response ? e.response.data : e.message);
    } finally {
        await prisma.$disconnect();
    }
}

checkLogin();
