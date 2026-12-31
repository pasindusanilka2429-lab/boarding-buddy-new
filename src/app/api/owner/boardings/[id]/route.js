
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";

import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

const updateBoardingSchema = z.object({
  title: z.string().trim().min(3).max(150).optional(),
  description: z.string().trim().min(10).max(3000).optional(),
  address: z.string().trim().min(3).max(250).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  price: z.number().positive().finite().optional(),
  imageUrl: z.union([
    z.string().url(),
    z.literal(""),
    z.null(),
  ]).optional(),
  available: z.boolean().optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided." }
);

async function getAuthenticatedOwner() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) return null;

  const session = await verifySession(token);

  if (!session?.userId) return null;

  const owner = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true },
  });

  if (!owner || owner.role !== "OWNER") return null;

  return owner;
}

// PATCH: Update an owner's boarding
export async function PATCH(request, { params }) {
  try {
    const owner = await getAuthenticatedOwner();

    if (!owner) {
      return NextResponse.json(
        { success: false, message: "Owner authentication required." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { success: false, message: "Invalid boarding ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validation = updateBoardingSchema.safeParse(body);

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

    const existingBoarding = await prisma.boarding.findFirst({
      where: {
        id,
        ownerId: owner.id,
      },
      select: { id: true },
    });

    if (!existingBoarding) {
      return NextResponse.json(
        { success: false, message: "Boarding not found." },
        { status: 404 }
      );
    }

    const data = { ...validation.data };

    if (data.imageUrl === "") {
      data.imageUrl = null;
    }

    const boarding = await prisma.boarding.update({
      where: { id },
      data,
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
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Boarding updated successfully.",
      boarding,
    });
  } catch (error) {
    console.error("Update boarding error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update boarding." },
      { status: 500 }
    );
  }
}

// DELETE: Delete an owner's boarding
export async function DELETE(request, { params }) {
  try {
    const owner = await getAuthenticatedOwner();

    if (!owner) {
      return NextResponse.json(
        { success: false, message: "Owner authentication required." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { success: false, message: "Invalid boarding ID." },
        { status: 400 }
      );
    }

    const existingBoarding = await prisma.boarding.findFirst({
      where: {
        id,
        ownerId: owner.id,
      },
      select: { id: true },
    });

    if (!existingBoarding) {
      return NextResponse.json(
        { success: false, message: "Boarding not found." },
        { status: 404 }
      );
    }

    await prisma.boarding.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Boarding deleted successfully.",
    });
  } catch (error) {
    console.error("Delete boarding error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete boarding. It may have related records.",
      },
      { status: 500 }
    );
  }
}
