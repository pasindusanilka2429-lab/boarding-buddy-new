
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";

import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

const boardingSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(3000),
  address: z.string().trim().min(3).max(250),
  city: z.string().trim().min(2).max(100),
  price: z.number().positive().finite(),
  imageUrl: z.union([
    z.string().url(),
    z.literal(""),
  ]).optional(),
});

async function getAuthenticatedOwner() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) {
    return null;
  }

  const session = await verifySession(token);

  if (!session?.userId) {
    return null;
  }

  const owner = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      role: true,
    },
  });

  if (!owner || owner.role !== "OWNER") {
    return null;
  }

  return owner;
}

// GET: Get boardings belonging to the logged-in owner
export async function GET() {
  try {
    const owner = await getAuthenticatedOwner();

    if (!owner) {
      return NextResponse.json(
        {
          success: false,
          message: "Owner authentication required.",
        },
        { status: 401 }
      );
    }

    const boardings = await prisma.boarding.findMany({
      where: {
        ownerId: owner.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        rooms: true,
        _count: {
          select: {
            bookings: true,
            reviews: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      count: boardings.length,
      boardings,
    });
  } catch (error) {
    console.error("Get owner boardings error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load your boardings.",
      },
      { status: 500 }
    );
  }
}

// POST: Create a new boarding
export async function POST(request) {
  try {
    const owner = await getAuthenticatedOwner();

    if (!owner) {
      return NextResponse.json(
        {
          success: false,
          message: "Owner authentication required.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = boardingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your boarding details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      address,
      city,
      price,
      imageUrl,
    } = validation.data;

    const boarding = await prisma.boarding.create({
      data: {
        title,
        description,
        address,
        city,
        price,
        imageUrl: imageUrl || null,
        ownerId: owner.id,
      },
      select: {
        id: true,
        title: true,
        description: true,
        address: true,
        city: true,
        price: true,
        imageUrl: true,
        available: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Boarding created successfully.",
        boarding,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create boarding error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create boarding.",
      },
      { status: 500 }
    );
  }
}
