-- A2OJ Seasonal Engine & Instant Lesson Generator
-- Migration ID: 2026-12-24T0000_seasonal_lesson_generator
-- Provider: PostgreSQL (prisma/migrations/migration_lock.toml = postgresql)
--
-- Additive only: CREATE TABLE + CREATE INDEX + ADD CONSTRAINT.
-- Không DROP / RENAME / UPDATE / DELETE dữ liệu hiện có.
-- Rollback: DROP TABLE "LessonHiddenTest"; DROP TABLE "LessonDraft"; DROP TABLE "SeasonalEvent";
--           sau đó bỏ 2 dòng relation trên User/Problem trong schema.

-- ── Bước 1: SeasonalEvent (không có FK tới bảng hiện có) ──
CREATE TABLE "SeasonalEvent" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
    "ruleType" TEXT NOT NULL DEFAULT 'DATE_RANGE',
    "startMonth" INTEGER,
    "startDay" INTEGER,
    "endMonth" INTEGER,
    "endDay" INTEGER,
    "startAt" TIMESTAMP(3),
    "endAt" TIMESTAMP(3),
    "themeId" TEXT NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SeasonalEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SeasonalEvent_eventId_key" ON "SeasonalEvent"("eventId");

-- ── Bước 2: LessonDraft (FK tới User và Problem; không thêm cột vào bảng cũ) ──
CREATE TABLE "LessonDraft" (
    "id" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "language" "Language" NOT NULL DEFAULT 'CPP',
    "difficulty" "Difficulty",
    "mode" TEXT NOT NULL DEFAULT 'QUICK',
    "generationMethod" TEXT NOT NULL DEFAULT 'TEMPLATE',
    "provider" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "validationStatus" TEXT NOT NULL DEFAULT 'UNVERIFIED',
    "content" TEXT NOT NULL,
    "validationReport" TEXT,
    "problemId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "LessonDraft_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LessonDraft_problemId_key" ON "LessonDraft"("problemId");
CREATE INDEX "LessonDraft_authorId_createdAt_idx" ON "LessonDraft"("authorId", "createdAt");

ALTER TABLE "LessonDraft" ADD CONSTRAINT "LessonDraft_authorId_fkey"
    FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LessonDraft" ADD CONSTRAINT "LessonDraft_problemId_fkey"
    FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Bước 3: LessonHiddenTest (tách vật lý để chống lộ hidden tests) ──
CREATE TABLE "LessonHiddenTest" (
    "id" TEXT NOT NULL,
    "draftId" TEXT NOT NULL,
    "input" TEXT NOT NULL,
    "output" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'random',
    "points" INTEGER NOT NULL DEFAULT 100,
    "order" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "LessonHiddenTest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "LessonHiddenTest_draftId_order_idx" ON "LessonHiddenTest"("draftId", "order");

ALTER TABLE "LessonHiddenTest" ADD CONSTRAINT "LessonHiddenTest_draftId_fkey"
    FOREIGN KEY ("draftId") REFERENCES "LessonDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;
