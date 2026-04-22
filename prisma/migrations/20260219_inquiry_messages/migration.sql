-- CreateEnum
CREATE TYPE "InquiryMessageType" AS ENUM ('INTERNAL_NOTE', 'OUTBOUND_EMAIL', 'SYSTEM');

-- CreateTable
CREATE TABLE "InquiryMessage" (
    "id" SERIAL NOT NULL,
    "inquiryId" INTEGER NOT NULL,
    "type" "InquiryMessageType" NOT NULL,
    "subject" TEXT,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InquiryMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InquiryMessage_inquiryId_createdAt_idx" ON "InquiryMessage"("inquiryId", "createdAt");

-- AddForeignKey
ALTER TABLE "InquiryMessage" ADD CONSTRAINT "InquiryMessage_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
