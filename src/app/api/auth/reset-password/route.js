
import { NextResponse } from "next/server";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { z } from "zod";

export const runtime = "nodejs";

const resetSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i),
  password: z.string().min(8).max(72),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const validation = resetSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: "Invalid token or password. Password must be 8–72 characters." },
        { status: 400 }
      );
    }

    const { token, password } = validation.data;

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await prisma.user.findFirst({
      where: {
        resetTokenHash: tokenHash,
        resetTokenExpiry: {
          gt: new Date(),
        },
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Invalid or expired password reset link." },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Atomic update: only one request can successfully use this token.
    const result = await prisma.user.updateMany({
      where: {
        id: user.id,
        resetTokenHash: tokenHash,
        resetTokenExpiry: {
          gt: new Date(),
        },
      },
      data: {
        password: hashedPassword,
        resetTokenHash: null,
        resetTokenExpiry: null,
      },
    });

    if (result.count !== 1) {
      return NextResponse.json(
        { message: "Invalid or expired password reset link." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Password reset successful. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password API error:", error);

    return NextResponse.json(
      { message: "Unable to reset password right now." },
      { status: 500 }
    );
  }
}
