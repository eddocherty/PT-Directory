import Link from "next/link";
import { trainersMentioning } from "@/lib/trainers";

/** Listed trainers whose own listing mentions a subject that isn't one of our specialisms (menopause, HYROX), as a plain list. */
export async function TrainerMentions({ term, heading, intro }: { term: string; heading: string; intro: string }) {
  const trainers = await trainersMentioning(term);
  if (trainers.length < 3) return null;
  return (
    <section id="trainers" className="mt-12 scroll-mt-20 border-t-4 border-ink pt-5">
      <h2 className="display text-2xl sm:text-3xl">{heading}</h2>
      <p className="mt-3 text-muted">{intro}</p>
      <ul className="mt-4 grid gap-x-8 border-t border-line sm:grid-cols-2">
        {trainers.map((t) => (
          <li key={t.id}>
            <Link href={`/trainers/${t.slug}`} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 text-sm hover:text-accent">
              <span className="min-w-0 font-semibold">{t.name}</span>
              <span className="shrink-0 text-muted">{t.city ?? "Online"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
