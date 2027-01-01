CREATE TYPE "TemplateKind" AS ENUM ('section', 'page');

CREATE TABLE "SavedTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ownerId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "kind" "TemplateKind" NOT NULL,
    "title" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE INDEX "SavedTemplate_ownerId_kind_updatedAt_idx"
    ON "SavedTemplate"("ownerId", "kind", "updatedAt" DESC);
