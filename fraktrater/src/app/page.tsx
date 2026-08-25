import Link from "next/link";
import { latestRatesByGroup } from "@/lib/rates";
import { Dashboard } from "@/components/Dashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const groups = await latestRatesByGroup();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Fraktrater – dashboard</h1>
          <p className="text-sm text-zinc-500">
            Internt verktøy · tørrlast, tank og container
          </p>
        </div>
        <Link
          href="/admin"
          className="rounded-full bg-[#5a4ef0] px-4 py-2 text-sm font-medium text-white"
        >
          Legg inn rate
        </Link>
      </header>

      {groups.length === 0 ? (
        <p className="text-sm text-zinc-500">
          Ingen grupper funnet. Kjør <code>npm run db:seed</code>.
        </p>
      ) : (
        <Dashboard groups={groups} />
      )}
    </div>
  );
}
