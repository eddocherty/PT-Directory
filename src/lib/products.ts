// Shop catalogue. Prices are in pence (GBP). The PDFs live in private/plans/ and are
// only ever served by /api/download after Stripe confirms payment.
export type Product = {
  slug: string;
  name: string;
  short: string;
  description: string;
  price: number;
  file: string;
  pages: number;
  level: string;
  inside: string[];
  goal?: string; // trainer search goal to suggest afterwards
  /** Search-led page title (what people actually type into Google). Every fact must match the PDF. */
  seoTitle: string;
  metaDescription: string;
  /** Short facts shown as a ruled row, taken from the PDF cover. */
  facts: string[];
  /** "Is this plan for you?" ticks. */
  forWho: string[];
  /** How the plan is laid out. Describes the structure only: the sessions themselves stay in the PDF. */
  howItWorks: string[];
  /** Visible Q&As, also sent to Google as FAQ data. Answers must be true to the PDF. */
  faqs: { q: string; a: string }[];
  /** A bundle: the plans it contains (each downloaded as its own PDF). `file` is unused. */
  includes?: string[];
};

export const PRODUCTS: Product[] = [
  {
    slug: "beginner-gym-plan",
    name: "Your first 8 weeks in the gym",
    short: "Beginner gym plan",
    description:
      "A confidence-building plan for anyone new to the gym. Three full-body sessions a week, every exercise explained in plain English.",
    price: 600,
    file: "localpt-beginner-gym-plan.pdf",
    pages: 8,
    level: "Beginner",
    inside: [
      "8-week plan, 3 sessions a week",
      "Two full-body workouts using machines and dumbbells",
      "How heavy to go and when to add weight",
      "Step-by-step guide to 12 exercises",
      "Gym confidence tips and a printable training log",
    ],
    goal: "general-fitness",
    seoTitle: "Beginner gym workout plan: 8 weeks, printable PDF",
    metaDescription:
      "A printable 8-week beginner gym plan: 3 full-body sessions a week, 45 to 60 minutes, using machines and dumbbells, with every exercise explained. Instant PDF, £6.",
    facts: ["8 weeks", "3 sessions a week", "45 to 60 minutes", "No experience needed"],
    forWho: [
      "You’re new to the gym, or coming back after a long break",
      "You want to know exactly what to do when you walk in",
      "You can train three times a week for 45 to 60 minutes",
    ],
    howItWorks: [
      "You alternate two full-body workouts, Session A and Session B, three days a week with a rest day in between. Each workout has six exercises on machines and dumbbells you’ll find in most UK gyms, with a backup option when the kit is busy.",
      "Weeks 1 to 2 are for learning the moves with light weights. Weeks 3 to 5 add a third set and a little weight. Weeks 6 to 8 push on, with an optional cardio finisher and a week 8 check-in against your training log. A simple “reps in reserve” scale tells you how hard each set should feel, so you’re never guessing.",
    ],
    faqs: [
      { q: "Do I need any gym experience?", a: "No. The plan is written for complete beginners. Each of the 12 exercises has a plain-English how-to and a coaching tip, and there’s a page of gym confidence tips." },
      { q: "What equipment does it use?", a: "Standard gym kit: leg press, chest press, lat pulldown, seated cable row and dumbbells. Most exercises have an alternative in case a machine is taken." },
      { q: "How long does each session take?", a: "About 45 to 60 minutes, including an 8 to 10 minute warm-up and a 5 minute cool-down." },
      { q: "What do I do after week 8?", a: "The last pages give three options: repeat the 8 weeks with heavier weights, add a fourth session you enjoy, or work with a personal trainer for a plan built around you." },
    ],
  },
  {
    slug: "postnatal-return-plan",
    name: "Return to exercise after birth",
    short: "Postnatal return plan",
    description:
      "A gentle 12-week plan to rebuild your pelvic floor, core and everyday strength, for after your postnatal check and GP clearance.",
    price: 700,
    file: "localpt-postnatal-return-plan.pdf",
    pages: 9,
    level: "Postnatal",
    inside: [
      "Clear safety guidance and warning signs to look out for",
      "Breathing and daily pelvic floor routine",
      "Three phases over 12 weeks, at your own pace",
      "Home-based, no equipment needed to start",
      "Week 12 check-in before any higher-impact exercise",
    ],
    goal: "pre-post-natal",
    seoTitle: "Postnatal exercise plan: 12 weeks back to exercise after birth (PDF)",
    metaDescription:
      "A gentle 12-week postnatal exercise plan for after your GP check: breathing, pelvic floor, core and home strength in three phases, no equipment to start. Printable PDF, £7.",
    facts: ["12 weeks", "Short sessions", "Home based", "No equipment to start"],
    forWho: [
      "You’ve had your postnatal check and been told it’s OK to exercise",
      "You want short sessions you can do at home, around a baby",
      "You want to rebuild your pelvic floor and core before anything high-impact",
    ],
    howItWorks: [
      "The plan runs in three phases. Weeks 1 to 4, Reconnect: breathing, pelvic floor, gentle core work and daily walks, around 10 to 15 minutes a day. Weeks 5 to 8, Rebuild: bodyweight strength for legs, glutes and upper body three times a week, with longer walks. Weeks 9 to 12, Get stronger: add light weights or a resistance band and build up to brisk walks.",
      "Safety comes first. The opening pages list the signs that mean you should stop and get advice, and the plan ends with a week 12 check-in before you add running, jumping or HIIT.",
    ],
    faqs: [
      { q: "When can I start?", a: "Only after your postnatal check with your GP, usually 6 to 8 weeks after birth, and once you’ve been told it’s OK to exercise. If you had a caesarean, a difficult delivery, a significant tear or any complications, your recovery may take longer, so ask your GP or midwife what’s right for you." },
      { q: "Do I need any equipment?", a: "Not to start. Phases 1 and 2 use your bodyweight at home. From week 9 you add light weights or a resistance band." },
      { q: "Does it include running?", a: "No. Higher-impact exercise puts much more load on your pelvic floor. The plan finishes with a simple week 12 check-in to help you decide if you’re ready for more." },
      { q: "Is this medical advice?", a: "No. It’s general guidance and isn’t tailored to your body, birth or health history. It suggests seeing a women’s health physiotherapist if you can." },
    ],
  },
  {
    slug: "high-protein-guide",
    name: "Fuel your training",
    short: "High-protein eating guide",
    description:
      "Simple, balanced high-protein eating for gym-goers. Easy meals, a week of ideas, recipes and a shopping list. No calorie counting.",
    price: 500,
    file: "localpt-high-protein-guide.pdf",
    pages: 7,
    level: "All levels",
    inside: [
      "Three simple protein habits",
      "The training plate and protein foods at a glance",
      "A week of meal ideas, with vegetarian swaps",
      "Four easy recipes",
      "Common questions and a shopping list",
    ],
    goal: "muscle-gain",
    seoTitle: "High-protein eating guide for gym-goers: meals and recipes (PDF)",
    metaDescription:
      "A simple high-protein eating guide for people who train: three easy habits, a week of meal ideas with vegetarian swaps, four recipes and a shopping list. No calorie counting. PDF, £5.",
    facts: ["Easy meal ideas", "Vegetarian options", "Shopping list", "No calorie counting"],
    forWho: [
      "You train and want simple meals that support it",
      "You’d rather follow a few habits than count calories or grams",
      "You want ideas that work for meat-eaters and vegetarians",
    ],
    howItWorks: [
      "The guide sits on top of the NHS Eatwell Guide rather than replacing it. It starts with three simple protein habits, then shows a “training plate” for everyday meals and heavier training days, and a table of common protein foods from typical UK food labels.",
      "After that there’s a week of breakfast, lunch, dinner and snack ideas with vegetarian swaps, four easy recipes (overnight protein oats, a chicken and veg traybake, a vegan lentil chilli and a tofu stir-fry), answers to common questions and a shopping list.",
    ],
    faqs: [
      { q: "Is this a diet or weight-loss plan?", a: "No. It’s general healthy-eating information for adults who exercise. It makes no promises about weight or body shape." },
      { q: "Does it work for vegetarians?", a: "Yes. The week of meal ideas has vegetarian swaps, and two of the four recipes are meat-free: a vegan lentil chilli and a tofu and veg stir-fry." },
      { q: "Do I need protein shakes?", a: "No. The guide takes a food-first approach. Shakes can be a handy top-up if you’re busy, but they’re optional." },
      { q: "Who shouldn’t use it without advice?", a: "Speak to your GP or a registered dietitian first if you have kidney or liver disease, diabetes, a food allergy or intolerance, are pregnant or breastfeeding, are under 18, or have a history of disordered eating." },
    ],
  },
  {
    slug: "dumbbell-only-plan",
    name: "Dumbbells only",
    short: "Dumbbell-only plan",
    description:
      "An 8-week strength plan you can do at home with just a pair of dumbbells. Upper, lower and full-body days that get harder every week.",
    price: 600,
    file: "localpt-dumbbell-only-plan.pdf",
    pages: 7,
    level: "Beginner to intermediate",
    inside: [
      "8-week plan, 3 sessions a week",
      "Upper, lower and full-body workouts",
      "Six ways to progress without buying heavier weights",
      "Step-by-step guide to 12 exercises",
      "Printable training log",
    ],
    goal: "muscle-gain",
    seoTitle: "Dumbbell-only workout plan for home: 8 weeks, printable PDF",
    metaDescription:
      "An 8-week dumbbell workout plan you can do at home: upper, lower and full-body days, 3 sessions a week, 35 to 50 minutes, just a pair of dumbbells. Printable PDF, £6.",
    facts: ["8 weeks", "3 sessions a week", "35 to 50 minutes", "Just dumbbells"],
    forWho: [
      "You train at home, in a hotel or in a busy corner of the gym",
      "You have a pair of dumbbells, or adjustable ones",
      "You’re a beginner or have some training behind you",
    ],
    howItWorks: [
      "Three sessions a week with a rest day between each: an upper-body day, a lower-body day and a full-body day. Each session takes around 35 to 50 minutes.",
      "Weeks 1 to 2 are for finding the right weights. Weeks 3 to 4 build reps, then add an extra set to the first exercise each day. Week 5 is a lighter week to recover. Weeks 6 to 7 push harder with slower lowering and pauses, and week 8 is a test against your week 2 numbers. Because you can’t keep adding weight to fixed dumbbells, the plan shows six other ways to keep making it harder.",
    ],
    faqs: [
      { q: "What weight dumbbells do I need?", a: "Ideally a light pair and a heavier pair, or adjustable dumbbells. For many beginners, somewhere around 4 to 10 kg each covers most moves. Pick what lets you finish the reps with good form." },
      { q: "Do I need a bench?", a: "No. A sturdy bench, step or sofa edge and an exercise mat are optional extras." },
      { q: "How long are the sessions?", a: "About 35 to 50 minutes, three times a week." },
      { q: "What if my dumbbells start to feel light?", a: "That’s expected. The plan includes six ways to progress without buying heavier weights, so you can keep getting stronger with what you have." },
    ],
  },
  {
    slug: "first-half-marathon-plan",
    name: "My first half marathon",
    short: "First half marathon plan",
    description:
      "A 12-week plan to take you from regular 5K runner to half marathon finisher, with strength sessions, fuelling tips and a race-day checklist.",
    price: 700,
    file: "localpt-first-half-marathon-plan.pdf",
    pages: 7,
    level: "Can run 5K",
    inside: [
      "12-week plan: 3 runs plus 1 strength session a week",
      "Effort guide for easy, tempo and interval runs",
      "Strength routine for runners",
      "Kit, fuelling and pacing advice",
      "Race-week and race-morning checklists",
    ],
    goal: "endurance",
    seoTitle: "Beginner half marathon training plan: 12 weeks, printable PDF",
    metaDescription:
      "A 12-week first half marathon plan for 5K runners: 3 runs and 1 strength session a week, building to a 17 km long run, with race-day checklists. Printable PDF, £7.",
    facts: ["12 weeks", "3 runs a week", "+ 1 strength session", "Race-day checklists"],
    forWho: [
      "You can run for 30 minutes without stopping (about 5 km at an easy pace)",
      "You’ve run 2 or 3 times a week, most weeks, for the last month",
      "You can commit to 4 short sessions a week for 12 weeks",
    ],
    howItWorks: [
      "Each week has two shorter runs, one long run and a short strength session for runners. Your weekly distance builds from 18 km to about 35 km, with easier weeks in weeks 4 and 8 and your longest run, 17 km, in week 10 before you ease off into race week.",
      "Easy, tempo, interval and race-pace runs are explained with a simple effort scale and talk test. There’s also advice on kit, everyday eating, fuelling long runs and picking a race pace, plus race-week and race-morning checklists and a long-run log.",
    ],
    faqs: [
      { q: "I can’t run 5K yet. Can I still use it?", a: "Not straight away. Spend 4 to 8 weeks building up to 30 minutes of easy running first, for example with a couch-to-5K programme, then start the plan." },
      { q: "When should I start?", a: "Count back 12 weeks from your race day. Week 12 is race week." },
      { q: "Is it in kilometres or minutes?", a: "Kilometres. If you’d rather run by time, an easy kilometre takes most beginners 6 to 8 minutes." },
      { q: "What’s the longest run?", a: "17 km in week 10. You don’t need to run the full 21.1 km before race day." },
    ],
  },
  {
    slug: "new-year-plan-bundle",
    name: "The New Year starter bundle",
    short: "All 5 plans bundle",
    description:
      "All five LocalPT plans in one go: the beginner gym plan, the dumbbell-only plan, the high-protein guide, the postnatal return plan and the first half marathon plan. Five printable PDFs.",
    price: 1900,
    file: "",
    pages: 0, // worked out below from the plans it contains
    level: "Every level",
    inside: [
      "Your first 8 weeks in the gym (beginner gym plan)",
      "8-week dumbbell-only plan for home or gym",
      "High-protein everyday eating guide",
      "12-week return to exercise after birth",
      "12-week first half marathon plan",
    ],
    seoTitle: "Training plan bundle: 5 printable PDF workout and nutrition plans",
    metaDescription:
      "All five LocalPT plans in one bundle: beginner gym, dumbbell-only, high-protein eating, postnatal return and first half marathon. Five printable PDFs, £19 instead of £31.",
    facts: ["5 printable PDFs", "Gym, home, road and kitchen", "£12 less than buying separately", "Can be sent as a gift"],
    forWho: [
      "You want a plan for now and one for later in the year",
      "You’re buying for a household where people train in different ways",
      "You’re giving it as a present and aren’t sure which plan they’d pick",
    ],
    howItWorks: [
      "You get all five plans as separate printable PDFs, straight after paying. Each one is the full plan sold in the shop, with its own safety page, so you can start with whichever fits now and keep the others for later.",
      "Buying it as a present? Tick the gift box before you pay and add their name and a message. Every PDF then opens with a gift page made out to them, ready to forward or print.",
    ],
    faqs: [
      { q: "Is it the same as buying the five plans separately?", a: "Yes. The bundle has the same five PDFs as the separate plans, for £19 instead of £31." },
      { q: "Can I give it as a present?", a: "Yes. Tick the gift box and add their name and a short message. Each PDF starts with a gift page made out to them, which you can forward by email or print." },
      { q: "Is the postnatal plan suitable for everyone?", a: "No. It’s for after your postnatal check and GP clearance. Each plan’s first pages say who it suits and when to stop and get advice." },
    ],
    includes: ["beginner-gym-plan", "dumbbell-only-plan", "high-protein-guide", "postnatal-return-plan", "first-half-marathon-plan"],
  },
];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const formatPrice = (pence: number) => `£${(pence / 100).toFixed(pence % 100 ? 2 : 0)}`;

