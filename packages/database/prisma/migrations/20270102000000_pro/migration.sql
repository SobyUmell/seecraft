CREATE TABLE "Subscription" (
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "sandbox" BOOLEAN NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("userId", "sandbox")
);
CREATE TABLE "ProPayment" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "sandbox" BOOLEAN NOT NULL,
  "pendingKey" TEXT UNIQUE,
  "providerId" TEXT UNIQUE,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ProPayment_userId_createdAt_idx" ON "ProPayment"("userId","createdAt");
