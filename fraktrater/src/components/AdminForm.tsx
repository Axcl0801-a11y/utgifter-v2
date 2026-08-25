"use client";

import { useActionState } from "react";
import { submitRate, type SubmitRateState } from "@/app/admin/actions";
import { categoryLabels } from "@/lib/labels";
import type { Category, Group } from "@prisma/client";

const initialState: SubmitRateState = {};
const categoryOrder: Category[] = ["DRY_BULK", "TANK", "CONTAINER"];

export function AdminForm({ groups }: { groups: Group[] }) {
  const [state, formAction, pending] = useActionState(submitRate, initialState);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex flex-col gap-4 max-w-sm">
      <label className="flex flex-col gap-1 text-sm">
        Gruppe
        <select
          name="groupId"
          required
          className="rounded-lg border border-black/10 bg-transparent px-3 py-2 dark:border-white/15"
        >
          {categoryOrder.map((category) => {
            const inCategory = groups.filter((g) => g.category === category);
            if (inCategory.length === 0) return null;
            return (
              <optgroup key={category} label={categoryLabels[category]}>
                {inCategory.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.unit})
                  </option>
                ))}
              </optgroup>
            );
          })}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Verdi
        <input
          name="value"
          type="number"
          step="any"
          min="0"
          required
          className="rounded-lg border border-black/10 bg-transparent px-3 py-2 dark:border-white/15"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Valuta
        <input
          name="currency"
          defaultValue="USD"
          className="rounded-lg border border-black/10 bg-transparent px-3 py-2 dark:border-white/15"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Gyldig for dato
        <input
          name="validForDate"
          type="date"
          defaultValue={today}
          required
          className="rounded-lg border border-black/10 bg-transparent px-3 py-2 dark:border-white/15"
        />
      </label>

      {state.error && <p className="text-sm text-red-500">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-emerald-600 dark:text-emerald-400">
          Rate registrert.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[#5a4ef0] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? "Lagrer…" : "Registrer rate"}
      </button>
    </form>
  );
}
