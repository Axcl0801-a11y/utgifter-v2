import type { Category } from "@prisma/client";

export const categoryLabels: Record<Category, string> = {
  DRY_BULK: "Tørrlast",
  TANK: "Tank",
  CONTAINER: "Container",
};

export function formatValue(value: number, unit: string, currency?: string) {
  const formatted = new Intl.NumberFormat("nb-NO", {
    maximumFractionDigits: 0,
  }).format(value);
  if (unit === "indekspoeng") return `${formatted} p`;
  return `${currency ?? "USD"} ${formatted}`;
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("nb-NO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string) {
  return new Intl.DateTimeFormat("nb-NO", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatTime(date: Date | string) {
  return new Intl.DateTimeFormat("nb-NO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(date));
}
