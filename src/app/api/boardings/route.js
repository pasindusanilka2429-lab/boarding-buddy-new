
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const city = searchParams.get("city")?.trim() || "";
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") || "newest";

    const where = {
      available: true,
      verificationStatus: "APPROVED",

      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { city: { contains: search, mode: "insensitive" } },
          { address: { contains: search, mode: "insensitive" } },
        ],
      }),

      ...(city && {
        city: { contains: city, mode: "insensitive" },
      }),

      ...(minPrice !== null &&
        minPrice !== "" &&
        Number.isFinite(Number(minPrice)) && {
          price: { gte: Number(minPrice) },
        }),

      ...(maxPrice !== null &&
        maxPrice !== "" &&
        Number.isFinite(Number(maxPrice)) && {
          price: {
            ...(minPrice !== null &&
              minPrice !== "" &&
              Number.isFinite(Number(minPrice)) && {
                gte: Number(minPrice),
              }),
            lte: Number(maxPrice),
          },
        }),
    };

    const orderBy =
      sort === "price-low"
        ? { price: "asc" }
        : sort === "price-high"
          ? { price: "desc" }
          : { createdAt: "desc" };

    const boardings = await prisma.boarding.findMany({
      where,
      orderBy,
      include: {
        rooms: true,
        reviews: {
          select: {
            rating: true,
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
    console.error("Boarding search error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load boardings.",
      },
      { status: 500 }
    );
  }
}
