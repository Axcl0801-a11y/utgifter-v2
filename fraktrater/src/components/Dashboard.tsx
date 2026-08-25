"use client";

import { useEffect, useMemo, useState } from "react";
import type { Category } from "@prisma/client";
import type { GroupWithLatestRate } from "@/lib/rates";
import { categoryLabels, formatDateTime, formatTime, formatValue } from "@/lib/labels";
import { RateHistoryChart } from "@/components/RateHistoryChart";

const categories: Category[] = ["DRY_BULK", "TANK", "CONTAINER"];

// "Live" via korte-intervall polling (jf. seksjon 3 i planen: 30-60 sek),
// fremfor WebSocket/SSE som ikke trengs før kildene faktisk leverer sanntidsdata.
const POLL_INTERVAL_MS = 45_000;

export function Dashboard({ groups: initialGroups }: { groups: GroupWithLatestRate[] }) {
  const [groups, setGroups] = useState(initialGroups);
  const [filter, setFilter] = useState<Category | "ALL">("ALL");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(
    initialGroups[0]?.id ?? null,
  );
  const [lastPolledAt, setLastPolledAt] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;

    function poll() {
      fetch("/api/rates")
        .then((res) => res.json())
        .then((data: { rates: GroupWithLatestRate[] }) => {
          if (cancelled) return;
          setGroups(data.rates);
          setLastPolledAt(new Date());
        })
        .catch(() => {
          // stille feil: siste kjente rater blir stående til neste vellykkede poll
        });
    }

    const id = setInterval(() => {
      if (document.visibilityState === "visible") poll();
    }, POLL_INTERVAL_MS);

    function onVisible() {
      if (document.visibilityState === "visible") poll();
    }
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const visible = useMemo(
    () => (filter === "ALL" ? groups : groups.filter((g) => g.category === filter)),
    [groups, filter],
  );

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) ?? null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <FilterButton active={filter === "ALL"} onClick={() => setFilter("ALL")}>
            Alle
          </FilterButton>
          {categories.map((c) => (
            <FilterButton key={c} active={filter === c} onClick={() => setFilter(c)}>
              {categoryLabels[c]}
            </FilterButton>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          {lastPolledAt ? <>Oppdatert {formatTime(lastPolledAt)}</> : <>Live</>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((g) => (
          <button
            key={g.id}
            onClick={() => setSelectedGroupId(g.id)}
            className={`flex flex-col gap-1 rounded-xl border p-4 text-left transition ${
              selectedGroupId === g.id
                ? "border-[#5a4ef0] bg-[#5a4ef0]/5"
                : "border-black/10 dark:border-white/10"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                {categoryLabels[g.category]}
              </span>
              {g.latest?.flagged && (
                <span
                  title="Verdien avviker fra forventet område og bør sjekkes"
                  className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400"
                >
                  Sjekk verdi
                </span>
              )}
            </div>
            <span className="text-sm font-medium">{g.name}</span>
            {g.latest ? (
              <>
                <span className="text-2xl font-semibold tabular-nums">
                  {formatValue(g.latest.value, g.unit, g.latest.currency)}
                </span>
                <span className="text-xs text-zinc-500">
                  {g.latest.source} · {formatDateTime(g.latest.fetchedAt)}
                </span>
              </>
            ) : (
              <span className="text-sm text-zinc-500">Ingen rate registrert ennå</span>
            )}
          </button>
        ))}
      </div>

      {selectedGroup && (
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/10">
          <h2 className="mb-3 text-sm font-semibold">
            Historikk – {selectedGroup.name}
          </h2>
          <RateHistoryChart
            key={selectedGroup.id}
            groupId={selectedGroup.id}
            unit={selectedGroup.unit}
          />
        </div>
      )}
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-sm transition ${
        active
          ? "border-[#5a4ef0] bg-[#5a4ef0] text-white"
          : "border-black/10 text-zinc-600 dark:border-white/15 dark:text-zinc-300"
      }`}
    >
      {children}
    </button>
  );
}
