-- CreateTable
CREATE TABLE "Holiday" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isOptional" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_CompOffRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "workDate" DATETIME NOT NULL,
    "hoursWorked" REAL NOT NULL,
    "credits" REAL NOT NULL,
    "usedAmount" REAL NOT NULL DEFAULT 0,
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
INSERT INTO "new_CompOffRequest" ("approverId", "createdAt", "credits", "emailSent", "employeeId", "expiryDate", "hoursWorked", "id", "isLapsed", "reason", "status", "updatedAt", "workDate") SELECT "approverId", "createdAt", "credits", "emailSent", "employeeId", "expiryDate", "hoursWorked", "id", "isLapsed", "reason", "status", "updatedAt", "workDate" FROM "CompOffRequest";
DROP TABLE "CompOffRequest";
ALTER TABLE "new_CompOffRequest" RENAME TO "CompOffRequest";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;

-- CreateIndex
CREATE UNIQUE INDEX "Holiday_date_key" ON "Holiday"("date");
