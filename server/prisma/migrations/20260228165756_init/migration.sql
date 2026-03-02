-- CreateTable
CREATE TABLE "Campaign" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "targetLamports" BIGINT,
    "organizerPubkey" TEXT NOT NULL,
    "campaignAddress" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Donation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaignId" TEXT NOT NULL,
    "signature" TEXT NOT NULL,
    "donorPubkey" TEXT NOT NULL,
    "lamports" BIGINT NOT NULL,
    "slot" INTEGER NOT NULL,
    "blockTime" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Donation_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Spend" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "campaignId" TEXT NOT NULL,
    "signature" TEXT NOT NULL,
    "toPubkey" TEXT NOT NULL,
    "lamports" BIGINT NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "slot" INTEGER NOT NULL,
    "blockTime" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Spend_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Donation_signature_key" ON "Donation"("signature");

-- CreateIndex
CREATE UNIQUE INDEX "Spend_signature_key" ON "Spend"("signature");
