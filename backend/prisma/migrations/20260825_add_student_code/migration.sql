-- AlterTable
ALTER TABLE "Student" ADD COLUMN "studentCode" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Student_studentCode_key" ON "Student"("studentCode");

-- CreateIndex
CREATE INDEX "Student_studentCode_idx" ON "Student"("studentCode");
