
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const session = await verifySession(token);

    if (!session?.userId) {
      return NextResponse.json(
        { message: "Invalid session" },
        { status: 401 }
      );
    }

    const admin = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { role: true },
    });

    if (!admin || admin.role !== "ADMIN") {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      );
    }

    const [
      totalUsers,
      totalStudents,
      totalOwners,
      totalListings,
      verifiedListings,
      pendingListings,
      rejectedListings,
      activeListings,
      totalBookings,
      pendingBookings,
      approvedBookings,
      totalReviews,
      totalFavorites,
      totalComplaints,
      pendingComplaints,
      underReviewComplaints,
      resolvedComplaints,
      dismissedComplaints,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.user.count({ where: { role: "OWNER" } }),
      prisma.boarding.count(),
      prisma.boarding.count({ where: { verificationStatus: "APPROVED" } }),
      prisma.boarding.count({ where: { verificationStatus: "PENDING" } }),
      prisma.boarding.count({ where: { verificationStatus: "REJECTED" } }),
      prisma.boarding.count({ where: { available: true } }),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: "PENDING" } }),
      prisma.booking.count({ where: { status: "APPROVED" } }),
      prisma.review.count(),
      prisma.favorite.count(),
      prisma.complaint.count(),
      prisma.complaint.count({ where: { status: "PENDING" } }),
      prisma.complaint.count({ where: { status: "UNDER_REVIEW" } }),
      prisma.complaint.count({ where: { status: "RESOLVED" } }),
      prisma.complaint.count({ where: { status: "DISMISSED" } }),
    ]);

    const now = new Date();
    const monthlyBookings = [];

    for (let i = 5; i >= 0; i--) {
      const start = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      const end = new Date(
        now.getFullYear(),
        now.getMonth() - i + 1,
        1
      );

      const count = await prisma.booking.count({
        where: {
          createdAt: {
            gte: start,
            lt: end,
          },
        },
      });

      monthlyBookings.push({
        month: start.toLocaleString("en-US", { month: "short" }),
        year: start.getFullYear(),
        bookings: count,
      });
    }

    return NextResponse.json({
      stats: {
        totalUsers,
        totalStudents,
        totalOwners,
        totalListings,
        verifiedListings,
        pendingListings,
        rejectedListings,
        activeListings,
        totalBookings,
        pendingBookings,
        approvedBookings,
        totalReviews,
        totalFavorites,
        totalComplaints,
        pendingComplaints,
        underReviewComplaints,
        resolvedComplaints,
        dismissedComplaints,
      },
      monthlyBookings,
    });
  } catch (error) {
    console.error("Admin analytics error:", error);

    return NextResponse.json(
      { message: "Failed to load admin analytics" },
      { status: 500 }
    );
  }
}
