"use client";
import { useEffect, useRef, useState } from "react";

const TRY = ["Leeds", "Bristol", "SW11", "Glasgow", "Brighton", "Cardiff", "M1", "Belfast", "Norwich", "Exeter"];

/** C: the home search box. While it's empty and not in use it types suggestions ("Try Leeds"),
 *  and as soon as you click in it turns pale blue with a blue caret, so it's obvious you can type. */
export function HeroWhere() {
  const [ph, setPh] = useState("Postcode or town");
  const focused = useRef(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0, c = 0, back = false;
    const t = setInterval(() => {
      if (focused.current) return;
      const word = TRY[w];
      if (!back) { c++; if (c > word.length + 10) back = true; }
      else { c--; if (c <= 0) { back = false; w = (w + 1) % TRY.length; } }
      setPh(c > 0 ? `Try ${word.slice(0, Math.min(c, word.length))}` : "Postcode or town");
    }, 110);
    return () => clearInterval(t);
  }, []);
  return (
    <input
      name="location"
      aria-label="Postcode or town"
      placeholder={ph}
      onFocus={() => { focused.current = true; setPh("Type a postcode or town"); }}
      onBlur={() => { focused.current = false; }}
      className="hero-input mt-1 block w-full border-b-2 border-ink bg-transparent py-2 text-xl outline-none placeholder:text-muted/70 focus:border-accent"
    />
  );
}
