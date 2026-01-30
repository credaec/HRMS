"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const email = 'admin@hrms.com';
        const password = yield bcrypt.hash('admin123', 10);
        const existing = yield prisma.user.findUnique({ where: { email } });
        if (!existing) {
            yield prisma.user.create({
                data: {
                    email,
                    password,
                    role: 'SUPER_ADMIN',
                    employee: {
                        create: {
                            firstName: 'Super',
                            lastName: 'Admin',
                            employeeCode: 'ADMIN001',
                            joiningDate: new Date(),
                            status: 'ACTIVE',
                            designation: 'System Administrator',
                            department: 'IT'
                        }
                    }
                }
            });
            console.log('Super Admin created: admin@hrms.com / admin123');
        }
        else {
            console.log('Super Admin already exists');
        }
    });
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}));
