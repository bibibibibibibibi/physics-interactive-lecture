-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "studentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "className" TEXT,
    "role" TEXT NOT NULL DEFAULT 'student',
    "passwordHash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "chapter" TEXT NOT NULL,
    "unit" INTEGER NOT NULL,
    "batchTitle" TEXT NOT NULL,
    "answers" TEXT NOT NULL,
    "processImages" TEXT NOT NULL DEFAULT '[]',
    "grading" TEXT NOT NULL,
    "score" REAL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Submission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_studentId_key" ON "User"("studentId");

-- CreateIndex
CREATE INDEX "Submission_userId_chapter_unit_idx" ON "Submission"("userId", "chapter", "unit");

-- CreateIndex
CREATE INDEX "Submission_chapter_unit_idx" ON "Submission"("chapter", "unit");
