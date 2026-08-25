import { NextResponse } from "next/server";
import { createRate, latestRatesByGroup, RateValidationError } from "@/lib/rates";

// GET /api/rates            -> gjeldende (siste) rate per gruppe
// GET /api/rates?groupId=.. -> gjeldende rate for én gruppe
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const groupId = searchParams.get("groupId");

  const rates = await latestRatesByGroup();
  if (groupId) {
    return NextResponse.json({ rates: rates.filter((r) => r.id === groupId) });
  }
  return NextResponse.json({ rates });
}

// POST /api/rates -> registrer en ny rate (manuell innlegging, eller fremtidig
// automatisk kilde-adapter jf. seksjon 3/Fase 2).
// Body: { groupId, value, currency?, validForDate, sourceId? }
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ugyldig JSON." }, { status: 400 });
  }

  const groupId = typeof body.groupId === "string" ? body.groupId : undefined;
  const value = typeof body.value === "number" ? body.value : Number(body.value);
  const currency = typeof body.currency === "string" ? body.currency : undefined;
  const sourceId = typeof body.sourceId === "string" ? body.sourceId : undefined;
  const validForDateRaw = typeof body.validForDate === "string" ? body.validForDate : undefined;

  if (!groupId || !validForDateRaw) {
    return NextResponse.json(
      { error: "groupId og validForDate er påkrevd." },
      { status: 400 },
    );
  }

  const validForDate = new Date(validForDateRaw);
  if (Number.isNaN(validForDate.getTime())) {
    return NextResponse.json({ error: "Ugyldig validForDate." }, { status: 400 });
  }

  try {
    const rate = await createRate({ groupId, value, currency, sourceId, validForDate });
    return NextResponse.json({ rate }, { status: 201 });
  } catch (err) {
    if (err instanceof RateValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    throw err;
  }
}
