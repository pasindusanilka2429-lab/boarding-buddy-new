
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

async function getAuthenticatedOwner() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) return null;

  const session = await verifySession(token);

  if (!session?.userId) return null;

  const owner = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      role: true,
    },
  });

  if (!owner || owner.role !== "OWNER") return null;

  return owner;
}

export async function GET() {
  try {
    const owner = await getAuthenticatedOwner();

    if (!owner) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Owner access required.",
        },
        { status: 401 }
      );
    }

    const bookings = await prisma.booking.findMany({
      where: {
        boarding: {
          ownerId: owner.id,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        boarding: {
          select: {
            id: true,
            title: true,
            address: true,
            city: true,
            price: true,
            imageUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Owner bookings GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load bookings.",
      },
      { status: 500 }
    );
  }
}
