ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "studentCode" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Student_studentCode_key" ON "Student"("studentCode");
CREATE INDEX IF NOT EXISTS "Student_studentCode_idx" ON "Student"("studentCode");
