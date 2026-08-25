// Seeder grupper og en "Manuell" kilde iht. seksjon 1 (segmenter) og
// seksjon 2 (anbefaling: start med manuell innlegging der automatisk
// henting ikke er avklart/tillatt).
import { PrismaClient, Category } from "@prisma/client";

const prisma = new PrismaClient();

const groups: {
  name: string;
  category: Category;
  unit: string;
  minValue: number;
  maxValue: number;
}[] = [
  // Tørrlast (dry bulk) — time-charter-rater, USD/dag
  { name: "Capesize", category: "DRY_BULK", unit: "USD/dag", minValue: 1000, maxValue: 150000 },
  { name: "Panamax", category: "DRY_BULK", unit: "USD/dag", minValue: 1000, maxValue: 100000 },
  { name: "Supramax", category: "DRY_BULK", unit: "USD/dag", minValue: 1000, maxValue: 100000 },
  { name: "Handysize", category: "DRY_BULK", unit: "USD/dag", minValue: 1000, maxValue: 80000 },
  // Tank — USD/dag
  { name: "VLCC", category: "TANK", unit: "USD/dag", minValue: 1000, maxValue: 200000 },
  { name: "Suezmax", category: "TANK", unit: "USD/dag", minValue: 1000, maxValue: 150000 },
  { name: "Aframax", category: "TANK", unit: "USD/dag", minValue: 1000, maxValue: 150000 },
  { name: "Products", category: "TANK", unit: "USD/dag", minValue: 1000, maxValue: 100000 },
  // Container — indekspoeng (f.eks. SCFI/CCFI-baserte ruter)
  { name: "Container – Asia-Europa", category: "CONTAINER", unit: "indekspoeng", minValue: 100, maxValue: 20000 },
  { name: "Container – Transpacific", category: "CONTAINER", unit: "indekspoeng", minValue: 100, maxValue: 20000 },
];

async function main() {
  await prisma.source.upsert({
    where: { name: "Manuell innlegging" },
    update: {},
    create: {
      name: "Manuell innlegging",
      type: "MANUAL",
      status: "ok",
    },
  });

  for (const g of groups) {
    await prisma.group.upsert({
      where: { name: g.name },
      update: {},
      create: g,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
