-- CreateTable
CREATE TABLE "SocraticLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "sessionKey" TEXT NOT NULL,
    "chapter" TEXT NOT NULL,
    "unit" INTEGER NOT NULL DEFAULT 0,
    "topic" TEXT NOT NULL DEFAULT '',
    "messages" TEXT NOT NULL DEFAULT '[]',
    "msgCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SocraticLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AskLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "sessionKey" TEXT NOT NULL,
    "chapter" TEXT NOT NULL,
    "unit" INTEGER NOT NULL DEFAULT 0,
    "section" TEXT NOT NULL DEFAULT '',
    "selectedText" TEXT NOT NULL DEFAULT '',
    "messages" TEXT NOT NULL DEFAULT '[]',
    "msgCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AskLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "SocraticLog_chapter_unit_idx" ON "SocraticLog"("chapter", "unit");

-- CreateIndex
CREATE UNIQUE INDEX "SocraticLog_userId_sessionKey_key" ON "SocraticLog"("userId", "sessionKey");

-- CreateIndex
CREATE INDEX "AskLog_chapter_unit_idx" ON "AskLog"("chapter", "unit");

-- CreateIndex
CREATE UNIQUE INDEX "AskLog_userId_sessionKey_key" ON "AskLog"("userId", "sessionKey");
