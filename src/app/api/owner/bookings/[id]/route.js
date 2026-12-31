
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";

import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

const updateBookingSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
}).strict();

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

export async function PATCH(request, { params }) {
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

    const { id } = await params;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { success: false, message: "Invalid booking ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validation = updateBookingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid booking status.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findFirst({
      where: {
        id,
        boarding: {
          ownerId: owner.id,
        },
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found." },
        { status: 404 }
      );
    }

    if (booking.status !== "PENDING") {
      return NextResponse.json(
        {
          success: false,
          message: "Only pending bookings can be approved or rejected.",
        },
        { status: 409 }
      );
    }

    const result = await prisma.booking.updateMany({
      where: {
        id,
        status: "PENDING",
        boarding: {
          ownerId: owner.id,
        },
      },
      data: {
        status: validation.data.status,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Booking status has already changed.",
        },
        { status: 409 }
      );
    }

    const updatedBooking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        boarding: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Booking ${validation.data.status.toLowerCase()} successfully.`,
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("Owner booking PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update booking status.",
      },
      { status: 500 }
    );
  }
}
