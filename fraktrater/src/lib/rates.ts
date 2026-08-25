import type { Category } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type GroupWithLatestRate = {
  id: string;
  name: string;
  category: Category;
  unit: string;
  latest: {
    value: number;
    currency: string;
    validForDate: Date;
    fetchedAt: Date;
    flagged: boolean;
    source: string;
  } | null;
};

export type CreateRateInput = {
  groupId: string;
  sourceId?: string;
  value: number;
  currency?: string;
  validForDate: Date;
};

export class RateValidationError extends Error {}

// Sanity-sjekk mot gruppens min/maks-grenser, jf. seksjon 6 i planen:
// urimelige verdier (feilskrapet 0, 100x for høy) skal fanges opp automatisk
// før de vises i dashboardet.
export async function createRate(input: CreateRateInput) {
  if (!Number.isFinite(input.value) || input.value <= 0) {
    throw new RateValidationError("Verdi må være et positivt tall.");
  }

  const group = await prisma.group.findUnique({ where: { id: input.groupId } });
  if (!group) throw new RateValidationError("Ukjent gruppe.");

  let sourceId = input.sourceId;
  if (!sourceId) {
    const manual = await prisma.source.upsert({
      where: { name: "Manuell innlegging" },
      update: {},
      create: { name: "Manuell innlegging", type: "MANUAL" },
    });
    sourceId = manual.id;
  }

  const flagged =
    (group.minValue != null && input.value < group.minValue) ||
    (group.maxValue != null && input.value > group.maxValue);

  const rate = await prisma.rate.create({
    data: {
      groupId: input.groupId,
      sourceId,
      value: input.value,
      currency: input.currency ?? "USD",
      validForDate: input.validForDate,
      flagged,
    },
  });

  await prisma.source.update({
    where: { id: sourceId },
    data: { lastSuccessAt: new Date(), status: "ok" },
  });

  return rate;
}

export async function latestRatesByGroup() {
  const groups = await prisma.group.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
    include: {
      rates: {
        orderBy: { validForDate: "desc" },
        take: 1,
        include: { source: true },
      },
    },
  });

  return groups.map((g): GroupWithLatestRate => ({
    id: g.id,
    name: g.name,
    category: g.category,
    unit: g.unit,
    latest: g.rates[0]
      ? {
          value: g.rates[0].value,
          currency: g.rates[0].currency,
          validForDate: g.rates[0].validForDate,
          fetchedAt: g.rates[0].fetchedAt,
          flagged: g.rates[0].flagged,
          source: g.rates[0].source.name,
        }
      : null,
  }));
}
