import Link from "next/link";

type Studio = { id: string; slug: string; name: string; city: string | null; online: boolean; mention: string };

/** Studios as ruled rows: the name, what its listing says about the space, and where it is. */
export function StudioRows({ studios, where }: { studios: Studio[]; where: (s: Studio) => string }) {
  return (
    <ul className="border-t-2 border-ink">
      {studios.map((s) => (
        <li key={s.id}>
          <Link href={`/trainers/${s.slug}`} className="group grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[16rem_minmax(0,1fr)_9rem] sm:items-baseline">
            <span className="display text-xl [overflow-wrap:anywhere] group-hover:text-accent">{s.name}</span>
            <span className="text-sm sm:text-base">{s.mention}</span>
            <span className="text-sm text-muted sm:text-right">{where(s)}{s.online ? " + online" : ""}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
