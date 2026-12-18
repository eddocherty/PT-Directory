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

/* ------------------------------------------------------------------------------------------------------------ */

/** Tanaka's estimate of maximum heart rate, which fits adults better than the old 220 minus age. */
export const maxHeartRate = (age: number) => Math.round(208 - 0.7 * age);

const ZONES = [
  { n: 1, name: "Very easy", from: 50, to: 60, use: "Warm-ups, cool-downs and recovery days" },
  { n: 2, name: "Easy", from: 60, to: 70, use: "Long, chatty runs and rides that build your base" },
  { n: 3, name: "Steady", from: 70, to: 80, use: "Comfortably hard: you can talk in short sentences" },
  { n: 4, name: "Hard", from: 80, to: 90, use: "Threshold and tempo work, a few words at a time" },
  { n: 5, name: "Maximum", from: 90, to: 100, use: "Short intervals and sprints, no talking" },
];

/** Heart rate zones from age, with the Karvonen method when a resting heart rate is given. */
export function heartRateZones(age: number, resting?: number) {
  const max = maxHeartRate(age);
  const r = resting && resting >= 30 && resting <= 110 ? resting : undefined;
  const at = (p: number) => Math.round(r ? r + ((max - r) * p) / 100 : (max * p) / 100);
  return { max, karvonen: !!r, zones: ZONES.map((z) => ({ ...z, low: at(z.from), high: at(z.to) })) };
}

