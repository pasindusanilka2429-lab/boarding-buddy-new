
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Check whether the current user is an ADMIN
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

// GET: Load all boarding listings for admin verification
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

    const where = {
      ...(status !== "All" &&
        ["PENDING", "APPROVED", "REJECTED"].includes(status) && {
          verificationStatus: status,
        }),

      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { city: { contains: search, mode: "insensitive" } },
          { address: { contains: search, mode: "insensitive" } },
          {
            owner: {
              name: { contains: search, mode: "insensitive" },
            },
          },
          {
            owner: {
              email: { contains: search, mode: "insensitive" },
            },
          },
        ],
      }),
    };

    const [boardings, total, pending, approved, rejected] =
      await Promise.all([
        prisma.boarding.findMany({
          where,
          orderBy: { createdAt: "desc" },
          include: {
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
            rooms: true,
          },
        }),

        prisma.boarding.count(),
        prisma.boarding.count({
          where: { verificationStatus: "PENDING" },
        }),
        prisma.boarding.count({
          where: { verificationStatus: "APPROVED" },
        }),
        prisma.boarding.count({
          where: { verificationStatus: "REJECTED" },
        }),
      ]);

    return NextResponse.json({
      success: true,
      boardings,
      stats: {
        total,
        pending,
        approved,
        rejected,
      },
    });
  } catch (error) {
    console.error("Admin boarding GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load boarding listings.",
      },
      { status: 500 }
    );
  }
}

// PATCH: Approve or reject a boarding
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

    if (
      typeof id !== "string" ||
      !id.trim() ||
      !["APPROVED", "REJECTED"].includes(status)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid boarding ID or verification status.",
        },
        { status: 400 }
      );
    }

    const boarding = await prisma.boarding.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!boarding) {
      return NextResponse.json(
        { success: false, message: "Boarding listing not found." },
        { status: 404 }
      );
    }

    const updatedBoarding = await prisma.boarding.update({
      where: { id },
      data: {
        verificationStatus: status,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message:
        status === "APPROVED"
          ? "Boarding approved successfully."
          : "Boarding rejected successfully.",
      boarding: updatedBoarding,
    });
  } catch (error) {
    console.error("Admin boarding PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update boarding verification status.",
      },
      { status: 500 }
    );
  }
}
