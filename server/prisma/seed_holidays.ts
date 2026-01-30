import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    const holidays = [
        { date: new Date('2025-01-26'), name: 'Republic Day', description: 'National Holiday' },
        { date: new Date('2025-08-15'), name: 'Independence Day', description: 'National Holiday' },
        { date: new Date('2025-10-02'), name: 'Gandhi Jayanti', description: 'National Holiday' },
        { date: new Date('2025-12-25'), name: 'Christmas', description: 'Religious Holiday' },
        { date: new Date('2025-01-01'), name: 'New Year', description: 'New Year Day' },
        // Adding today as a holiday for testing comp-off generation locally if needed
        // You can remove this in production
        // { date: new Date(), name: 'Test Holiday', description: 'For Testing' } 
    ];

    for (const h of holidays) {
        // Set time to 00:00:00 to match how we might store dates (if we ignore time)
        // Prisma DateTime stores full ISO. Usually we should normalize dates to UTC or midnight.
        // Attendance controller checks `record.date`.
        // Let's ensure these are stored sensibly.
        h.date.setUTCHours(0, 0, 0, 0);

        await prisma.holiday.upsert({
            where: { date: h.date },
            update: {},
            create: h
        });
    }
    console.log('Holidays seeded');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
