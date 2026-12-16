"use client";

import Link from "next/link";
import { useState } from "react";
import { Arrow } from "./Arrow";
import { NumberBox, Options } from "./Tools";

const LB = 0.45359237;
const fmt = (x: number) => Math.round(x).toLocaleString("en-GB");

/** A number box that takes decimals ("62.5"). */
function DecimalBox({ id, label, value, onChange, width = "w-24" }: { id: string; label: string; value: string; onChange: (v: string) => void; width?: string }) {
  return (
    <label htmlFor={id} className="flex flex-col text-sm text-muted">
      {label}
      <input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 6))} className={`input mt-1 ${width} text-center text-base tabular-nums text-ink`} />
    </label>
  );
}

/** Height in cm, or feet and inches. Returns centimetres, or 0 when it isn't filled in. */
function useHeight() {
  const [unit, setUnit] = useState<"cm" | "ft">("cm");
  const [cm, setCm] = useState("170");
  const [ft, setFt] = useState("5");
  const [inch, setInch] = useState("7");
  const value = unit === "cm" ? Number(cm) || 0 : ((Number(ft) || 0) * 12 + (Number(inch) || 0)) * 2.54;
  const field = (
    <div>
      <p className="font-semibold">Your height</p>
      <Options<"cm" | "ft"> name="Height units" value={unit} onChange={setUnit} options={[{ value: "cm", label: "Centimetres" }, { value: "ft", label: "Feet and inches" }]} />
      <div className="mt-4 flex items-end gap-3">
        {unit === "cm" ? (
          <NumberBox id="h-cm" label="cm" value={cm} onChange={setCm} max={250} />
        ) : (
          <>
            <NumberBox id="h-ft" label="Feet" value={ft} onChange={setFt} max={8} />
            <NumberBox id="h-in" label="Inches" value={inch} onChange={setInch} max={11} />
          </>
        )}
      </div>
    </div>
  );
  return { cm: value, field };
}

/** Weight in kg, or stones and pounds. Returns kilograms. */
function useWeight(prefix: string) {
  const [unit, setUnit] = useState<"kg" | "st">("kg");
  const [kg, setKg] = useState("70");
  const [st, setSt] = useState("11");
  const [lb, setLb] = useState("0");
  const value = unit === "kg" ? Number(kg) || 0 : ((Number(st) || 0) * 14 + (Number(lb) || 0)) * LB;
  const field = (
    <div>
      <p className="font-semibold">Your weight</p>
      <Options<"kg" | "st"> name="Weight units" value={unit} onChange={setUnit} options={[{ value: "kg", label: "Kilograms" }, { value: "st", label: "Stones and pounds" }]} />
      <div className="mt-4 flex items-end gap-3">
        {unit === "kg" ? (
          <DecimalBox id={`${prefix}-kg`} label="kg" value={kg} onChange={setKg} />
        ) : (
          <>
            <NumberBox id={`${prefix}-st`} label="Stones" value={st} onChange={setSt} max={39} />
            <NumberBox id={`${prefix}-lb`} label="Pounds" value={lb} onChange={setLb} max={13} />
          </>
        )}
      </div>
    </div>
  );
  return { kg: value, unit, field };
}

const stLb = (kg: number) => {
  const lb = Math.round(kg / LB);
  return `${Math.floor(lb / 14)} st ${lb % 14} lb`;
};

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <li className="flex items-baseline justify-between gap-4 border-b border-paper/20 py-2.5">
      <span>{label}</span>
      <span className={`whitespace-nowrap tabular-nums ${strong ? "text-lg font-bold" : "font-semibold"}`}>{value}</span>
    </li>
  );
}

/* ------------------------------------------------------------------------------------------------------------ */

type Sex = "female" | "male";
type Level = "desk" | "light" | "moderate" | "hard" | "very";
export const ACTIVITY: Record<Level, { label: string; factor: number }> = {
  desk: { label: "Mostly sitting, little exercise", factor: 1.2 },
  light: { label: "Exercise 1 to 3 days a week", factor: 1.375 },
  moderate: { label: "Exercise 3 to 5 days a week", factor: 1.55 },
  hard: { label: "Hard exercise 6 or 7 days a week", factor: 1.725 },
  very: { label: "Physical job and hard training", factor: 1.9 },
};

/** Mifflin-St Jeor resting energy, in kcal a day. */
export const mifflin = (sex: Sex, kg: number, cm: number, age: number) => 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);

