-- CreateTable
CREATE TABLE "AdminSettings" (
    "id" TEXT NOT NULL DEFAULT 'main',
    "siteName" TEXT NOT NULL DEFAULT 'Boarding Buddy',
    "supportEmail" TEXT NOT NULL DEFAULT 'support@boardingbuddy.lk',
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Colombo',
    "emailNotifications" BOOLEAN NOT NULL DEFAULT true,
    "complaintAlerts" BOOLEAN NOT NULL DEFAULT true,
    "boardingAlerts" BOOLEAN NOT NULL DEFAULT true,
    "verifyBoardings" BOOLEAN NOT NULL DEFAULT true,
    "moderateReviews" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminSettings_pkey" PRIMARY KEY ("id")
);
