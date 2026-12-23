"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide motion (ed's picks from the 20 Dec motion demos). One small script, attached once, that
 * looks for marker attributes in the page rather than wrapping every component:
 *   [data-glide]     a container of links: a blue bar glides under the one you point at (top menu)
 *   .btn / .btn-dark buttons lean toward the mouse, and fire a little burst of squares when clicked
 *   [data-spot]      a section with a .hero-spot child: a soft glow follows the mouse
 *   [data-reveal]    "rows" (ruled list draws in) or "mask" (heading slides up), when scrolled to
 *   [data-roll]      a number that rolls up like a fruit machine when scrolled to
 *   [data-tilt]      a tile that leans toward the mouse, with a glare
 *   [data-shuffle]   a card whose [data-ini] initials shuffle on hover
 *   .card-lift       a trainer card that pushes in and springs back out when clicked
 *   [data-para]      a picture that drifts against the mouse ([data-para-img] inside)
 * Plus the thin scroll-progress line at the top of the page.
 * Nothing runs for people who've asked their device to reduce motion, and the mouse effects only run with a mouse.
 */
export function SiteMotion() {
  const path = usePathname();

  // Mouse, click and scroll effects: attached once, by event delegation, so they work on every page.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const off: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      window.addEventListener(type, fn, opts);
      off.push(() => window.removeEventListener(type, fn, opts));
    };

    // L: scroll progress line
    const bar = document.createElement("div");
    bar.className = "scroll-prog";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    let ticking = false;
    const prog = () => {
      ticking = false;
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.transform = `scaleX(${max > 200 ? h.scrollTop / max : 0})`;
    };
    on("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(prog); } }, { passive: true });
    prog();
    off.push(() => bar.remove());

    // Trainer cards: pushed in, then spring back out, when clicked or tapped
    on("click", (e) => {
      const card = (e.target as Element | null)?.closest?.(".card-lift");
      card?.animate(
        [
          { transform: "scale(.95)", boxShadow: "0 0 0 var(--ink)" },
          { transform: "scale(.95)", boxShadow: "0 0 0 var(--ink)", offset: 0.25 },
          { transform: "scale(1.025)", offset: 0.65 },
          {},
        ],
        { duration: 420, easing: "ease-out" },
      );
    });

    // C: click burst on buttons and tiles
    on("click", (e) => {
      const t = (e.target as Element | null)?.closest?.(".btn, .btn-dark, [data-tilt]");
      if (!t || (e as MouseEvent).detail === 0) return; // skip keyboard "clicks"
      const { clientX: x, clientY: y } = e as MouseEvent;
      for (let i = 0; i < 12; i++) {
        const s = document.createElement("span");
        s.className = "spark";
        if (i % 3 === 0) s.style.background = "var(--ink)";
        document.body.appendChild(s);
        const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
        const d = 36 + Math.random() * 44;
        s.animate(
          [
            { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1 },
            { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) rotate(${180 + Math.random() * 180}deg) scale(.2)`, opacity: 0 },
          ],
          { duration: 600 + Math.random() * 250, easing: "cubic-bezier(.2,.8,.2,1)" },
        ).onfinish = () => s.remove();
      }
    });

    if (fine) {
      // A: gliding bar under the top menu
      let glideBox: HTMLElement | null = null;
      let glider: HTMLElement | null = null;
      // B/C/G/K: pointer-following effects
      let mag: HTMLElement | null = null;
      let tilt: HTMLElement | null = null;
      let para: HTMLElement | null = null;
      const AZ = "ABCDEFGHJKLMNPRSTW";
      const shuffled = new WeakSet<Element>();

      on("pointerover", (e) => {
        const el = e.target as Element;
        // A
        const link = el.closest?.("[data-glide] a:not(.btn)") as HTMLElement | null;
        if (link) {
          const box = link.closest("[data-glide]") as HTMLElement;
          if (glideBox !== box) {
            glideBox = box;
            glider = box.querySelector(":scope > .nav-glider");
            if (!glider) {
              glider = document.createElement("span");
              glider.className = "nav-glider";
              glider.setAttribute("aria-hidden", "true");
              box.appendChild(glider);
            }
          }
          const r = link.getBoundingClientRect();
          const b = box.getBoundingClientRect();
          glider!.style.width = `${r.width}px`;
          glider!.style.transform = `translate(${r.left - b.left}px, ${r.top - b.top + r.height / 2 + 11}px)`;
          glider!.style.opacity = "1";
        } else if (glider && !el.closest?.("[data-glide]")) {
          glider.style.opacity = "0";
        }
        // I: initials shuffle, once per hover
        const card = el.closest?.("[data-shuffle]");
        if (card && !shuffled.has(card)) {
          shuffled.add(card);
          const ini = card.querySelector("[data-ini]") as HTMLElement | null;
          const real = ini?.dataset.ini ?? "";
          if (ini && real) {
            let n = 0;
            const timer = setInterval(() => {
              n++;
              ini.textContent = [...real].map((ch, i) => (n > 6 + i * 3 ? ch : AZ[(Math.random() * AZ.length) | 0])).join("");
              if (n > 6 + real.length * 3) clearInterval(timer);
            }, 45);
          }
          card.addEventListener("pointerleave", () => shuffled.delete(card), { once: true });
        }
      });

      on("pointermove", (e) => {
        const el = e.target as Element;
        // C: magnetic buttons
        const m = el.closest?.(".btn, .btn-dark") as HTMLElement | null;
        if (mag && mag !== m) { mag.style.translate = ""; mag = null; }
        if (m && !m.closest("form[data-no-mag]")) {
          mag = m;
          const r = m.getBoundingClientRect();
          m.style.translate = `${(e.clientX - (r.left + r.width / 2)) * 0.25}px ${(e.clientY - (r.top + r.height / 2)) * 0.4}px`;
        }
        // B: hero glow
        const spot = el.closest?.("[data-spot]") as HTMLElement | null;
        if (spot) {
          const r = spot.getBoundingClientRect();
          spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
          spot.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
        // G: tilting tiles
        const t = el.closest?.("[data-tilt]") as HTMLElement | null;
        if (tilt && tilt !== t) { tilt.style.transform = ""; tilt.style.transition = ""; tilt = null; }
        if (t) {
          tilt = t;
          const r = t.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          t.style.transition = "transform .1s, box-shadow .5s";
          t.style.transform = `rotateX(${(0.5 - py) * 12}deg) rotateY(${(px - 0.5) * 16}deg) translateY(-4px)`;
          t.style.setProperty("--gx", `${px * 100}%`);
          t.style.setProperty("--gy", `${py * 100}%`);
        }
        // K: picture drift
        const p = el.closest?.("[data-para]") as HTMLElement | null;
        if (para && para !== p) { const img = para.querySelector("[data-para-img]") as HTMLElement | null; if (img) img.style.transform = ""; para = null; }
        if (p) {
          para = p;
          const img = p.querySelector("[data-para-img]") as HTMLElement | null;
          const box = (img?.parentElement ?? p).getBoundingClientRect();
          if (img) {
            const px = (e.clientX - box.left) / box.width - 0.5;
            const py = (e.clientY - box.top) / box.height - 0.5;
            img.style.transform = `translate(${-px * 18}px, ${-py * 12}px) scale(1.06)`;
          }
        }
      }, { passive: true });

      on("pointerout", (e) => {
        if (!(e as PointerEvent).relatedTarget && glider) glider.style.opacity = "0";
      });
      const leaveAll = () => {
        if (mag) mag.style.translate = "";
        if (tilt) tilt.style.transform = "";
        if (glider) glider.style.opacity = "0";
      };
      document.documentElement.addEventListener("mouseleave", leaveAll);
      off.push(() => document.documentElement.removeEventListener("mouseleave", leaveAll));
    }
    return () => off.forEach((f) => f());
  }, []);

  // Scroll-in effects: looked for again on every page, since pages change without a full reload.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fold = window.innerHeight * 0.92;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target as HTMLElement;
        io.unobserve(el);
        if (el.dataset.roll != null) roll(el);
        else el.classList.add("rv-in");
      }),
      { threshold: 0.2 },
    );
    // Only things that start below the fold get the effect, so nothing on the first screen blinks or waits.
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      if (el.dataset.armed || el.getBoundingClientRect().top < fold) return;
      el.dataset.armed = "1";
      el.classList.add(el.dataset.reveal === "mask" ? "mask-armed" : "rows-armed");
      if (el.dataset.reveal === "rows") Array.from(el.children).forEach((li, i) => (li as HTMLElement).style.setProperty("--i", String(i)));
      io.observe(el);
    });
    document.querySelectorAll<HTMLElement>("[data-roll]").forEach((el) => {
      if (el.dataset.armed) return;
      el.dataset.armed = "1";
      build(el);
      io.observe(el);
    });
    return () => io.disconnect();
  }, [path]);

  return null;
}

/** F: split a number into digit columns (screen readers keep the plain number) */
function build(el: HTMLElement) {
  const text = el.textContent ?? "";
  el.setAttribute("aria-label", text);
  el.innerHTML = [...text]
    .map((ch) => (/\d/.test(ch) ? `<span class="roll-d" aria-hidden="true"><span>${Array.from({ length: 30 }, (_, k) => `<i>${k % 10}</i>`).join("")}</span></span>` : `<span aria-hidden="true">${ch}</span>`))
    .join("");
  el.dataset.text = text;
}
function roll(el: HTMLElement) {
  const digits = [...(el.dataset.text ?? "")].filter((c) => /\d/.test(c));
  el.querySelectorAll<HTMLElement>(".roll-d > span").forEach((s, i) => {
    s.style.transitionDelay = `${i * 90}ms`;
    s.style.transform = `translateY(-${20 + Number(digits[i])}em)`;
  });
}
