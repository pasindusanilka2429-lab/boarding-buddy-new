import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function verifyAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) {
    return null;
  }

  const session = await verifySession(token);

  if (!session?.userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      role: true,
    },
  });

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return user;
}

const defaultSettings = {
  siteName: "Boarding Buddy",
  supportEmail: "support@boardingbuddy.lk",
  timezone: "Asia/Colombo",
  emailNotifications: true,
  complaintAlerts: true,
  boardingAlerts: true,
  verifyBoardings: true,
  moderateReviews: true,
};

export async function GET() {
  try {
    const admin = await verifyAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const settings = await prisma.adminSettings.upsert({
      where: { id: "main" },
      update: {},
      create: { id: "main" },
    });

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Admin settings GET error:", error);

    return NextResponse.json(
      { message: "Failed to load admin settings." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const admin = await verifyAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const siteName =
      typeof body.siteName === "string" ? body.siteName.trim() : "";

    const supportEmail =
      typeof body.supportEmail === "string"
        ? body.supportEmail.trim().toLowerCase()
        : "";

    const timezone =
      typeof body.timezone === "string" ? body.timezone.trim() : "";

    const allowedTimezones = [
      "Asia/Colombo",
      "Asia/Kolkata",
      "UTC",
    ];

    if (siteName.length < 2 || siteName.length > 100) {
      return NextResponse.json(
        { message: "Site name must contain 2–100 characters." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail)) {
      return NextResponse.json(
        { message: "Please enter a valid support email." },
        { status: 400 }
      );
    }

    if (!allowedTimezones.includes(timezone)) {
      return NextResponse.json(
        { message: "Invalid timezone selected." },
        { status: 400 }
      );
    }

    const booleanFields = [
      "emailNotifications",
      "complaintAlerts",
      "boardingAlerts",
      "verifyBoardings",
      "moderateReviews",
    ];

    for (const field of booleanFields) {
      if (typeof body[field] !== "boolean") {
        return NextResponse.json(
          { message: `Invalid value for ${field}.` },
          { status: 400 }
        );
      }
    }

    const settings = await prisma.adminSettings.upsert({
      where: { id: "main" },
      update: {
        siteName,
        supportEmail,
        timezone,
        emailNotifications: body.emailNotifications,
        complaintAlerts: body.complaintAlerts,
        boardingAlerts: body.boardingAlerts,
        verifyBoardings: body.verifyBoardings,
        moderateReviews: body.moderateReviews,
      },
      create: {
        ...defaultSettings,
        siteName,
        supportEmail,
        timezone,
        emailNotifications: body.emailNotifications,
        complaintAlerts: body.complaintAlerts,
        boardingAlerts: body.boardingAlerts,
        verifyBoardings: body.verifyBoardings,
        moderateReviews: body.moderateReviews,
      },
    });

    return NextResponse.json({
      message: "Admin settings saved successfully.",
      settings,
    });
  } catch (error) {
    console.error("Admin settings PUT error:", error);

    return NextResponse.json(
      { message: "Failed to save admin settings." },
      { status: 500 }
    );
  }
}