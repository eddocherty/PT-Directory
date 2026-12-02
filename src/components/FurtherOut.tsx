import type { TrainerSummary } from "@/lib/trainers";
import { TrainerCard } from "./TrainerCard";

/** Trainers based further out than the town radius whose nearest town is this one, so nobody is left off every town page. */
export function FurtherOut({ town, radius, trainers }: { town: string; radius: number; trainers: TrainerSummary[] }) {
  if (!trainers.length) return null;
  return (
    <div className="mt-10 border-t border-line pt-8">
      <h2 className="display text-2xl">Further out, nearest to {town}</h2>
      <p className="mt-2 max-w-2xl text-muted">
        {trainers.length === 1 ? "This trainer is" : `These ${trainers.length} trainers are`} more than {radius} miles away, but {town} is the closest town we cover.
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
        {trainers.map((t) => <TrainerCard key={t.id} t={t} />)}
      </div>
    </div>
  );
}
