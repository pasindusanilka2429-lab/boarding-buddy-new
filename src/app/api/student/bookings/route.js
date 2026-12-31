
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";

import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

const createBookingSchema = z.object({
  boardingId: z.string().trim().min(1),
  message: z.string().trim().max(1000).optional(),
}).strict();

async function getAuthenticatedStudent() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) return null;

  const session = await verifySession(token);

  if (!session?.userId) return null;

  const student = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      role: true,
    },
  });

  if (!student || student.role !== "STUDENT") return null;

  return student;
}

// GET: View logged-in student's bookings
export async function GET() {
  try {
    const student = await getAuthenticatedStudent();

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const bookings = await prisma.booking.findMany({
      where: {
        userId: student.id,
      },
      include: {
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
    console.error("Student bookings GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load bookings." },
      { status: 500 }
    );
  }
}

// POST: Create a booking request
export async function POST(request) {
  try {
    const student = await getAuthenticatedStudent();

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Student access required.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = createBookingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid booking details.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { boardingId, message } = validation.data;

    const boarding = await prisma.boarding.findUnique({
      where: { id: boardingId },
      select: {
        id: true,
        title: true,
        available: true,
      },
    });

    if (!boarding) {
      return NextResponse.json(
        { success: false, message: "Boarding not found." },
        { status: 404 }
      );
    }

    if (!boarding.available) {
      return NextResponse.json(
        {
          success: false,
          message: "This boarding is currently unavailable.",
        },
        { status: 409 }
      );
    }

    const existingBooking = await prisma.booking.findFirst({
      where: {
        userId: student.id,
        boardingId,
        status: {
          in: ["PENDING", "APPROVED"],
        },
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (existingBooking) {
      return NextResponse.json(
        {
          success: false,
          message: "You already have an active booking for this boarding.",
          booking: existingBooking,
        },
        { status: 409 }
      );
    }

    const booking = await prisma.booking.create({
      data: {
        userId: student.id,
        boardingId,
        message: message || null,
      },
      select: {
        id: true,
        status: true,
        message: true,
        createdAt: true,
        boarding: {
          select: {
            id: true,
            title: true,
            city: true,
            price: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Booking request submitted successfully.",
        booking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Student booking POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit booking request.",
      },
      { status: 500 }
    );
  }
}