export function HeartRateTool() {
  const [age, setAge] = useState("35");
  const [rest, setRest] = useState("");
  const a = Number(age) || 0;
  const ok = a >= 12 && a <= 100;
  const res = heartRateZones(a, Number(rest) || undefined);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-8 border border-line p-6 sm:p-8">
        <div className="flex flex-wrap items-end gap-3">
          <NumberBox id="hr-age" label="Age" value={age} onChange={setAge} max={100} />
          <NumberBox id="hr-rest" label="Resting heart rate (optional)" value={rest} onChange={setRest} max={110} />
        </div>
        <p className="text-sm text-muted">For your resting heart rate, count your pulse for a minute when you wake up, before you get out of bed, or use the number from your watch. Adding it makes the zones fit you better.</p>
      </div>
      <div className="flex flex-col bg-accent p-6 text-paper sm:p-8" aria-live="polite">
        {!ok ? (
          <p className="display text-3xl">Add your age to see your heart rate zones</p>
        ) : (
          <>
            <p><span className="display text-6xl tabular-nums">{res.max}</span><span className="ml-2 text-lg font-semibold">beats a minute</span></p>
            <p className="mt-2 text-paper/90">Your estimated maximum heart rate. {res.karvonen ? "Zones use your heart rate reserve (the Karvonen method), so they allow for your resting heart rate." : "Zones are a share of that maximum."}</p>
            <ul className="mt-5 border-t border-paper/30">
              {res.zones.map((z) => (
                <li key={z.n} className="flex items-baseline justify-between gap-4 border-b border-paper/20 py-2.5">
                  <span>
                    <span className="font-semibold">Zone {z.n}: {z.name}</span>
                    <span className="block text-xs text-paper/80">{z.use}</span>
                  </span>
                  <span className="whitespace-nowrap font-semibold tabular-nums">{z.low}–{z.high} bpm</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-paper/75">An estimate: real maximums vary by 10 beats or more either way. If you take medication that affects heart rate, ask your GP which numbers to use.</p>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------ */

type MacroGoal = "lose" | "keep" | "gain";
const MACRO_GOALS: Record<MacroGoal, { label: string; kcal: number; protein: number }> = {
  lose: { label: "Lose fat", kcal: -500, protein: 2 },
  keep: { label: "Stay the same", kcal: 0, protein: 1.6 },
  gain: { label: "Build muscle", kcal: 250, protein: 1.8 },
};

/** Daily calories and grams of protein, fat and carbohydrate. Protein by body weight, fat at a quarter of calories, carbs the rest. */
export function macros(kcal: number, kg: number, goal: MacroGoal) {
  const protein = Math.round(kg * MACRO_GOALS[goal].protein);
  const fat = Math.round(Math.max((kcal * 0.25) / 9, kg * 0.6));
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { protein, fat, carbs };
}

export function MacroTool() {
  const [sex, setSex] = useState<Sex>("female");
  const [age, setAge] = useState("35");
  const [level, setLevel] = useState<Level>("light");
  const [goal, setGoal] = useState<MacroGoal>("keep");
  const [meals, setMeals] = useState("3");
  const h = useHeight();
  const w = useWeight("mac");
  const a = Number(age) || 0;
  const ok = a >= 18 && a <= 100 && h.cm >= 120 && h.cm <= 230 && w.kg >= 35 && w.kg <= 250;
  const keep = Math.round((mifflin(sex, w.kg, h.cm, a) * ACTIVITY[level].factor) / 10) * 10;
  const floor = sex === "male" ? 1500 : 1200;
  const kcal = Math.max(floor, keep + MACRO_GOALS[goal].kcal);
  const m = macros(kcal, w.kg, goal);
  const n = Math.min(6, Math.max(1, Number(meals) || 3));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-8 border border-line p-6 sm:p-8">
        <div>
          <p className="font-semibold">Your goal</p>
          <Options<MacroGoal> name="Goal" value={goal} onChange={setGoal} options={(Object.keys(MACRO_GOALS) as MacroGoal[]).map((k) => ({ value: k, label: MACRO_GOALS[k].label }))} />
        </div>
        <div>
          <p className="font-semibold">Sex</p>
          <Options<Sex> name="Sex" value={sex} onChange={setSex} options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <NumberBox id="mac-age" label="Age" value={age} onChange={setAge} max={100} />
          <NumberBox id="mac-meals" label="Meals a day" value={meals} onChange={setMeals} max={6} />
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
          <p className="display text-3xl">Add your age, height and weight to see your macros</p>
        ) : (
          <>
            <p><span className="display text-6xl tabular-nums">{fmt(kcal)}</span><span className="ml-2 text-lg font-semibold">calories a day</span></p>
            <p className="mt-2 text-paper/90">Split into protein, fat and carbohydrate. Per meal assumes {n} {n === 1 ? "meal" : "meals"} a day.</p>
            <table className="mt-5 w-full border-t border-paper/30 text-left">
              <caption className="sr-only">Daily macronutrients</caption>
              <thead>
                <tr className="border-b border-paper/30 text-xs uppercase tracking-wider text-paper/75">
                  <th scope="col" className="py-2 font-semibold">Macro</th>
                  <th scope="col" className="py-2 text-right font-semibold">A day</th>
                  <th scope="col" className="py-2 text-right font-semibold">Per meal</th>
                  <th scope="col" className="py-2 text-right font-semibold">Calories</th>
                </tr>
              </thead>
              <tbody>
                {([["Protein", m.protein, 4], ["Fat", m.fat, 9], ["Carbohydrate", m.carbs, 4]] as const).map(([label, g, per]) => (
                  <tr key={label} className="border-b border-paper/20">
                    <td className="py-2">{label}</td>
                    <td className="py-2 text-right font-semibold tabular-nums">{g} g</td>
                    <td className="py-2 text-right tabular-nums">{Math.round(g / n)} g</td>
                    <td className="py-2 text-right tabular-nums">{fmt(g * per)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {keep + MACRO_GOALS[goal].kcal < floor && <p className="mt-3 text-sm text-paper/90">We’ve kept you at {fmt(floor)} calories, because going lower makes it hard to get enough nutrition. A smaller cut and more movement is the safer route.</p>}
            <p className="mt-3 text-xs text-paper/75">An estimate to start from. Weigh in weekly and adjust carbohydrate first if your weight isn’t moving the way you want.</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Link href="/shop/high-protein-guide" className="btn-light">High-protein meal guide <Arrow /></Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------ */

/** US Navy tape-measure estimate of body fat. Measurements in centimetres. */
export function navyBodyFat(sex: Sex, cm: { height: number; waist: number; neck: number; hip: number }) {
  const inch = (x: number) => x / 2.54;
  const [h, w, n, hip] = [inch(cm.height), inch(cm.waist), inch(cm.neck), inch(cm.hip)];
  const v =
    sex === "male"
      ? 86.01 * Math.log10(w - n) - 70.041 * Math.log10(h) + 36.76
      : 163.205 * Math.log10(w + hip - n) - 97.684 * Math.log10(h) - 78.387;
  return Number.isFinite(v) ? Math.round(v * 10) / 10 : NaN;
}

// The American Council on Exercise's body fat categories.
const FAT_BANDS: Record<Sex, { name: string; from: number }[]> = {
  female: [{ name: "Essential fat", from: 10 }, { name: "Athletes", from: 14 }, { name: "Fitness", from: 21 }, { name: "Average", from: 25 }, { name: "Above average", from: 32 }],
  male: [{ name: "Essential fat", from: 2 }, { name: "Athletes", from: 6 }, { name: "Fitness", from: 14 }, { name: "Average", from: 18 }, { name: "Above average", from: 25 }],
};

export function BodyFatTool() {
  const [sex, setSex] = useState<Sex>("female");
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [waist, setWaist] = useState("80");
  const [neck, setNeck] = useState("34");
  const [hip, setHip] = useState("100");
  const h = useHeight();
  const toCm = (v: string) => (Number(v) || 0) * (unit === "in" ? 2.54 : 1);
  const m = { height: h.cm, waist: toCm(waist), neck: toCm(neck), hip: toCm(hip) };
  const ok = h.cm >= 120 && h.cm <= 230 && m.neck >= 20 && m.waist > m.neck && m.waist <= 200 && (sex === "male" || m.hip >= 50);
  const bf = ok ? navyBodyFat(sex, m) : NaN;
  const valid = Number.isFinite(bf) && bf >= 2 && bf <= 60;
  const bands = FAT_BANDS[sex];
  const band = [...bands].reverse().find((b) => bf >= b.from) ?? bands[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-8 border border-line p-6 sm:p-8">
        <div>
          <p className="font-semibold">Sex</p>
          <Options<Sex> name="Sex" value={sex} onChange={setSex} options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} />
          <p className="mt-2 text-xs text-muted">The formulas differ because men and women tend to store fat in different places.</p>
        </div>
        {h.field}
        <div>
          <p className="font-semibold">Tape measurements</p>
          <Options<"cm" | "in"> name="Tape units" value={unit} onChange={setUnit} options={[{ value: "cm", label: "Centimetres" }, { value: "in", label: "Inches" }]} />
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <DecimalBox id="bf-waist" label={`Waist (${unit})`} value={waist} onChange={setWaist} />
            <DecimalBox id="bf-neck" label={`Neck (${unit})`} value={neck} onChange={setNeck} />
            {sex === "female" && <DecimalBox id="bf-hip" label={`Hips (${unit})`} value={hip} onChange={setHip} />}
          </div>
          <p className="mt-3 text-sm text-muted">
            {sex === "male" ? "Waist: round your middle at the level of your belly button." : "Waist: round the narrowest part of your middle."} Neck: just below the Adam’s apple.{sex === "female" && " Hips: round the widest part of your bottom."} Keep the tape level and snug, and breathe out normally.
          </p>
        </div>
      </div>
      <div className="flex flex-col bg-accent p-6 text-paper sm:p-8" aria-live="polite">
        {!valid ? (
          <p className="display text-3xl">Add your height and tape measurements to see your body fat</p>
        ) : (
          <>
            <p><span className="display text-6xl tabular-nums">{bf.toFixed(1)}%</span></p>
            <p className="mt-2 text-lg font-semibold">Estimated body fat: {band?.name.toLowerCase()} range</p>
            <ul className="mt-5 border-t border-paper/30">
              {bands.map((b, i) => (
                <Row key={b.name} label={b.name} value={i + 1 < bands.length ? `${b.from}–${bands[i + 1].from - 1}%` : `${b.from}% and over`} strong={b === band} />
              ))}
            </ul>
            <p className="mt-3 text-xs text-paper/75">The US Navy tape method is usually within 3 to 4 percentage points of a lab scan. Measure the same way each time and watch the trend rather than one number.</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Link href="/tools/calorie-calculator" className="btn-light">Work out your calories <Arrow /></Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
