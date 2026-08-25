import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatValue } from "@/lib/labels";
import { AdminForm } from "@/components/AdminForm";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [groups, recentRates] = await Promise.all([
    prisma.group.findMany({
      where: { active: true },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    }),
    prisma.rate.findMany({
      orderBy: { fetchedAt: "desc" },
      take: 20,
      include: { group: true, source: true },
    }),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 sm:px-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Legg inn rate</h1>
          <p className="text-sm text-zinc-500">Manuell registrering av fraktrate</p>
        </div>
        <Link href="/" className="text-sm text-[#5a4ef0]">
          ← Til dashboard
        </Link>
      </header>

      <AdminForm groups={groups} />

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Sist registrert</h2>
        <div className="flex flex-col gap-2">
          {recentRates.length === 0 && (
            <p className="text-sm text-zinc-500">Ingen rater registrert ennå.</p>
          )}
          {recentRates.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-black/10 px-3 py-2 text-sm dark:border-white/10"
            >
              <div className="flex flex-col">
                <span className="font-medium">{r.group.name}</span>
                <span className="text-xs text-zinc-500">
                  {r.source.name} · {formatDateTime(r.fetchedAt)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {r.flagged && (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                    Sjekk verdi
                  </span>
                )}
                <span className="tabular-nums">
                  {formatValue(r.value, r.group.unit, r.currency)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
