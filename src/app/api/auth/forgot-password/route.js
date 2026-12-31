import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import prisma from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (!email || email.length > 254) {
      return NextResponse.json(
        { message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    const response = NextResponse.json({
      message:
        "If an account exists with that email, a password reset link will be sent.",
    });

    if (!user) {
      return response;
    }

    const rawToken = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetTokenHash: tokenHash,
        resetTokenExpiry: expiry,
      },
    });

    const resetUrl = new URL(
      `/reset-password?token=${rawToken}`,
      request.nextUrl.origin
    ).toString();

    try {
      await sendPasswordResetEmail(user.email, resetUrl);
    } catch (emailError) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetTokenHash: null,
          resetTokenExpiry: null,
        },
      });

      console.error("Password reset email failed:", {
        message: emailError?.message,
        code: emailError?.code,
        responseCode: emailError?.responseCode,
        command: emailError?.command,
      });
    }

    return response;
  } catch (error) {
    console.error("Forgot password API error:", {
      message: error?.message,
      code: error?.code,
    });

    return NextResponse.json(
      { message: "Unable to process your request right now." },
      { status: 500 }
    );
  }
}