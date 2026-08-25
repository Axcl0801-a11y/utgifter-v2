"use client";

import { useEffect, useState } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDate } from "@/lib/labels";

const POLL_INTERVAL_MS = 45_000;

type HistoryPoint = {
  value: number;
  currency: string;
  validForDate: string;
  flagged: boolean;
};

export function RateHistoryChart({
  groupId,
  unit,
}: {
  groupId: string;
  unit: string;
}) {
  const [points, setPoints] = useState<HistoryPoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    function load() {
      fetch(`/api/rates/history?groupId=${encodeURIComponent(groupId)}&days=180`)
        .then((res) => res.json())
        .then((data) => {
          if (!cancelled) setPoints(data.rates ?? []);
        })
        .catch(() => {
          if (!cancelled) setError("Kunne ikke hente historikk.");
        });
    }

    load();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [groupId]);

  if (error) return <p className="text-sm text-red-500">{error}</p>;
  if (!points) return <p className="text-sm text-zinc-500">Laster historikk…</p>;
  if (points.length === 0)
    return (
      <p className="text-sm text-zinc-500">
        Ingen historiske rater registrert for denne gruppen ennå.
      </p>
    );

  const data = points.map((p) => ({
    date: formatDate(p.validForDate),
    value: p.value,
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <XAxis dataKey="date" fontSize={11} tickMargin={8} minTickGap={24} />
          <YAxis
            fontSize={11}
            width={56}
            tickFormatter={(v) => new Intl.NumberFormat("nb-NO").format(v)}
          />
          <Tooltip
            formatter={(value) => [
              `${new Intl.NumberFormat("nb-NO").format(Number(value ?? 0))} ${unit === "indekspoeng" ? "p" : ""}`,
              "Rate",
            ]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#5a4ef0"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
