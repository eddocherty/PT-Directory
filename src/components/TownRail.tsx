"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Arrow } from "./Arrow";

type Town = { slug: string; name: string; total: number };

/** E: "Trainers near you" as a strip of towns that only moves when you move it: drag or flick it with the
 *  mouse (it carries on a little, then stops), swipe it on a phone, or use the arrow buttons or keys.
 *  The town names lean with your speed, and a blue bar underneath shows how far along you are. */
export function TownRail({ towns, allCount }: { towns: Town[]; allCount: number }) {
  const rail = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const moved = useRef(0);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let down = false, sx = 0, sl = 0, lx = 0, lt = 0, vel = 0, raf = 0, lastSL = el.scrollLeft, lastT = performance.now();
    let rest: ReturnType<typeof setTimeout>;
    const used = () => hint.current?.querySelector("svg")?.classList.remove("nudge");
    const update = () => {
      const now = performance.now();
      const dv = (el.scrollLeft - lastSL) / Math.max(1, now - lastT);
      lastSL = el.scrollLeft; lastT = now;
      if (!still) el.style.setProperty("--sk", `${Math.max(-12, Math.min(12, -dv * 5)).toFixed(2)}deg`);
      const max = el.scrollWidth - el.clientWidth, f = el.clientWidth / el.scrollWidth;
      if (meter.current) {
        meter.current.style.width = `${f * 100}%`;
        meter.current.style.left = `${(max ? el.scrollLeft / max : 0) * (1 - f) * 100}%`;
      }
      clearTimeout(rest);
      rest = setTimeout(() => el.style.setProperty("--sk", "0deg"), 120);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      e.preventDefault();
      down = true; moved.current = 0; sx = lx = e.clientX; sl = el.scrollLeft; lt = performance.now(); vel = 0;
      cancelAnimationFrame(raf); used();
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const now = performance.now();
      vel = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
      moved.current = Math.max(moved.current, Math.abs(e.clientX - sx));
      if (moved.current > 4) el.classList.add("dragging");
      el.scrollLeft = sl - (e.clientX - sx);
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      let v = still ? 0 : -vel * 16;
      const glide = () => {
        if (Math.abs(v) < 0.4) { el.classList.remove("dragging"); return; }
        el.scrollLeft += v; v *= 0.94; raf = requestAnimationFrame(glide);
      };
      glide();
    };
    el.addEventListener("scroll", update, { passive: true });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("touchstart", used, { passive: true });
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("resize", update);
    update();
    return () => {
      el.removeEventListener("scroll", update);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("touchstart", used);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(raf); clearTimeout(rest);
    };
  }, []);

  const step = (d: number) => {
    const el = rail.current;
    if (!el) return;
    hint.current?.querySelector("svg")?.classList.remove("nudge");
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <section className="py-16">
      <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4">
        <h2 data-reveal="mask" className="display text-3xl sm:text-4xl"><span>Trainers near you</span></h2>
        <div className="flex items-center gap-4">
          <span ref={hint} className="hidden items-center gap-2 text-sm font-semibold text-muted sm:inline-flex">
            Drag to explore <Arrow className="nudge h-4 w-4" />
          </span>
          <button type="button" onClick={() => step(-1)} aria-label="Previous towns" className="grid h-11 w-11 place-items-center border-[1.5px] border-ink transition hover:border-accent hover:bg-accent hover:text-paper active:scale-95">
            <Arrow dir="left" className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="More towns" className="grid h-11 w-11 place-items-center border-[1.5px] border-ink transition hover:border-accent hover:bg-accent hover:text-paper active:scale-95">
            <Arrow className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        ref={rail}
        tabIndex={0}
        aria-label="Towns, scroll sideways"
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } }}
        onClickCapture={(e) => { if (moved.current > 4) { e.preventDefault(); e.stopPropagation(); moved.current = 0; } }}
        className="rail flex overflow-x-auto border-y border-ink outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {towns.map((t) => (
          <Link key={t.slug} href={`/locations/${t.slug}`} draggable={false} className="group flex min-h-[9.5rem] w-52 flex-none snap-start flex-col justify-between gap-5 border-r border-line p-5 transition-colors hover:bg-accent hover:text-paper sm:w-56">
            <span className="rail-name display text-2xl leading-tight sm:text-[1.65rem]">{t.name}</span>
            <span className="flex items-baseline justify-between text-sm font-semibold text-muted group-hover:text-paper/80">
              trainers <span className="display text-4xl tabular-nums text-accent group-hover:text-paper">{t.total ? t.total.toLocaleString("en-GB") : "–"}</span>
            </span>
          </Link>
        ))}
        <Link href="/locations" draggable={false} className="group flex min-h-[9.5rem] w-56 flex-none snap-start flex-col justify-between gap-5 bg-accent p-5 text-paper transition-colors hover:bg-ink">
          <span className="rail-name display text-2xl leading-tight sm:text-[1.65rem]">All {allCount} towns by county</span>
          <Arrow className="h-6 w-6 transition group-hover:translate-x-1" />
        </Link>
      </div>
      <div className="mx-auto max-w-7xl px-4">
        <div className="relative mt-3 h-[3px] overflow-hidden bg-line"><span ref={meter} className="absolute inset-y-0 left-0 w-1/5 bg-accent" /></div>
      </div>
    </section>
  );
}
