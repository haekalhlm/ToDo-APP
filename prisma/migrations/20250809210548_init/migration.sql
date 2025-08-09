-- CreateEnum
CREATE TYPE "public"."TodoStatus" AS ENUM ('todo', 'in_progress', 'done');

-- CreateTable
CREATE TABLE "public"."todos" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "description" VARCHAR(500),
    "status" "public"."TodoStatus" NOT NULL DEFAULT 'todo',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "todos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "todos_status_idx" ON "public"."todos"("status");

-- CreateIndex
CREATE INDEX "todos_title_idx" ON "public"."todos"("title");

-- CreateIndex
CREATE INDEX "todos_createdAt_idx" ON "public"."todos"("createdAt");
