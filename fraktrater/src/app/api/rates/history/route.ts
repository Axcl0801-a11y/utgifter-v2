import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/rates/history?groupId=..&days=90 -> historikk for graf
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const groupId = searchParams.get("groupId");
  const days = Number(searchParams.get("days") ?? "90");

  if (!groupId) {
    return NextResponse.json({ error: "groupId er påkrevd." }, { status: 400 });
  }

  const since = new Date();
  since.setDate(since.getDate() - (Number.isFinite(days) ? days : 90));

  const rates = await prisma.rate.findMany({
    where: { groupId, validForDate: { gte: since } },
    orderBy: { validForDate: "asc" },
    select: {
      value: true,
      currency: true,
      validForDate: true,
      flagged: true,
    },
  });

  return NextResponse.json({ rates });
}