export const FROM_PRICE = formatPrice(Math.min(...PRODUCTS.map((p) => p.price)));

/** The five single plans (everything except bundles). Use this wherever a list shows "a plan". */
export const PLANS = PRODUCTS.filter((p) => !p.includes);
export const BUNDLE = PRODUCTS.find((p) => p.includes)!;
BUNDLE.pages = BUNDLE.includes!.reduce((n, s) => n + (getProduct(s)?.pages ?? 0), 0);
/** What the five plans cost bought one at a time. */
export const PLANS_TOTAL = PLANS.reduce((n, p) => n + p.price, 0);

/** The single plans an order gives you: a bundle's contents, or the plan itself. */
export const planFiles = (p: Product): Product[] => (p.includes ? p.includes.map((s) => getProduct(s)!).filter(Boolean) : [p]);

/** Checkout add-on: a second plan at a small price, ticked on the plan page. */
export const ADDON_PRICE = 300;
export function addonFor(slug: string): Product | undefined {
  const p = getProduct(slug);
  if (!p || p.includes) return undefined;
  return getProduct(slug === "high-protein-guide" ? "beginner-gym-plan" : "high-protein-guide");
}

/** Gift details, kept short so they fit Stripe metadata and one PDF page. */
export const GIFT_LIMITS = { to: 40, from: 40, message: 240 };

/** The plan that best fits what someone is searching for, or a trainer's specialisms. */
export function pickPlan(goals: string[] = [], styles: string[] = []): Product {
  const has = (...xs: string[]) => xs.some((x) => goals.includes(x) || styles.includes(x));
  const slug = has("pre-post-natal") ? "postnatal-return-plan"
    : has("running", "endurance", "marathon") ? "first-half-marathon-plan"
    : has("nutrition") ? "high-protein-guide"
    : has("muscle-gain", "strength", "bodybuilding", "kettlebells") ? "dumbbell-only-plan"
    : "beginner-gym-plan";
  return getProduct(slug)!;
}

/** Every single plan an order can download: the plan (or a bundle's five), plus a ticked add-on. */
export function orderPlans(slug: string, meta: Record<string, string> = {}): Product[] {
  const p = getProduct(slug);
  if (!p) return [];
  const out = planFiles(p);
  const addon = meta.addon && addonFor(slug)?.slug === meta.addon ? getProduct(meta.addon) : undefined;
  if (addon && !out.includes(addon)) out.push(addon);
  return out;
}