export function CalorieTool() {
  const [sex, setSex] = useState<Sex>("female");
  const [age, setAge] = useState("35");
  const [level, setLevel] = useState<Level>("light");
  const h = useHeight();
  const w = useWeight("cal");
  const a = Number(age) || 0;
  const ok = a >= 18 && a <= 100 && h.cm >= 120 && h.cm <= 230 && w.kg >= 35 && w.kg <= 250;
  const bmr = mifflin(sex, w.kg, h.cm, a);
  const keep = Math.round((bmr * ACTIVITY[level].factor) / 10) * 10;
  const lose = keep - 500;
  const floor = sex === "male" ? 1500 : 1200;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-8 border border-line p-6 sm:p-8">
        <div>
          <p className="font-semibold">Sex</p>
          <Options<Sex> name="Sex" value={sex} onChange={setSex} options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} />
          <p className="mt-2 text-xs text-muted">The formula uses body size, which differs on average between the sexes.</p>
        </div>
        <div className="flex items-end gap-3">
          <NumberBox id="cal-age" label="Age" value={age} onChange={setAge} max={100} />
        </div>
        {h.field}
        {w.field}
        <div>
          <p className="font-semibold">How active you are</p>
          <Options<Level> name="Activity" value={level} onChange={setLevel} options={(Object.keys(ACTIVITY) as Level[]).map((k) => ({ value: k, label: ACTIVITY[k].label }))} />
        </div>
      </div>
      <div className="flex flex-col bg-accent p-6 text-paper sm:p-8" aria-live="polite">
        {!ok ? (
          <p className="display text-3xl">Add your age, height and weight to see your calories</p>
        ) : (
          <>
            <p><span className="display text-6xl tabular-nums">{fmt(keep)}</span><span className="ml-2 text-lg font-semibold">calories a day</span></p>
            <p className="mt-3 text-paper/90">Roughly what you burn in a day, so what keeps your weight steady. Your body uses about {fmt(bmr)} of those at rest.</p>
            <ul className="mt-5 border-t border-paper/30">
              <Row label="To keep your weight" value={`${fmt(keep)} kcal`} strong />
              <Row label="To lose about 0.5 kg (1 lb) a week" value={lose >= floor ? `${fmt(lose)} kcal` : "See note"} />
              <Row label="To gain slowly, alongside strength training" value={`${fmt(keep + 250)} kcal`} />
            </ul>
            {lose < floor && <p className="mt-3 text-sm text-paper/90">Taking 500 off would put you under {fmt(floor)} a day, which makes it hard to get enough nutrition. A smaller cut, more movement or a chat with your GP is the safer route.</p>}
            <p className="mt-3 text-xs text-paper/75">An estimate: real needs vary by a few hundred calories either way. Weigh in weekly and adjust.</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Link href="/tools/protein-calculator" className="btn-light">Now work out your protein <Arrow /></Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------ */

type Background = "standard" | "lower";
const BANDS: Record<Background, { name: string; from: number }[]> = {
  standard: [
    { name: "Underweight", from: 0 },
    { name: "Healthy weight", from: 18.5 },
    { name: "Overweight", from: 25 },
    { name: "Obese", from: 30 },
    { name: "Severely obese", from: 40 },
  ],
  lower: [
    { name: "Underweight", from: 0 },
    { name: "Healthy weight", from: 18.5 },
    { name: "Overweight", from: 23 },
    { name: "Obese", from: 27.5 },
  ],
};

export const bmiBand = (bmi: number, bg: Background) => [...BANDS[bg]].reverse().find((b) => bmi >= b.from)!;

export function BmiTool() {
  const [bg, setBg] = useState<Background>("standard");
  const h = useHeight();
  const w = useWeight("bmi");
  const ok = h.cm >= 120 && h.cm <= 230 && w.kg >= 30 && w.kg <= 300;
  const m = h.cm / 100;
  const bmi = ok ? w.kg / (m * m) : 0;
  const band = bmiBand(bmi, bg);
  const bands = BANDS[bg];
  const healthyTop = bands[2].from;
  const lo = 18.5 * m * m;
  const hi = (healthyTop - 0.1) * m * m;
  // Scale for the ruler: BMI 15 to 45.
  const pos = (v: number) => Math.min(100, Math.max(0, ((v - 15) / 30) * 100));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-8 border border-line p-6 sm:p-8">
        {h.field}
        {w.field}
        <div>
          <p className="font-semibold">Family background</p>
          <Options<Background> name="Family background" value={bg} onChange={setBg} options={[{ value: "standard", label: "White or other" }, { value: "lower", label: "Asian, Black or Middle Eastern" }]} />
          <p className="mt-2 text-xs text-muted">The NHS uses lower BMI cut-offs for people with a South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean family background, because health risks start at a lower BMI.</p>
        </div>
      </div>
      <div className="flex flex-col bg-accent p-6 text-paper sm:p-8" aria-live="polite">
        {!ok ? (
          <p className="display text-3xl">Add your height and weight to see your BMI</p>
        ) : (
          <>
            <p><span className="display text-6xl tabular-nums">{bmi.toFixed(1)}</span><span className="ml-2 text-lg font-semibold">your BMI</span></p>
            <p className="mt-3 text-xl font-bold">{band.name}</p>
            <div className="mt-6" aria-hidden>
              <div className="relative h-3 bg-paper/20">
                {bands.slice(1).map((b) => (
                  <span key={b.name} className="absolute top-0 h-3 w-px bg-paper/60" style={{ left: `${pos(b.from)}%` }} />
                ))}
                <span className="absolute -top-1.5 h-6 w-1.5 -translate-x-1/2 bg-paper" style={{ left: `${pos(bmi)}%` }} />
              </div>
              <div className="relative mt-1 h-4 text-[11px] tabular-nums text-paper/75">
                {bands.slice(1).map((b) => (
                  <span key={b.name} className="absolute -translate-x-1/2" style={{ left: `${pos(b.from)}%` }}>{b.from}</span>
                ))}
              </div>
            </div>
            <ul className="mt-5 border-t border-paper/30">
              <Row label="Healthy weight for your height" value={w.unit === "kg" ? `${lo.toFixed(1)} to ${hi.toFixed(1)} kg` : `${stLb(lo)} to ${stLb(hi)}`} strong />
              {bands.map((b, i) => (
                <Row key={b.name} label={b.name} value={i === 0 ? `Under ${bands[1].from}` : bands[i + 1] ? `${b.from} to ${(bands[i + 1].from - 0.1).toFixed(1)}` : `${b.from} or more`} />
              ))}
            </ul>
            <p className="mt-3 text-xs text-paper/75">BMI can’t tell muscle from fat, so it can read high for muscly people. For adults only, not in pregnancy.</p>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------ */

/** Estimated one-rep max: the average of the Epley and Brzycki formulas. */
export function oneRepMax(weight: number, reps: number) {
  if (reps <= 1) return { epley: weight, brzycki: weight, avg: weight };
  const epley = weight * (1 + reps / 30);
  const brzycki = (weight * 36) / (37 - reps);
  return { epley, brzycki, avg: (epley + brzycki) / 2 };
}

const PERCENTS = [95, 90, 85, 80, 75, 70, 65, 60];

export function OneRepMaxTool() {
  const [unit, setUnit] = useState<"kg" | "lb">("kg");
  const [weight, setWeight] = useState("60");
  const [reps, setReps] = useState("5");
  const wv = Number(weight) || 0;
  const r = Number(reps) || 0;
  const ok = wv > 0 && wv <= (unit === "kg" ? 500 : 1100) && r >= 1 && r <= 12;
  const est = oneRepMax(wv, r);
  const step = unit === "kg" ? 2.5 : 5;
  const round = (x: number) => Math.round(x / step) * step;
  const show = (x: number) => `${Number.isInteger(x) ? x : x.toFixed(1)} ${unit}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-8 border border-line p-6 sm:p-8">
        <div>
          <p className="font-semibold">Units</p>
          <Options<"kg" | "lb"> name="Units" value={unit} onChange={setUnit} options={[{ value: "kg", label: "Kilograms" }, { value: "lb", label: "Pounds" }]} />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <DecimalBox id="rm-weight" label={`Weight lifted (${unit})`} value={weight} onChange={setWeight} width="w-28" />
          <NumberBox id="rm-reps" label="Reps done" value={reps} onChange={setReps} max={12} />
        </div>
        <p className="text-sm text-muted">Use a set you finished with good form, taken close to failure. Sets of 2 to 10 reps give the best estimates. Over 12 reps, the formulas stop being reliable.</p>
      </div>
      <div className="flex flex-col bg-accent p-6 text-paper sm:p-8" aria-live="polite">
        {!ok ? (
          <p className="display text-3xl">Add a weight and 1 to 12 reps to see your one-rep max</p>
        ) : (
          <>
            <p><span className="display text-6xl tabular-nums">{show(Math.round(est.avg * 2) / 2)}</span></p>
            <p className="mt-2 text-lg font-semibold">Estimated one-rep max</p>
            <p className="mt-3 text-paper/90">Epley formula: {show(Math.round(est.epley * 2) / 2)}. Brzycki formula: {show(Math.round(est.brzycki * 2) / 2)}. We show the average.</p>
            <table className="mt-5 w-full border-t border-paper/30 text-left">
              <caption className="sr-only">Training weights as a percentage of your one-rep max</caption>
              <thead>
                <tr className="border-b border-paper/30 text-xs uppercase tracking-wider text-paper/75">
                  <th scope="col" className="py-2 font-semibold">Of max</th>
                  <th scope="col" className="py-2 text-right font-semibold">Weight</th>
                  <th scope="col" className="py-2 text-right font-semibold">Reps, roughly</th>
                </tr>
              </thead>
              <tbody>
                {PERCENTS.map((p) => (
                  <tr key={p} className="border-b border-paper/20">
                    <td className="py-2 tabular-nums">{p}%</td>
                    <td className="py-2 text-right font-semibold tabular-nums">{show(round((est.avg * p) / 100))}</td>
                    <td className="py-2 text-right tabular-nums">{Math.max(1, Math.round(30 * (100 / p - 1)))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-paper/75">Weights rounded to the nearest {step} {unit}, so they match the plates.</p>
          </>
        )}
      </div>
    </div>
  );
}
