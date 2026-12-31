import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function verifyAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) return null;

  const session = await verifySession(token);
  if (!session?.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true },
  });

  if (!user || user.role !== "ADMIN") return null;

  return user;
}

// GET: Load complaints for admin
export async function GET(request) {
  try {
    const admin = await verifyAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "All";

    const validStatuses = [
      "PENDING",
      "UNDER_REVIEW",
      "RESOLVED",
      "DISMISSED",
    ];

    const where = {
      ...(validStatuses.includes(status) && { status }),
      ...(search && {
        OR: [
          { category: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          {
            user: {
              name: { contains: search, mode: "insensitive" },
            },
          },
          {
            user: {
              email: { contains: search, mode: "insensitive" },
            },
          },
        ],
      }),
    };

    const [complaints, total, pending, underReview, resolved, dismissed] =
      await Promise.all([
        prisma.complaint.findMany({
          where,
          orderBy: { createdAt: "desc" },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        }),
        prisma.complaint.count(),
        prisma.complaint.count({ where: { status: "PENDING" } }),
        prisma.complaint.count({ where: { status: "UNDER_REVIEW" } }),
        prisma.complaint.count({ where: { status: "RESOLVED" } }),
        prisma.complaint.count({ where: { status: "DISMISSED" } }),
      ]);

    return NextResponse.json({
      success: true,
      complaints,
      stats: { total, pending, underReview, resolved, dismissed },
    });
  } catch (error) {
    console.error("Admin complaints GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load complaints." },
      { status: 500 }
    );
  }
}

// PATCH: Update complaint status
export async function PATCH(request) {
  try {
    const admin = await verifyAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, status } = body;

    const validStatuses = [
      "UNDER_REVIEW",
      "RESOLVED",
      "DISMISSED",
    ];

    if (
      typeof id !== "string" ||
      !id.trim() ||
      !validStatuses.includes(status)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid complaint ID or status." },
        { status: 400 }
      );
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint not found." },
        { status: 404 }
      );
    }

    const updatedComplaint = await prisma.complaint.update({
      where: { id },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Complaint status updated successfully.",
      complaint: updatedComplaint,
    });
  } catch (error) {
    console.error("Admin complaints PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update complaint status." },
      { status: 500 }
    );
  }
}