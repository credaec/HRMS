/*
  Warnings:

  - You are about to drop the column `punchIn` on the `Attendance` table. All the data in the column will be lost.
  - You are about to drop the column `punchOut` on the `Attendance` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "LeaveRequest" ADD COLUMN "attachment" TEXT;

-- CreateTable
CREATE TABLE "AttendanceLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "attendanceId" TEXT NOT NULL,
    "punchIn" DATETIME NOT NULL,
    "punchOut" DATETIME,
    "punchInLoc" TEXT,
    "punchOutLoc" TEXT,
    "coords" TEXT,
    "duration" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AttendanceLog_attendanceId_fkey" FOREIGN KEY ("attendanceId") REFERENCES "Attendance" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LeaveBalance" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "el" REAL NOT NULL DEFAULT 0,
    "cl" REAL NOT NULL DEFAULT 0,
    "sl" REAL NOT NULL DEFAULT 0,
    "compOff" REAL NOT NULL DEFAULT 0,
    "elUsed" REAL NOT NULL DEFAULT 0,
    "clUsed" REAL NOT NULL DEFAULT 0,
    "slUsed" REAL NOT NULL DEFAULT 0,
    "compOffUsed" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LeaveBalance_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CompOffRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "workDate" DATETIME NOT NULL,
    "hoursWorked" REAL NOT NULL,
    "credits" REAL NOT NULL,
    "reason" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "approverId" TEXT,
    "expiryDate" DATETIME,
    "isLapsed" BOOLEAN NOT NULL DEFAULT false,
    "emailSent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CompOffRequest_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Attendance" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "firstPunchIn" DATETIME,
    "lastPunchOut" DATETIME,
    "totalHours" REAL,
    "status" TEXT NOT NULL DEFAULT 'ABSENT',
    "latitude" REAL,
    "longitude" REAL,
    "deviceInfo" TEXT,
    "regularizationStatus" TEXT NOT NULL DEFAULT 'NONE',
    "regularizationReason" TEXT,
    "regularizationDate" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "approverId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Attendance_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Attendance" ("createdAt", "date", "deviceInfo", "employeeId", "id", "latitude", "longitude", "status", "totalHours", "updatedAt") SELECT "createdAt", "date", "deviceInfo", "employeeId", "id", "latitude", "longitude", "status", "totalHours", "updatedAt" FROM "Attendance";
DROP TABLE "Attendance";
ALTER TABLE "new_Attendance" RENAME TO "Attendance";
CREATE UNIQUE INDEX "Attendance_employeeId_date_key" ON "Attendance"("employeeId", "date");
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;

-- CreateIndex
CREATE UNIQUE INDEX "LeaveBalance_employeeId_key" ON "LeaveBalance"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "LeaveBalance_employeeId_year_key" ON "LeaveBalance"("employeeId", "year");
