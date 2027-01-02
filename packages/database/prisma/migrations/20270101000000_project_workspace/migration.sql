CREATE TABLE "ProjectWorkspace" (
    "projectId" TEXT PRIMARY KEY REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "favorite" BOOLEAN NOT NULL DEFAULT false,
    "seenAt" TIMESTAMP(3)
);
