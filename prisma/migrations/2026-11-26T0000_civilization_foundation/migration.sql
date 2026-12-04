-- A2 Kingdom Phase 3A — Civilization Foundation
-- Migration ID: 2026-11-26T0000_civilization_foundation
-- Baseline: PHASE3A-SCHEMA-BASELINE-001 (FROZEN 2026-11-26)
-- Status: CREATED — NOT APPLIED. This file has not been deployed to any database.
-- Provider: PostgreSQL (prisma/migrations/migration_lock.toml = postgresql)
--
-- Additive only: ADD COLUMN (with default or nullable) + CREATE TABLE.
-- No DROP, no RENAME, no UPDATE/DELETE of existing data.
--
-- ── Bước 1: WorldBase — 2 cột mới (độc lập, không phụ thuộc bảng mới) ──
-- Row cũ: activeResearchType = 'WORLD' (do DEFAULT backfill),
--         activeResearchStartedAt = NULL (không tự suy diễn giá trị).
ALTER TABLE "WorldBase" ADD COLUMN "activeResearchType" TEXT NOT NULL DEFAULT 'WORLD';
ALTER TABLE "WorldBase" ADD COLUMN "activeResearchStartedAt" TIMESTAMP(3);

-- ── Bước 2: PlayerCivilization (1-1 với User; FK Cascade) ──
CREATE TABLE "PlayerCivilization" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "civilizationId" TEXT NOT NULL,
    "civilizationLevel" INTEGER NOT NULL DEFAULT 1,
    "selectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PlayerCivilization_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PlayerCivilization_userId_key" ON "PlayerCivilization"("userId");

ALTER TABLE "PlayerCivilization" ADD CONSTRAINT "PlayerCivilization_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Bước 3: CivilizationResearch (1-N với User; unique userId+techKey) ──
CREATE TABLE "CivilizationResearch" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "techKey" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 0,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CivilizationResearch_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CivilizationResearch_userId_techKey_key"
    ON "CivilizationResearch"("userId", "techKey");

ALTER TABLE "CivilizationResearch" ADD CONSTRAINT "CivilizationResearch_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Bước 4: CivilizationMilestoneProgress (1-N với User; unique userId+stageId) ──
CREATE TABLE "CivilizationMilestoneProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "stageId" TEXT NOT NULL,
    "achievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rewardGranted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CivilizationMilestoneProgress_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CivilizationMilestoneProgress_userId_stageId_key"
    ON "CivilizationMilestoneProgress"("userId", "stageId");

ALTER TABLE "CivilizationMilestoneProgress" ADD CONSTRAINT "CivilizationMilestoneProgress_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
