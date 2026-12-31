
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";

import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

const complaintSchema = z.object({
  category: z.enum([
    "PAYMENT",
    "BOARDING_QUALITY",
    "OWNER_BEHAVIOUR",
    "FAKE_LISTING",
    "OTHER",
  ]),
  description: z.string().trim().min(10).max(2000),
}).strict();

async function getAuthenticatedStudent() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) return null;

  const session = await verifySession(token);
  if (!session?.userId) return null;

  const student = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true },
  });

  if (!student || student.role !== "STUDENT") return null;

  return student;
}

// GET: View logged-in student's complaints
export async function GET() {
  try {
    const student = await getAuthenticatedStudent();

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const complaints = await prisma.complaint.findMany({
      where: { userId: student.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        category: true,
        description: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      complaints,
      count: complaints.length,
    });
  } catch (error) {
    console.error("Student complaints GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load complaints." },
      { status: 500 }
    );
  }
}

// POST: Submit a new complaint
export async function POST(request) {
  try {
    const student = await getAuthenticatedStudent();

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student access required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = complaintSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid complaint details.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const complaint = await prisma.complaint.create({
      data: {
        category: validation.data.category,
        description: validation.data.description,
        userId: student.id,
      },
      select: {
        id: true,
        category: true,
        description: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Complaint submitted successfully.",
        complaint,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Student complaint POST error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to submit complaint." },
      { status: 500 }
    );
  }
}
