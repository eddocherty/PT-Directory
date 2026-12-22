/**
 * The Articles section: practical pieces on choosing a trainer, plus softer features on training, running,
 * Pilates and how exercise fits into ordinary life. Plain UK English, general guidance only.
 *
 * House rules for every piece: no free workout plans (the structured plans are sold in the shop, so point
 * there instead), no prices, no invented quotes, experts or statistics, NHS or UK guidance where health is
 * involved, and at least two links to other pages on the site.
 * One agreed exception on prices (ed, Dec 2026): the cost piece quotes national ranges from named, dated published
 * guides. It never shows what any listed trainer charges.
 *
 * To add a piece: copy one below, give it a new slug, set `status: "draft"` while it is being reviewed (drafts
 * only appear on preview links, never on the live site), then remove `status` to publish it.
 *
 * To schedule a piece, remove `status` and give it a future `published` date: it stays hidden on the live site
 * until that day (UK time), then appears on its own. The pages that list articles re-check every few hours.
 */
import type { AdPlacementKey } from "./affiliates";

export const SECTIONS = [
  { slug: "choosing", name: "Choosing a trainer" },
  { slug: "training", name: "Training" },
  { slug: "running", name: "Running and athletics" },
  { slug: "pilates-yoga", name: "Pilates and yoga" },
  { slug: "nutrition", name: "Nutrition" },
  { slug: "body-mind", name: "Body and mind" },
  { slug: "for-trainers", name: "For trainers" },
] as const;
export type SectionSlug = (typeof SECTIONS)[number]["slug"];
export const sectionName = (slug: SectionSlug) => SECTIONS.find((x) => x.slug === slug)!.name;

/**
 * A small table shown under a section's paragraphs. One cell per `head` column; a row may carry one extra cell at the
 * end, a web address, which links the row's first cell to where its figures came from.
 */
export type ArticleTable = { caption: string; head: string[]; rows: string[][] };

export type Article = {
  slug: string;
  /** The search-friendly title, used for the browser tab and Google. */
  title: string;
  /** The punchier magazine headline shown on the page and in lists. Must stay true to the piece. */
  headline: string;
  /** One sentence for the meta description, the standfirst and the index. */
  summary: string;
  /** First published, and last properly revised. YYYY-MM-DD. */
  published: string;
  updated: string;
  section: SectionSlug;
  /** "draft" pieces show on preview links only. */
  status?: "draft";
  /** A shop plan (products.ts slug) to point to for readers who want something structured to follow. */
  shop?: string;
  /**
   * The cover photo, stored at public/articles/<slug>.jpg. Only free-licence stock (Unsplash or Pexels) or photos
   * we own, never images found through Google. `source` is the photo's page, kept as the licence record.
   */
  photo: { alt: string; credit: string; source: string };
  /** Affiliate links (src/lib/affiliates.ts) shown after section `at` (counted from 0). Kit-related pieces only. */
  ads?: { placement: AdPlacementKey; at: number };
  /** "The short version": three snappy takeaways, each already said in the piece. */
  quick: string[];
  /** One big-number callout, shown after section `at` (counted from 0). Only facts the piece itself states. */
  callout?: { at: number; big: string; text: string };
  /** Lists every trainer whose listing mentions `term`, at the end of the piece. For subjects that aren't a specialism. */
  mentions?: { term: string; heading: string; intro: string };
  sections: { heading: string; body: string[]; table?: ArticleTable }[];
  related: { href: string; label: string }[];
};

const ALL_ARTICLES: Article[] = [
  {
    slug: "hyrox-for-beginners",
    title: "HYROX for beginners: what it is and how to get ready",
    headline: "Your first HYROX: what you're really signing up for",
    summary: "Eight 1 km runs, eight workout stations and a lot of noise. What a first HYROX involves, which division to pick, and what to work on before race day.",
    published: "2026-12-22",
    updated: "2026-12-22",
    section: "training",
    photo: { alt: "A man in a black T-shirt grimaces as he lunges with a heavy sandbag across his shoulders at an indoor race", credit: "Grace Anne Bobadilla", source: "https://unsplash.com/photos/man-performing-lunges-with-a-heavy-sandbag-in-a-gym-S2u10SEGh_Y" },
    quick: [
      "Half the race is running: 8 km in all, split into eight 1 km runs with a workout station after each.",
      "Doubles and relay are the gentlest ways in, because you share the stations.",
      "Practise the stations when you're already tired. That's the part that surprises people.",
    ],
    callout: { at: 0, big: "8 + 8", text: "eight 1 km runs and eight workout stations, always in the same order" },
    shop: "beginner-gym-plan",
    mentions: { term: "hyrox", heading: "Trainers who mention HYROX", intro: "Independent UK trainers and studios whose listing mentions HYROX. Contact them direct to ask what they offer now." },
    sections: [
      {
        heading: "What actually happens",
        body: [
          "HYROX is an indoor race that mixes running with gym work. You run 1 km, do a workout station, then go back out and run again, eight times over. The stations come in a fixed order: SkiErg, sled push, sled pull, burpee broad jumps, rowing, farmers carry, sandbag lunges and wall balls.",
          "Because every race uses the same format, you know exactly what's coming, and you can compare your time with your last one. It also means you can train for it properly. There are no surprises on the day except how your legs feel after the sled.",
          "HYROX's own support pages say most people finish in about 90 minutes, that some take over three hours, and that there's no official time cap. So nobody is going to pull you off the course for being slow.",
        ],
      },
      {
        heading: "Pick the right way in",
        body: [
          "There are four main options. Open is the standard solo race. Pro is the same race with heavier weights. In Doubles, you and a partner run every kilometre together and split the stations however you like. In a relay, four people share the race, and each does two runs and two stations. Nobody has to qualify for any of them.",
          "If you've never done one, Doubles is a friendly place to start. You still cover the full 8 km, but you get a breather while your partner works. A relay asks for the least running and is a good one for a group of friends or a team from work.",
          "The weights matter when you choose. In Open, the sled push is 102 kg for women and 152 kg for men, including the sled. In Pro it's 152 kg and 202 kg. Our HYROX page has the full table for every station.",
        ],
      },
      {
        heading: "Get your running right first",
        body: [
          "It's easy to look at the sleds and forget that the running is the biggest single part of the race. If 5 km without stopping feels hard today, start there. A parkrun on a Saturday morning is a free way to see where you are.",
          "Once 5 km feels comfortable, practise running at a pace you could hold while talking in short sentences. Most first-timers set off too fast because of the crowd and the music, then pay for it at the sled push, which is only the second station.",
        ],
      },
      {
        heading: "Then get strong enough for the stations",
        body: [
          "You don't need to be a weightlifter. You do need legs that can squat, lunge and push for a long time, a back that stays steady, and a grip that lasts 200 m with a kettlebell in each hand. General strength work twice a week covers most of that, built up gradually.",
          "Technique saves more energy than you'd think. Body angle on the sled, a steady rhythm on the rowing machine and a proper squat on wall balls all make the same work feel easier. This is where an hour with a trainer pays off, because it's hard to see your own mistakes.",
          "Then join the two halves together. Run a little, do a station, run again. Running on heavy legs is the skill HYROX really tests, and you only get used to it by doing it. Keep those sessions short to begin with.",
        ],
      },
      {
        heading: "How long you need",
        body: [
          "That depends on where you start. If you already run and lift every week, a couple of months of more specific training may be plenty. If you're new to both, give yourself longer and aim for a later event. There are UK races from January to May 2027, so you don't have to rush into the first one.",
          "Build up slowly and take rest days. If you have a heart condition, an injury, or you haven't exercised for a long time, speak to your GP before you start training hard.",
        ],
      },
      {
        heading: "On the day",
        body: [
          "Wear shoes you've already trained in, with enough grip for the sleds. Closed-toe shoes are required by the rulebook. Don't bring your own chalk: only the chalk supplied at the event is allowed, and only at the sled pull and farmers carry. Using your own costs you a two-minute penalty. Headphones are banned too, so practise without your playlist.",
          "You need to be at least 16 on race day. Read the rulebook for your division before you go, because small things count: a wall ball that misses the target has to be done again.",
          "Start slower than feels right, walk through the busy area between the run and the station if you need to, and break the wall balls into small sets before you have to.",
        ],
      },
      {
        heading: "Finding someone to help",
        body: [
          "Look for a trainer who has raced HYROX or coached people through it, and ask what a normal week would look like for you. If there isn't one nearby, a running coach and a strength coach between them cover nearly everything, and plenty of trainers work online.",
          "Good questions to ask: have you got a sled and wall balls I can practise on, how would you fit running around my strength sessions, and what would you change if I picked up a niggle.",
        ],
      },
    ],
    related: [
      { href: "/hyrox", label: "HYROX UK dates, stations and weights" },
      { href: "/specialisms/functional", label: "Functional training coaches" },
      { href: "/specialisms/running", label: "Running coaches" },
      { href: "/articles/how-to-start-lifting-weights", label: "How to start lifting weights" },
    ],
  },
  {
    slug: "menopause-and-exercise",
    title: "Menopause and exercise: what helps, and finding a trainer",
    headline: "Menopause changes your body. Here's why lifting something heavy helps",
    summary: "What the NHS and menopause charities say about exercise during perimenopause and menopause, what it can't promise, and UK trainers who work with it.",
    published: "2026-12-22",
    updated: "2026-12-22",
    section: "body-mind",
    photo: { alt: "A woman with short grey hair works out on a cross trainer in a bright gym", credit: "Centre for Ageing Better", source: "https://unsplash.com/photos/a-person-working-out-in-a-gym-dHHcDjMcN_I" },
    quick: [
      "Strength work and weight-bearing exercise matter most, because muscle and bone are both affected by falling oestrogen.",
      "Exercise can help with mood and sleep. The evidence that it stops hot flushes isn't there yet.",
      "Menopause coach isn't a protected title, so ask any trainer what training they've done.",
    ],
    callout: { at: 2, big: "2 days", text: "a week of muscle-strengthening activity, at least: the NHS advice for adults aged 19 to 64" },
    shop: "beginner-gym-plan",
    mentions: { term: "menopaus", heading: "Trainers who mention menopause", intro: "Independent UK trainers and Pilates instructors whose listing mentions menopause or perimenopause, by town. Contact them direct." },
    sections: [
      {
        heading: "Why everyone is suddenly talking about weights",
        body: [
          "Menopause usually happens between 45 and 55, and the years leading up to it, called perimenopause, can bring symptoms long before periods stop. Hot flushes get the headlines. Two quieter changes matter just as much for how you'll feel in ten or twenty years: you lose muscle more easily, and you lose bone.",
          "Oestrogen helps to protect your bones, so as it falls, the risk of osteoporosis goes up. Women's Health Concern, the patient arm of the British Menopause Society, also links menopause with losing muscle, which slows down how much energy your body uses at rest. Exercise won't replace the hormone, but it works directly on both muscle and bone.",
        ],
      },
      {
        heading: "What exercise can do, and what it can't",
        body: [
          "The NHS lists regular exercise among the things that can help with menopause, alongside rest, regular sleep routines and eating well. It suggests it for mood changes, and says to focus on weight-bearing exercise to build strength.",
          "Hot flushes are less clear. The NHS includes regular exercise in its list of things to try. But when Cochrane, which weighs up all the trials on a question, looked at five studies in 2014, it said there wasn't enough evidence to show whether exercise works as a treatment for hot flushes and night sweats.",
          "So be wary of anyone who promises that a workout will get rid of your symptoms. If yours are getting in the way of your life, talk to your GP, a practice nurse or a pharmacist about the treatments available, including HRT. Exercise sits alongside that. It isn't instead of it.",
        ],
      },
      {
        heading: "The three kinds worth having in your week",
        body: [
          "Women's Health Concern describes three types of exercise as equally important: strength, steps and restorative.",
          "Strength means asking your muscles to work against something: weights, resistance bands, machines or your own body. The Royal Osteoporosis Society suggests two or three days a week with a day's rest in between, using a weight you can lift 8 to 12 times with good technique. When 12 feels easy, go a little heavier.",
          "Steps means weight-bearing movement, where your feet and legs carry you: brisk walking, dancing, running or climbing stairs. Swimming and cycling are great for your heart, but they don't load your bones in the same way. A 15-minute walk at lunch and another in the evening is a fine start.",
          "Restorative means things like yoga and Pilates, which help you move well, relax and keep your balance. They're a good partner for strength work, though gentle classes on their own may not load your muscles enough to replace it.",
        ],
      },
      {
        heading: "If you haven't exercised in years",
        body: [
          "Start smaller than you think you should. Getting up from a chair without using your hands, press-ups against a kitchen worktop and carrying shopping are all strength work. Do them regularly and add a bit when they get easy.",
          "Check with your doctor or a physiotherapist first if you have osteoporosis with broken bones or spinal fractures, or a health condition you're worried about. If leaking, heaviness or pelvic floor problems put you off exercising, ask to see a women's health physiotherapist. It's common, and there's help for it.",
          "Some weeks will be worse than others. If you've slept for three hours because of night sweats, a walk counts. A good trainer will change the session, not tell you off.",
        ],
      },
      {
        heading: "How to choose a trainer who gets it",
        body: [
          "Plenty of trainers now call themselves menopause coaches. It isn't a protected title, so ask what they've studied and who with. For personal training, look for a Level 3 qualification and insurance first, then any extra menopause or pelvic floor training on top.",
          "Then ask how they'd work with you. Will they include proper strength work? What would they change on a day when you're exhausted? Do they know when to send you to your GP or a physio? A trainer shouldn't be advising you on HRT or telling you to stop a treatment.",
          "If you'd rather train with a woman, or away from a busy gym, say so. Some trainers work from a private studio, come to your home or coach online.",
        ],
      },
      {
        heading: "Where this advice comes from",
        body: [
          "This piece uses the NHS pages on menopause and preventing osteoporosis, the Women's Health Concern factsheet on exercise in menopause, the Royal Osteoporosis Society's strength exercise guidance and Cochrane's 2014 review of exercise for hot flushes. It's general information, so speak to your GP about your own symptoms.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/female-personal-trainers", label: "Female personal trainers" },
      { href: "/specialisms/strength", label: "Strength coaches" },
      { href: "/specialisms/older-adults", label: "Trainers for healthy ageing" },
      { href: "/articles/personal-training-for-over-50s", label: "Personal training for over 50s" },
    ],
  },
  {
    slug: "personal-training-in-parks-licence-uk",
    title: "Do personal trainers need a licence to train in parks? UK council fees",
    headline: "Can you run PT sessions in the park? Usually, if you ask first",
    summary: "Many UK councils and the Royal Parks charge personal trainers and bootcamps for a licence to use their parks. What seven of them charge, the paperwork they ask for, and how to check your own council's rules.",
    published: "2026-12-21",
    updated: "2026-12-21",
    section: "for-trainers",
    photo: { alt: "A circle of people warming up on the grass in the sun with a trainer in a blue T-shirt", credit: "Alejandro Stuardo", source: "https://unsplash.com/photos/group-exercising-on-sunny-grass-field-d_wwYvyReX8" },
    quick: [
      "Many councils want a licence before you charge clients to train in their parks.",
      "Fees run from £100 a year for one weekly class to thousands for big groups in London.",
      "Expect to show insurance, a risk assessment, first aid and your qualifications.",
    ],
    callout: { at: 0, big: "£100", text: "What Bournemouth, Christchurch and Poole charge for one weekly class for a year. The Royal Parks charge from £280 a year, plus VAT, for one-to-one training." },
    sections: [
      {
        heading: "Do you need permission?",
        body: [
          "Often, yes. A park feels public, but it belongs to someone, usually the council, and running a business on it is different from going for a jog. Many councils ask trainers to hold a licence or permit, and some apply it to one-to-one sessions as well as bootcamps.",
          "There's no single UK rule. Each council sets its own, and some don't charge at all. Southwark's licence covers anyone delivering fitness sessions in its parks, even free ones. Bristol only asks for one if you charge.",
        ],
      },
      {
        heading: "What it costs: seven examples",
        body: [
          "These are the fees each organisation listed on its own website when we checked on 21 December 2026. They're worked out in different ways, so read the small print before comparing them.",
        ],
        table: {
          caption: "Park licence fees for trainers, checked 21 December 2026",
          head: ["Where", "What they charge"],
          rows: [
            ["Royal Parks, London (one or two clients)", "£280 to £600 a year plus VAT, depending on the park and sessions a week", "https://www.royalparks.org.uk/commercial-licences/fitness-training-licences"],
            ["Royal Parks, London (groups of 3 to 20)", "£1,000 to £9,000 a year plus VAT", "https://www.royalparks.org.uk/commercial-licences/fitness-training-licences"],
            ["Southwark (five or fewer clients)", "£365 a year for 1 to 3 sessions a week, £625 for 4 to 7", "https://southwark.gov.uk/business-and-licences/licences/business-licences/parks-exercise-licence/parks-exercise-licence-fees"],
            ["Merton (up to 10 clients)", "£308 a year plus VAT for 1 to 3 sessions a week, £441 for 4 or 5", "https://www.merton.gov.uk/leisure-recreation-and-culture/parks-and-open-spaces/parks-and-recreation-grounds/training-permits"],
            ["Ealing", "£67 to £2,335, based on how many people could attend over the year", "https://www.ealing.gov.uk/info/201132/parks_and_open_spaces/2380/fitness_in_parks/2"],
            ["Bristol", "£400 a year plus VAT for one park, £600 for up to seven, plus a £50 application fee. The Downs cost more", "https://www.bristol.gov.uk/residents/museums-parks-sports-and-culture/parks-and-open-spaces/what-you-can-do-in-our-parks-and-green-spaces/business-activities-parks-green-spaces/business-licensing-outdoor-activities-dog-walking"],
            ["Bath and North East Somerset", "£1,009.80 for 12 months or £505.20 for 3, plus a £138.60 application fee, VAT included", "https://www.bathnes.gov.uk/using-parks-run-fitness-training-sessions"],
            ["Bournemouth, Christchurch and Poole", "£100 a year for each weekly session", "https://www.bcpcouncil.gov.uk/leisure-culture-and-local-heritage/sports-and-activities/fitness-activities-in-our-parks"],
          ],
        },
      },
      {
        heading: "Small business? Ask about discounts",
        body: [
          "Bristol takes 75% off for local businesses turning over less than £15,000 a year, and 50% off between £15,000 and £25,000, if you use seven parks or fewer. Merton sells a two-month trial permit at half the advertised fee. Southwark lets you pay monthly.",
          "None of that helps if you don't ask, so ring or email the parks team before you decide an outdoor class can't pay its way.",
        ],
      },
      {
        heading: "The paperwork they ask for",
        body: [
          "The lists are similar everywhere. Expect to send proof of public liability insurance, a risk assessment for each place you train, your instructor certificates and a first aid certificate. If you work with under-18s you'll usually need a DBS check too.",
          "Look closely at the insurance figure. Merton, Bath and North East Somerset, and Bournemouth, Christchurch and Poole all ask for £5 million of public liability cover, which is more than some basic policies include.",
        ],
      },
      {
        heading: "Rules that catch people out",
        body: [
          "A licence rarely means you can set up anywhere, any time. Bristol caps groups at 20 people for each instructor. Southwark keeps classes out of playgrounds, bandstands and booked sports pitches. Bournemouth, Christchurch and Poole won't consider beach sessions between 10am and 5pm from April to September.",
          "Timing matters as well. The Royal Parks are reviewing their 2027 charges and holding new applications until the new prices are published in January 2027. Bristol's licences run from April to March, with the fee reduced by quarter if you join part-way through.",
        ],
      },
      {
        heading: "How to check your own council",
        body: [
          "Search for your council's name with \"fitness in parks licence\" or \"personal trainer permit\". If nothing comes up, email the parks or events team and ask: do I need a licence to charge for personal training in your parks, what does it cost, and what insurance do you need to see? Keep the reply.",
          "Check who owns the land, too. Commons, beaches, school fields, National Trust land and housing association greens may not belong to the council at all.",
        ],
      },
      {
        heading: "Build it into your price",
        body: [
          "Spread over a year, a licence is often a small part of each session. A £400 fee across four sessions a week for 46 weeks is a little over £2 a session. Our rate calculator for trainers shows what your costs do to the price you need to charge.",
          "Outdoor training also makes you visible. People walking past a well-run session at the same time every week are some of the easiest clients you'll ever meet.",
        ],
      },
    ],
    related: [
      { href: "/tools/personal-trainer-rate-calculator", label: "What should you charge? Rate calculator" },
      { href: "/tools/local-trainer-market", label: "How many trainers are near you?" },
      { href: "/articles/self-employed-personal-trainer-tax-uk", label: "Self-employed PT tax, explained" },
      { href: "/specialisms/bootcamp", label: "Outdoor bootcamps on LocalPT" },
    ],
  },
  {
    slug: "how-much-do-personal-trainers-earn-uk",
    title: "How much do personal trainers earn in the UK? Self-employed pay, worked out",
    headline: "What does a personal trainer really take home?",
    summary: "Personal trainer pay in the UK swings widely, because most trainers work for themselves. What the careers services say, and three worked examples showing what's left after rent, costs, tax and National Insurance.",
    published: "2026-12-21",
    updated: "2026-12-21",
    section: "for-trainers",
    photo: { alt: "A man and a woman training together in a gym", credit: "Sergio Kian", source: "https://unsplash.com/photos/a-man-and-a-woman-working-out-in-a-gym-G6svDyPVRrc" },
    quick: [
      "Prospects puts many full-time trainers at £30,000 to £40,000 a year.",
      "About six in ten UK fitness instructors are self-employed, so pay depends on sessions sold.",
      "Your session price isn't your wage: rent, costs and tax come out first.",
    ],
    callout: { at: 2, big: "£22,434", text: "What's left in our middle example, from £32,200 of sessions, after gym rent, other costs, tax and National Insurance." },
    sections: [
      {
        heading: "The short answer",
        body: [
          "Prospects, the graduate careers service, says annual earnings for personal trainers can range from £15,000 to over £60,000, with many full-time trainers between £30,000 and £40,000. It says freelance trainers commonly charge £20 to £60 a session, with higher rates possible in London or for specialist work. Those figures were last updated in December 2025.",
          "The National Careers Service doesn't put a number on it at all. Its page for personal trainers lists the salary simply as \"variable\".",
        ],
      },
      {
        heading: "Why the range is so wide",
        body: [
          "Most of the job is self-employed. The Office for National Statistics estimated there were about 64,800 fitness and wellbeing instructors in the UK in 2025, around 40,300 of them working for themselves. That's roughly six in ten.",
          "So what you earn comes down to four things: how many sessions you sell, what you charge, how many weeks a year you work, and what it costs you to run. Two trainers with the same qualification in the same gym can finish the year a long way apart.",
        ],
      },
      {
        heading: "Three worked examples",
        body: [
          "These aren't averages or real people. They're sums, using 46 working weeks a year and the 2026 to 2027 tax and National Insurance rates for a sole trader in England, Wales or Northern Ireland with no other income.",
        ],
        table: {
          caption: "From session price to take-home pay, 2026 to 2027",
          head: ["Example", "Sessions sold", "Rent and costs", "Left after tax"],
          rows: [
            ["Part-time, no rent: 12 sessions a week at £35", "£19,320", "£1,500", "£16,455"],
            ["Gym-based: 20 a week at £35, £400 a month rent", "£32,200", "£6,300", "£22,434"],
            ["Busy: 25 a week at £40, £500 a month rent", "£46,000", "£8,000", "£31,388"],
          ],
        },
      },
      {
        heading: "The costs people forget",
        body: [
          "Rent is the big one if you work in a commercial gym. Clubs don't usually publish it, and deals differ: PureGym, for example, advertises a rent-free first month for self-employed trainers. Ask for the figure in writing, when it starts, and what happens when you're ill or away.",
          "Then there's insurance, first aid, courses, kit, software, travel and your website. And there's time you can't sell: programmes to write, messages to answer, consultations that go nowhere, and clients who cancel at 6am.",
        ],
      },
      {
        heading: "Employed or self-employed?",
        body: [
          "An employed role gives you steady pay, holiday and sick pay, and usually a pension, with less control over your hours and clients. Self-employment gives you the upside and the risk.",
          "Some gyms mix the two. PureGym, for one, offers a fitness coach contract of 12 paid hours a week alongside your own self-employed training, which can take the edge off the first few months.",
        ],
      },
      {
        heading: "How trainers earn more without more hours",
        body: [
          "There are only so many early mornings in a week. Small groups raise what an hour is worth while costing each client less. Online coaching fills the middle of the day. A clear specialism, such as postnatal or strength for over-50s, makes it easier to charge properly.",
          "Keeping clients matters most of all. A client who stays for a year is worth far more than a string of people who each buy a block of five.",
        ],
      },
      {
        heading: "Work out your own number",
        body: [
          "Our rate calculator for trainers does the sums both ways. Tell it what you want to take home and it gives you the session price you'd need, or put in your price and see what you'd be left with. It covers Scottish income tax too.",
        ],
      },
    ],
    related: [
      { href: "/tools/personal-trainer-rate-calculator", label: "Rate calculator for trainers" },
      { href: "/articles/self-employed-personal-trainer-tax-uk", label: "Self-employed PT tax, explained" },
      { href: "/articles/how-to-get-personal-training-clients", label: "12 ways to get PT clients" },
      { href: "/articles/how-to-become-a-personal-trainer", label: "How to become a personal trainer" },
    ],
  },
  {
    slug: "personal-trainer-business-names",
    title: "Personal trainer business names: what 8,147 UK trainers chose, and the rules",
    headline: "Naming your PT business? Here's what 8,147 others chose",
    summary: "We counted the words in 8,147 UK trainer and studio names to see what's overused and what stands out. Plus five naming patterns that work, the legal rules for sole traders, and the checks to do before you print anything.",
    published: "2026-12-21",
    updated: "2026-12-21",
    section: "for-trainers",
    photo: { alt: "An open notebook with a pen on it on a wooden desk, ready for ideas", credit: "Clay Banks", source: "https://unsplash.com/photos/open-notebook-with-pen-and-pencils-on-desk-n9AaeihA9HI" },
    quick: [
      "One in five names we counted has \"fitness\" in it, so it won't set you apart.",
      "Sole traders can't use Ltd, LLP or plc, and must show their own name on invoices.",
      "Check Companies House, trade marks, web addresses and social handles first.",
    ],
    callout: { at: 0, big: "1 in 5", text: "Trainer and studio names on LocalPT with the word \"fitness\" in them: 1,628 of 8,147, counted on 21 December 2026." },
    sections: [
      {
        heading: "The words everyone uses",
        body: [
          "On 21 December 2026 we counted the words in 8,147 names on LocalPT: independent trainers, instructors and small studios across the UK. We left out trainers listed from a gym chain's own pages, because they mostly go by their own names.",
          "\"Pilates\" came top, partly because we list a lot of Pilates teachers. After that it's \"fitness\", \"studio\" and \"personal\". If your name is made only of words from this table, people will struggle to remember which one you were.",
        ],
        table: {
          caption: "How many of 8,147 names use each word",
          head: ["Word", "Names", "Share"],
          rows: [
            ["Pilates", "2,481", "30%"],
            ["Fitness", "1,628", "20%"],
            ["Studio", "801", "10%"],
            ["Personal", "770", "9%"],
            ["Training", "769", "9%"],
            ["Coaching", "258", "3%"],
            ["Yoga", "209", "3%"],
            ["PT", "193", "2%"],
            ["Performance", "124", "2%"],
            ["Strength", "122", "1%"],
          ],
        },
      },
      {
        heading: "Five patterns that work",
        body: [
          "Your own name plus what you do. \"Priya Shah Strength\" is easy to recommend and hard to confuse with anyone else. It's the safest choice if you're the business.",
          "What you do plus \"with\" you. \"Pilates with Megan\" sounds friendly and says exactly what's on offer. 254 of the names we counted use \"with\".",
          "Your place plus what you do. A town or neighbourhood tells local people you're near them. It's less handy if you move or go online.",
          "Who you help. A name that points at new parents, runners or over-50s does half your marketing for you, as long as you're happy to be known for it.",
          "One unexpected word. Something short, easy to spell and nothing to do with muscles can be the most memorable of all. You'll just need a clear line underneath that says what you do.",
          "The names in quotes here are made up to show the pattern, so check before you use anything similar.",
        ],
      },
      {
        heading: "The rules for sole traders",
        body: [
          "You can trade under your own name or a business name, and you don't have to register a sole trader's business name. GOV.UK says it mustn't include \"limited\", \"Ltd\", \"limited liability partnership\", \"LLP\", \"public limited company\" or \"plc\", mustn't be offensive, and mustn't be too similar to another company's trade mark.",
          "Some words, such as those suggesting a link with the government, need permission first.",
          "If you use a business name, you also have to show your own name and an address where legal documents can reach you on things like invoices, receipts, letters and your business website. Think about that before you use your home address: some trainers pay for a business address instead.",
        ],
      },
      {
        heading: "Setting up a limited company",
        body: [
          "A company name is registered at Companies House and normally has to end in \"Limited\" or \"Ltd\". It can't be the same as one already on the register, and you may have to change it if someone complains that it's too similar to theirs.",
          "Registering a company doesn't give you a trade mark, and registering a trade mark doesn't give you a company. They're separate, and so are web addresses.",
        ],
      },
      {
        heading: "Checks to do before you commit",
        body: [
          "Search the Companies House register and the UK trade mark register, both free. Look for the web address you'd want, and the same handle on the social networks you use. Then search the name with your town and with \"personal trainer\" to see who else comes up.",
          "Search for it on LocalPT too. If there's already a trainer with that name a few miles away, you'll spend years being mistaken for each other.",
        ],
      },
      {
        heading: "The phone test",
        body: [
          "Say the name out loud to someone who hasn't seen it, then ask them to type it into Google. If they can't spell it, neither can the friend of a client who heard about you at the school gate.",
          "Swapped letters, numbers for words and silent K's all fail this test. So do long names that get cut off on a phone screen.",
        ],
      },
    ],
    related: [
      { href: "/for-trainers", label: "More tools and guides for trainers" },
      { href: "/articles/how-to-get-found-on-google-as-a-personal-trainer", label: "How to get found on Google" },
      { href: "/articles/how-to-become-a-personal-trainer", label: "How to become a personal trainer" },
      { href: "/tools/local-trainer-market", label: "How many trainers are near you?" },
    ],
  },
  {
    slug: "how-to-get-personal-training-clients",
    title: "How to get personal training clients in the UK: 12 ways that actually work",
    headline: "Where do personal trainers actually find their clients?",
    summary: "Twelve practical ways UK personal trainers win and keep clients: a clear specialism, referrals and reviews, being findable on Google, local partners, small groups, online coaching, January timing and answering enquiries fast.",
    published: "2026-12-21",
    updated: "2026-12-21",
    section: "for-trainers",
    photo: { alt: "A trainer and a client sit on a gym bench going through a training plan together", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/trainer-and-client-discussing-workout-plan-in-gym-6ESp0qoio_I" },
    quick: [
      "A clear specialism makes you easier to recommend than \"general fitness\".",
      "Ask happy clients for referrals and reviews, at the right moment, in one easy step.",
      "Be findable where people search: Google, directories and your own website.",
    ],
    sections: [
      {
        heading: "1. Pick something people can repeat",
        body: [
          "Most clients still arrive by word of mouth, and word of mouth needs a sentence people can pass on. \"She's brilliant with people coming back after a baby\" travels. \"She does general fitness\" doesn't.",
          "Choose a specialism you're genuinely good at and enjoy: postnatal, over-50s, strength for beginners, running, rehab after injury, weight loss for people who hate gyms. You can still train anyone. The niche is what people remember.",
        ],
      },
      {
        heading: "2. Ask for referrals, properly",
        body: [
          "Happy clients are usually glad to recommend you. They just don't think to. Ask at a high point, such as a personal best, a dress size, a pain-free week, and make it specific: \"Do you know anyone at work who's been talking about getting fitter?\"",
          "Make it easy to pass you on. A short link to your website or profile, or a card with your name and what you do, beats \"tell them to find me on Instagram\".",
        ],
      },
      {
        heading: "3. Collect reviews as you go",
        body: [
          "People choosing a trainer read reviews before they read anything else. Ask every client after their first month and again after a milestone, and send a direct link so it takes them a minute.",
          "Keep them real. Fake or paid-for reviews are banned under UK consumer law, and readers spot them anyway. A handful of honest, detailed reviews does more than fifty one-liners.",
        ],
      },
      {
        heading: "4. Be findable on Google",
        body: [
          "When someone decides they want a trainer, they type \"personal trainer\" and their town into Google. If you don't appear, you don't exist to them. That means a Google Business Profile if you train people in person, a simple website that says where you train and what you specialise in, and listings on directories people use.",
          "We've written a separate, plain-English guide on how to get found on Google as a personal trainer, linked at the end of this piece.",
        ],
      },
      {
        heading: "5. Work with people who already see your clients",
        body: [
          "Physios, osteopaths, sports massage therapists, antenatal teachers and running clubs all meet people who need a trainer next. Introduce yourself, explain exactly who you help, and refer people back to them when it's their area, not yours.",
          "Local workplaces, schools and community groups are worth a conversation too. A free talk or taster session for a staff wellbeing week puts you in front of a room of potential clients.",
        ],
      },
      {
        heading: "6. Be part of the local fitness scene",
        body: [
          "Volunteer at your local parkrun, run with a club, turn up at charity events. Don't pitch. People get to know you as someone who helps, and when they or a friend want a trainer, you're the one they think of.",
        ],
      },
      {
        heading: "7. Show your work on social media",
        body: [
          "Posts that show how you coach do better than posts that sell. A form tip, a client's progress shared with their permission, what a first session actually looks like. Keep it local: mention the park, the studio, the town.",
          "Consistency matters more than volume. One useful post a week, every week, builds more trust than a burst in January and silence in March.",
        ],
      },
      {
        heading: "8. Use small groups as a way in",
        body: [
          "A bootcamp, a beginners' strength class or a postnatal walking group lets people try you at a lower cost per person. Some of them will want one-to-one sessions later, and the group itself becomes a source of referrals.",
        ],
      },
      {
        heading: "9. Add online coaching to fill the gaps",
        body: [
          "Online check-ins and programmes let you keep clients who move away, work with people whose hours don't match yours, and earn from the quiet slots in your diary. Many trainers run a mix: in person locally, online for everyone else.",
        ],
      },
      {
        heading: "10. Get ready before January",
        body: [
          "Interest in personal training rises every January, after the New Year. Have your website, reviews and listings sorted by Christmas, know how many new clients you can actually take, and have a clear way for people to book a first chat.",
          "Then plan for February. That's when a lot of resolutions wobble, and the trainers who check in with new clients keep them.",
        ],
      },
      {
        heading: "11. Answer enquiries fast",
        body: [
          "Someone who has just messaged you has often messaged two other trainers too. Reply the same day if you can, answer their actual question, and suggest a time to talk. A slow reply is the easiest way to lose a client you'd already won.",
        ],
      },
      {
        heading: "12. Keep the clients you have, and track where new ones come from",
        body: [
          "Keeping a client is far cheaper than finding a new one. Regular progress reviews, remembering what they told you about their life, and noticing when they go quiet all help.",
          "Ask every new client how they found you, and write it down. After a few months you'll know which of the ideas above actually work for you, and you can spend your time on those.",
        ],
      },
    ],
    related: [
      { href: "/register", label: "Get a full LocalPT profile" },
      { href: "/articles/how-to-get-found-on-google-as-a-personal-trainer", label: "How to get found on Google" },
      { href: "/tools/local-trainer-market", label: "How many trainers are near you?" },
      { href: "/articles/self-employed-personal-trainer-tax-uk", label: "Self-employed PT tax, explained" },
    ],
  },
  {
    slug: "how-to-get-found-on-google-as-a-personal-trainer",
    title: "How to get found on Google as a personal trainer: a plain-English local SEO guide",
    headline: "How to show up when someone googles \"personal trainer near me\"",
    summary: "A plain-English guide to local SEO for UK personal trainers: how people search, setting up a Google Business Profile, what your website needs, reviews, directory listings, local links and how long it takes.",
    published: "2026-12-21",
    updated: "2026-12-21",
    section: "for-trainers",
    photo: { alt: "A man in a black T-shirt sits on a gym bench looking at his phone", credit: "Gabin Vallet", source: "https://unsplash.com/photos/man-in-black-nike-crew-neck-t-shirt-and-black-pants-sitting-on-bench-32mEE18oGTs" },
    quick: [
      "People search by service and place: \"personal trainer Leeds\" or \"near me\".",
      "A Google Business Profile, a clear website and honest reviews do most of the work.",
      "Keep your name, area and contact details the same everywhere you're listed.",
    ],
    sections: [
      {
        heading: "How people search for a trainer",
        body: [
          "Almost nobody googles a trainer's name until they've heard of them. They search for what they want and where: \"personal trainer Bristol\", \"female PT near me\", \"postnatal Pilates Harrogate\", \"mobile personal trainer\". Getting found means matching those searches.",
          "Google shows two kinds of result for local searches like these: a map with nearby businesses, and the ordinary list of web pages underneath. You want to appear in both.",
        ],
      },
      {
        heading: "Set up a Google Business Profile",
        body: [
          "The map results come from Google Business Profiles. It's free, and it's the single biggest thing most trainers can do. Google's guidelines say a business must meet customers in person to be eligible, so it suits trainers with a studio or a gym they work from, or who visit clients at home.",
          "If you visit clients, or don't want your home address shown, set it up as a service-area business: you list the towns you cover and the address stays hidden. Online-only coaches can't have one, which makes the website and directory steps below even more important for them.",
          "Fill in everything: the right category (such as personal trainer), your hours, a description in plain words, real photos of you and your space, and the services you offer. Then keep it alive with fresh photos and replies to every review.",
        ],
      },
      {
        heading: "Make your website say where and what",
        body: [
          "Your website doesn't need to be fancy. It needs to say clearly, in words Google can read, what you do and where. Put your town in your page title and main heading, for example \"Personal trainer in Salisbury: strength and weight loss\".",
          "Give each main service its own page if you offer several, such as one-to-one, small group, online and postnatal, and write about it properly: who it's for, what a session looks like, where it happens. Add your real photos, make sure it works well on a phone, and put a clear way to get in touch on every page.",
        ],
      },
      {
        heading: "Get honest reviews, and reply to them",
        body: [
          "Reviews help you rank and help people choose. Ask every client, send a direct link, and reply to each one, good or bad, briefly and politely.",
          "Never buy reviews or write your own. Fake reviews are banned under the Digital Markets, Competition and Consumers Act, Google removes them, and a profile that suddenly fills up with five stars looks suspicious to the people reading it.",
        ],
      },
      {
        heading: "Be listed in the places people look",
        body: [
          "Directory listings help in two ways. People search them directly, and they tell Google that a real trainer exists at that place. Good options include the CIMSPA directory, which lets clients check your qualifications, local council and community listings, your gym's own trainer page, and trainer directories such as LocalPT.",
          "Use exactly the same business name, area and contact details everywhere. Different spellings or old phone numbers make it harder for Google to tell they're all you.",
        ],
      },
      {
        heading: "Earn a few local links",
        body: [
          "Links from other local websites are a strong signal. They come naturally from things you're already doing: sponsoring a junior football team, partnering with a physio, running a charity bootcamp the local paper covers, or being listed on a running club's page. A few genuine local links beat hundreds of bought ones, which can get a site penalised.",
        ],
      },
      {
        heading: "Answer the questions clients ask",
        body: [
          "Every question a new client asks you is something other people are searching for. How often should I train? Can I train with a bad knee? What happens in a first session? Short, honest answers on your website help people find you and help them trust you before they get in touch.",
        ],
      },
      {
        heading: "Give it time",
        body: [
          "Local search takes months, not days. A new Business Profile or website can take a while to settle, and reviews build slowly. Do the basics properly, keep everything up to date, and check every few months which searches are bringing people to you. Google Search Console, which is free, shows that for your website.",
        ],
      },
    ],
    related: [
      { href: "/register", label: "Get a full LocalPT profile" },
      { href: "/articles/how-to-get-personal-training-clients", label: "12 ways to get PT clients" },
      { href: "/tools/local-trainer-market", label: "How many trainers are near you?" },
      { href: "/how-we-list", label: "How LocalPT lists trainers" },
    ],
  },
  {
    slug: "self-employed-personal-trainer-tax-uk",
    title: "Self-employed personal trainer UK: tax, National Insurance and Making Tax Digital",
    headline: "Self-employed PT? The tax and paperwork, in plain English",
    summary: "What self-employed personal trainers in the UK need to know: registering with HMRC, Self Assessment deadlines, allowable expenses, National Insurance rates for 2026 to 2027, Making Tax Digital from April 2027, VAT, and sole trader or limited company.",
    published: "2026-12-21",
    updated: "2026-12-21",
    section: "for-trainers",
    photo: { alt: "Printed papers and a pen next to an open laptop on a wooden desk", credit: "2H Media", source: "https://unsplash.com/photos/a-laptop-computer-sitting-on-top-of-a-wooden-table-1iRQsLuXAr8" },
    quick: [
      "Register for Self Assessment by 5 October after the tax year you started.",
      "From April 2027, Making Tax Digital applies if your income is over £30,000.",
      "Keep receipts: insurance, gym rent, kit and travel to clients cut your tax bill.",
    ],
    callout: { at: 4, big: "£30,000", text: "Income from self-employment and property in 2025 to 2026 above which Making Tax Digital applies from 6 April 2027." },
    sections: [
      {
        heading: "Telling HMRC you're self-employed",
        body: [
          "Most personal trainers work for themselves, renting space in a gym, running a studio, training people outdoors, at home or online. If that's you, you're a sole trader unless you set up a company, and you need to register with HMRC for Self Assessment.",
          "The UK tax year runs from 6 April to 5 April. You need to register by 5 October after the end of the tax year in which you started. So if you started training clients in November 2026, the deadline is 5 October 2027.",
          "If your total income from self-employment is £1,000 or less in a tax year, the trading allowance means you usually don't need to register or pay tax on it. Most working trainers go well past that.",
        ],
      },
      {
        heading: "Self Assessment deadlines",
        body: [
          "Your online tax return and any tax you owe are due by 31 January after the end of the tax year. For the 2025 to 2026 tax year, that's 31 January 2027.",
          "Once your bill is more than £1,000, HMRC usually asks for payments on account as well: two advance payments towards next year's bill, due on 31 January and 31 July. It catches a lot of trainers out in their second year, so put money aside every month.",
        ],
      },
      {
        heading: "Expenses you can usually claim",
        body: [
          "You pay tax on your profit, not on everything you take in, so keep a record of what you spend to run the business. For a personal trainer that typically includes insurance, rent or fees paid to a gym, equipment, travel to clients' homes or outdoor sessions, your phone and internet use for work, your website, booking software and marketing.",
          "Courses that update or refresh skills you already use in the job can usually be claimed. Courses that give you a brand-new skill or qualification usually can't. Everyday gym clothes don't count either, even if you only wear them to work. If you're not sure, HMRC's guidance on allowable expenses is clear, or ask an accountant.",
        ],
      },
      {
        heading: "National Insurance in 2026 to 2027",
        body: [
          "Self-employed people pay Class 4 National Insurance on profits. In the 2026 to 2027 tax year it's 6% on profits between £12,570 and £50,270, and 2% on profits above that. It's worked out and paid through your Self Assessment.",
          "Class 2 National Insurance no longer has to be paid. If your profits are £7,105 or more, you're treated as having paid it, which protects your State Pension record. Below that you can choose to pay voluntary Class 2 contributions, £3.65 a week in 2026 to 2027.",
        ],
      },
      {
        heading: "Making Tax Digital is coming",
        body: [
          "Making Tax Digital for Income Tax changes how sole traders report. Instead of one return a year, you keep digital records in compatible software and send HMRC a short update every quarter, plus a final declaration after the year ends.",
          "It started in April 2026 for people with qualifying income over £50,000. From 6 April 2027 it applies if your qualifying income in the 2025 to 2026 tax year was over £30,000, and from 6 April 2028 if it was over £20,000 in 2026 to 2027. Qualifying income is your total income from self-employment and property before expenses, not your profit, so a busy trainer can cross the line sooner than they think.",
          "If you might be caught, check on GOV.UK and choose your software well before April. Plenty of bookkeeping apps already do it.",
        ],
      },
      {
        heading: "VAT",
        body: [
          "You must register for VAT if your taxable turnover goes over £90,000 in any rolling 12-month period. Most solo trainers stay under it, but a studio with several coaches can get there. Keep an eye on the running total, not just the tax year.",
        ],
      },
      {
        heading: "Sole trader or limited company?",
        body: [
          "Being a sole trader is the simplest way to start: one tax return, little paperwork, and you keep the profit. A limited company keeps the business separate from you and can be more tax-efficient at higher profits, but it brings company accounts, a corporation tax return and director's duties.",
          "Many trainers start as sole traders and talk to an accountant about switching once they're busy. It's a decision worth an hour of professional advice.",
        ],
      },
      {
        heading: "The rest of the paperwork",
        body: [
          "Insurance, usually public liability and professional indemnity, is the other must-have, and most gyms will ask to see it before you start. You'll also want a current first aid certificate, and an enhanced background check if you train children or vulnerable adults.",
          "Keep business money in a separate bank account if you can. It makes record keeping, tax returns and Making Tax Digital far easier.",
        ],
      },
    ],
    related: [
      { href: "/tools/personal-trainer-rate-calculator", label: "Rate and take-home calculator" },
      { href: "/articles/how-to-become-a-personal-trainer", label: "How to become a personal trainer" },
      { href: "/articles/how-to-get-personal-training-clients", label: "12 ways to get PT clients" },
      { href: "/register", label: "Get a full LocalPT profile" },
      { href: "/articles/how-to-check-a-personal-trainer-is-qualified", label: "What clients check before they book" },
    ],
  },
  {
    slug: "pilates-instructor-qualifications",
    title: "Pilates instructor qualifications in the UK: what to look for before you book",
    headline: "Is your Pilates instructor qualified? What the letters actually mean",
    summary: "Anyone can call themselves a Pilates instructor. What the Level 3 matwork qualification covers, why reformer teaching needs extra training, the big teacher-training schools, and five questions to ask before you book.",
    published: "2027-01-29",
    updated: "2027-01-29",
    section: "pilates-yoga",
    photo: { alt: "Three women lie on mats in a bright studio, each lifting one leg straight up from a bridge", credit: "Jan Suchánek", source: "https://unsplash.com/photos/three-women-doing-bridge-pose-yoga-Mlnt5avLxaY" },
    quick: [
      "Pilates instructor isn't a protected title, so ask what they trained in.",
      "The usual starting point is a Level 3 qualification in teaching mat Pilates.",
      "Reformer and other equipment need further training on top. Ask about it.",
    ],
    sections: [
      {
        heading: "Nobody checks the title",
        body: [
          "There is no legal licence to teach Pilates in the UK. Anyone can rent a hall, put up a poster and call themselves an instructor. Most instructors are properly trained, and plenty are superb, but the only way to know is to ask.",
          "That matters more in Pilates than in many classes, because so many people come to it with a sore back, after an injury, during or after pregnancy, or later in life. A good instructor knows when to adapt a move, and when to send you to a physio or GP first.",
        ],
      },
      {
        heading: "The baseline: a Level 3 in mat Pilates",
        body: [
          "CIMSPA, the professional body for the UK sport and physical activity sector, says that to become a Pilates instructor you need a Level 3 qualification in teaching matwork Pilates. Its examples are a Level 3 Diploma in Instructing Pilates Matwork or a Level 3 Diploma in Teaching Pilates.",
          "These are regulated qualifications from awarding bodies such as Active IQ. The Active IQ diploma, for example, is on the Ofqual register and is assessed by an exam, coursework, a portfolio and a practical where the trainee teaches. Some instructors go on to a Level 4, which CIMSPA describes as a step up from Level 3.",
          "Many instructors first qualified as gym instructors or personal trainers, so you may also see a Level 2 or a Level 3 in personal training on their website. Those are useful, but on their own they don't mean someone has trained to teach Pilates.",
        ],
      },
      {
        heading: "Reformer is extra",
        body: [
          "The Level 3 matwork qualification covers mat classes. According to CIMSPA, teaching on the equipment comes after it, through further courses: the reformer, the chair, the Cadillac or trapeze table, the ladder barrel and the spine corrector.",
          "So if you are booking reformer classes, it is fair to ask whether your instructor has trained on the reformer specifically. The machine runs on springs and a moving carriage, and good teaching is what keeps it safe and makes it work.",
        ],
      },
      {
        heading: "The big teacher-training schools",
        body: [
          "Alongside the college and online course providers, there are long-standing Pilates teacher-training schools whose names you will often see on instructors' websites. In the UK these include Body Control Pilates, BASI Pilates and Balanced Body, and you may also see STOTT Pilates, a school that started in Canada.",
          "These schools run their own teacher training, often with their own route through mat work and then each piece of equipment, and many expect their teachers to keep training once they qualify. Body Control Pilates, for example, runs short courses for qualified teachers on the reformer, Cadillac, chair and ladder barrel.",
          "You don't need to know the differences between them. What matters is that the instructor can tell you where they trained, what it covered, and what they have done since.",
        ],
      },
      {
        heading: "Five questions to ask",
        body: [
          "Where did you train, and is your qualification for mat, reformer or both? A clear answer is a good sign.",
          "Are you insured to teach? A self-employed instructor should have insurance that covers the classes they run. It is fine to ask.",
          "What do you do if someone has back pain, an injury or is pregnant? Listen for questions about you, not a promise that Pilates will fix it.",
          "Do you keep training? Good instructors go on courses and add to what they know.",
          "What are your classes like? Size, level and how much hands-on correction you get all vary. Pick what suits you.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/pilates", label: "Pilates classes near you" },
      { href: "/specialisms/reformer-pilates", label: "Reformer Pilates studios by town" },
      { href: "/articles/reformer-vs-mat-pilates", label: "Reformer or mat Pilates?" },
      { href: "/articles/how-to-check-a-personal-trainer-is-qualified", label: "How to check a personal trainer is qualified" },
    ],
  },
  {
    slug: "do-you-really-gain-weight-at-christmas",
    title: "Do you really gain weight at Christmas? What the studies actually found",
    headline: "The Christmas weight gain is real. It's just much smaller than you think",
    summary: "Studies that weighed people before and after the festive season found most gain well under a kilo, far less than they guess. The catch is that some of it stays. What the research found, and the small habits that made a difference.",
    published: "2026-12-25",
    updated: "2026-12-25",
    section: "nutrition",
    photo: { alt: "A runner dressed as Father Christmas, mid-stride in a city road race", credit: "Jim Luo", source: "https://unsplash.com/photos/man-in-santa-costume-running-a-race-27To-SUJKGY" },
    quick: [
      "In the best-known study, people gained about 0.37kg over the holidays, not the several kilos they guessed.",
      "The catch: most people didn't lose it again, so small gains can add up over the years.",
      "Weighing yourself a couple of times a week and staying active both made a difference in trials.",
    ],
    callout: { at: 0, big: "0.37kg", text: "the average weight gained over the holiday season by 195 adults in a US study, under a pound" },
    shop: "new-year-plan-bundle",
    sections: [
      {
        heading: "Less than a pound, on average",
        body: [
          "The study most people quote was run by the US National Institutes of Health and published in the New England Journal of Medicine in 2000. Researchers weighed 195 adults every six weeks from autumn to spring, so they could see exactly what the holidays did.",
          "Between Thanksgiving and New Year's Day, the average gain was 0.8lb, about 0.37kg. Fewer than 1 in 10 people put on more than 5lb. And the volunteers thought they had gained far more: on average they overestimated it by a little over 3lb.",
          "So if you've been told everyone piles on half a stone at Christmas, the evidence says otherwise. For most people it's a few hundred grams.",
        ],
      },
      {
        heading: "It happens in other countries too",
        body: [
          "That first study was American, so in 2016 a team writing in the same journal looked at 2,924 people in the United States, Germany and Japan who weighed themselves on smart scales. In all three countries, weight was about 0.5% higher ten days after Christmas than ten days before. For someone weighing 80kg, that's roughly 400g.",
          "The researchers looked at other national holidays too, and those showed smaller bumps, around 0.2% to 0.3%. The festive season stood out in every country.",
        ],
      },
      {
        heading: "The catch: it tends to stay",
        body: [
          "The interesting part isn't the size of the gain. It's what happened afterwards. In the 2000 study, the people who came back to be weighed the following autumn had not lost their holiday weight. Over the whole year they ended up 1.4lb heavier, and much of that came from the festive season.",
          "The 2016 study found much the same: about half the Christmas gain was still there months later. A few hundred grams a year is nothing to worry about over one Christmas. Over twenty Christmases it's part of why many people slowly gain weight through adult life.",
        ],
      },
      {
        heading: "What helped in a British trial",
        body: [
          "In 2018 the BMJ published a trial from the Universities of Birmingham and Loughborough, called Winter Weight Watch. It followed 272 adults over Christmas 2016 and 2017. Half got a short healthy living leaflet. The other half were asked to weigh themselves at least twice a week, given ten tips for managing weight, and shown how much exercise it takes to burn off festive food and drink.",
          "Some of those examples stick in the mind. A mince pie took about 21 minutes of running to burn off, and a small glass of mulled wine about 33 minutes of walking. By the end of the trial, the group weighing themselves and getting the tips were 0.49kg lighter on average than the leaflet group, who had gained a little weight while the others hadn't.",
          "The researchers also estimated that someone could eat around 6,000 calories on Christmas Day alone. That's roughly three times the 2,000 calories NHS guidance gives as a typical daily figure for women, and more than double the 2,500 for men.",
        ],
      },
      {
        heading: "What this means for your Christmas",
        body: [
          "Enjoy the day. One big dinner won't make a meaningful difference on its own, and the evidence says the gain most people worry about is much smaller than they think. Christmas is a time for food and people, not for guilt, and nobody at the table needs a lecture.",
          "What the research does suggest is that the weeks around it matter more than the day itself. In the 2000 study, the people who were more active gained the least, and some lost weight. Keeping up a daily walk, going to a Christmas Day or New Year's Day parkrun, or booking a couple of short sessions keeps you moving while the routine is off.",
          "Checking in with the scales a couple of times a week was enough to make a difference in the Winter Weight Watch trial. If weighing yourself isn't for you, noticing how your usual clothes fit does a similar job.",
        ],
      },
      {
        heading: "Then pick it back up in January",
        body: [
          "The real lesson from the studies is to get back to normal soon after the holidays, so a few hundred grams doesn't become a permanent part of the year. That doesn't mean a crash diet in January. It means your usual routine, back in the diary.",
          "If you'd like help with that, you can find independent personal trainers, running coaches and Pilates instructors near you by town on LocalPT, and contact them direct. Or try our calorie calculator for a rough idea of what you need day to day.",
        ],
      },
    ],
    related: [
      { href: "/articles/staying-active-over-christmas", label: "How to stay active over Christmas" },
      { href: "/christmas-parkruns", label: "Which parkruns are on Christmas Day and New Year's Day" },
      { href: "/tools/calorie-calculator", label: "Calorie calculator" },
      { href: "/articles/new-year-fitness-resolutions-that-last", label: "New Year fitness resolutions that last past January" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "quitters-day-how-not-to-give-up",
    title: "Quitter's Day 2027: why people give up on 8 January, and how not to",
    headline: "Quitter's Day is Friday 8 January. Here's how to still be going on the 9th",
    summary: "Fitness app Strava found the second Friday in January is when the New Year rush starts to fade. What the data and the research say about why people stop, and the small changes that keep you going.",
    published: "2027-01-04",
    updated: "2027-01-04",
    section: "body-mind",
    photo: { alt: "A man running alone on an outdoor track at night, blurred with speed, in black and white", credit: "Nikita Pishchugin", source: "https://unsplash.com/photos/man-running-on-a-track-at-night-6XWZ30w-p28" },
    quick: [
      "Quitter's Day is the second Friday in January, Friday 8 January in 2027.",
      "A big study found people who aimed to do something new did better than people trying to stop something.",
      "Missing one day barely dents a new habit. Missing lots of them does.",
    ],
    callout: { at: 2, big: "66 days", text: "the average time it took people in a UCL study for a new daily habit to feel automatic. It ranged from 18 to 254" },
    shop: "beginner-gym-plan",
    sections: [
      {
        heading: "The day the January rush runs out",
        body: [
          "Back in January 2018, the fitness app Strava looked at 31.5 million activities its users had uploaded that month, including more than 4 million in the UK. The biggest drop came on the second Friday, when uploads fell 17.3% below what Strava would expect for a January weekday.",
          "The name Quitter's Day stuck, and the second Friday in January is now the date most people give for it. In 2027 that's Friday 8 January. Strava has pinned it to other days in other years, so don't treat it as science. Treat it as a warning: the first week runs on excitement, and the second is where real life comes back.",
        ],
      },
      {
        heading: "Why the second week is the hard one",
        body: [
          "By the second week the novelty has gone, work is back to full speed, the evenings are still dark by four, and the first round of aching legs has arrived. Nothing has gone wrong. It's just the point where motivation stops doing the work and a routine has to take over.",
          "That's why the people still going in February often aren't the ones who started hardest. They're the ones who started with something small enough to keep doing on a bad day.",
        ],
      },
      {
        heading: "What the research says works",
        body: [
          "In 2020, researchers at Stockholm University published one of the biggest studies of New Year resolutions, following 1,066 people for a year. The most common resolutions were about physical health (33%), weight loss (20%) and eating habits (13%). After a year, about 55% said they had kept theirs.",
          "The clearest finding was about how the goal was worded. People who aimed to do something new, like “go for a run three mornings a week”, were more successful (58.9%) than people trying to stop or avoid something, like “stop eating sugar” (47.1%). So frame your goal as something to do, not something to give up.",
          "A little support helped too. People who got some support, such as tips and follow-up from the researchers, did better than people who got none. Interestingly, the group given the most support did no better than the group given none, so you don't need a full programme. You need something, or someone, nudging you along.",
        ],
      },
      {
        heading: "One missed day won't undo it",
        body: [
          "A well-known study from University College London asked volunteers to repeat a new healthy habit every day, such as a run before dinner, and track how automatic it felt. On average it took 66 days to feel automatic, with a range from 18 days to a predicted 254. So if it still feels like hard work in week two, that's normal.",
          "The same study found that missing a single day had little effect on building the habit. What hurt was missing lots of days. That's the most useful thing to remember on 8 January: one skipped session doesn't matter. The rule that works is never miss twice. Just turn up to the next one.",
        ],
      },
      {
        heading: "Five ways to get past 8 January",
        body: [
          "Book it, don't hope for it. Put your sessions in the diary for the next two weeks now, with days and times, like you would any appointment.",
          "Shrink the bad-day version. Decide what you'll do on a day you really don't want to. Ten minutes, a walk instead of a run, one set instead of three. Doing a small version keeps the habit alive.",
          "Get someone expecting you. A friend, a club, a class, a Saturday parkrun or a personal trainer. It's much harder to skip something when someone will notice.",
          "Change the goal, not the habit. If you've found you hate the treadmill, switch to swimming, Pilates or a bootcamp. That's not quitting, it's finding the thing you'll keep doing.",
          "Look at what you've done, not what's left. Count the sessions you've done since 1 January. Two weeks of turning up is worth more than any single workout.",
        ],
      },
      {
        heading: "Where a personal trainer fits",
        body: [
          "A trainer is the support-in-person version of all of the above: a booked time, someone expecting you, a plan pitched at where you are now rather than where you'd like to be, and someone to adjust it when life gets in the way. Even a short block of sessions can get you through the weeks when most people stop.",
          "You can find independent personal trainers, running coaches and Pilates instructors near you by town on LocalPT, and contact them direct. Or, if you'd rather go it alone, our plans give you something structured to follow from day one.",
        ],
      },
    ],
    related: [
      { href: "/articles/new-year-fitness-resolutions-that-last", label: "New Year fitness resolutions that last past January" },
      { href: "/articles/starting-with-a-personal-trainer-in-january", label: "Starting with a personal trainer in January" },
      { href: "/january-fitness", label: "January fitness near you" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "building-muscle-on-weight-loss-jabs",
    title: "Building muscle on weight loss jabs: Mounjaro, Wegovy, Ozempic and strength training",
    headline: "On Mounjaro or Wegovy? Why the weights matter more than ever",
    summary: "GLP-1 weight loss jabs and pills like Mounjaro, Wegovy and Ozempic take fat off fast, but some of what goes is muscle. What the trials found, the names explained, and how strength training and protein help you keep what you've got.",
    published: "2026-12-18",
    updated: "2026-12-18",
    section: "training",
    photo: { alt: "A woman lifts a barbell in a squat rack while a trainer watches", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/woman-lifting-barbell-with-trainer-watching-GaI_yknOq3g" },
    quick: [
      "In the big trials, roughly a quarter or more of the weight people lost on these medicines was lean mass, not fat.",
      "Strength training and enough protein are the two things most guidance points to for holding on to muscle.",
      "Only get these medicines on prescription from a registered pharmacy, and tell your trainer you're taking one.",
    ],
    callout: { at: 1, big: "1 in 4", text: "roughly the share of weight lost that was lean mass, not fat, in body scans from the SURMOUNT-1 tirzepatide (Mounjaro) trial" },
    shop: "beginner-gym-plan",
    sections: [
      {
        heading: "The jabs everyone is talking about",
        body: [
          "Weight loss jabs have gone from a niche prescription to something everyone seems to know someone on. Mounjaro, Wegovy and Ozempic are household names, the Wegovy pill has arrived, and newer medicines keep making headlines. They work by copying gut hormones that tell your brain you're full, so you eat less without having to white-knuckle it.",
          "That's the good news. The bit that gets talked about less is what kind of weight comes off. When you eat a lot less for months, your body doesn't only burn fat. It can lose muscle too, and muscle is the stuff that keeps you strong, steady on your feet and able to carry the shopping up the stairs. That's where training comes in.",
        ],
      },
      {
        heading: "What the trials actually found",
        body: [
          "In STEP 1, the big trial behind Wegovy (semaglutide), people on the medicine lost about 15% of their body weight over 68 weeks. A smaller group had body scans, and in them fat mass fell by about 19% while lean mass fell by about 10%.",
          "In SURMOUNT-1, the trial behind Mounjaro (tirzepatide), body scans showed roughly three quarters of the weight lost was fat and about a quarter was lean mass. The British Nutrition Foundation, in its November 2026 guide, says studies suggest 24 to 30% of the weight lost on these medicines may come from fat-free mass.",
          "Two things are worth knowing before anyone panics. Lean mass isn't only muscle: it also counts water, organs and bone. And in both trials, people ended up with a better ratio of muscle to fat than they started with. Losing some lean mass is normal with any big weight loss, jab or no jab. The aim is to keep as much of it as you can.",
        ],
      },
      {
        heading: "Every name, explained",
        body: [
          "Most of these medicines are known as GLP-1 medicines, and the same drug is often sold under different brand names for different jobs. The MHRA's guide on GOV.UK, updated in November 2026, sets out which are licensed for what in the UK.",
          "Semaglutide is the drug in Wegovy, Ozempic and Rybelsus. Wegovy is licensed for weight management, as an injection and now also as a daily tablet (the Wegovy pill). Ozempic, the injection, and Rybelsus, a tablet, are licensed for type 2 diabetes, not weight loss.",
          "Tirzepatide is the drug in Mounjaro, licensed in the UK for both type 2 diabetes and weight management. In the United States the same drug is sold for weight loss as Zepbound, which is why you'll see that name online.",
          "Orforglipron, sold as Foundayo, is a daily tablet licensed for both diabetes and weight management. Liraglutide is an older daily injection sold as Saxenda for weight management and Victoza for diabetes. Dulaglutide (Trulicity) is for diabetes only.",
          "You may also see retatrutide in the news. It is still an investigational medicine being tested in trials and isn't approved for anyone to use yet, so anything sold under that name online is not a licensed medicine. Nicknames like skinny jab or fat jab usually mean Mounjaro or Wegovy.",
        ],
      },
      {
        heading: "Why strength training matters so much",
        body: [
          "Muscle is use it or lose it. Give it a reason to stay, by asking it to work against resistance, and your body is much more likely to hang on to it while the fat comes off. The British Nutrition Foundation recommends activities that challenge your muscles, such as resistance or strength training and bodyweight exercises, alongside these medicines.",
          "The NHS already advises all adults to do strengthening activities that work all the major muscle groups on at least two days a week, on top of around 150 minutes of moderate activity like brisk walking. That doesn't change because you're on a jab. If anything it matters more.",
          "Strength training doesn't have to mean heavy barbells. Free weights, machines, resistance bands, bodyweight moves, Pilates and carrying heavy shopping all count. What matters is that the muscles are working hard by the last few reps, and that it gets a little harder over the weeks as you get stronger.",
          "Cardio still earns its place for your heart, lungs and mood. But if your week only has time for one thing, most people on these medicines will get more out of keeping the weights in.",
        ],
      },
      {
        heading: "Eating enough when you're not hungry",
        body: [
          "The whole point of these medicines is that you eat less, and the British Nutrition Foundation says people on them typically eat 16 to 39% fewer calories than people on a placebo. That makes every meal count. Muscle needs protein to rebuild after training, so the advice is to eat enough protein and spread it across the day: think eggs, fish, beans, lentils, tofu, dairy, nuts and lean meat.",
          "If your appetite is very low, put the protein on the plate first. Smaller meals, eaten slowly, can help with the nausea some people get, especially in the days after starting or going up a dose.",
          "These medicines can also blunt thirst, and sickness or diarrhoea can dry you out fast. Drink regularly, especially on training days. If you're struggling to eat or drink much at all, speak to your prescriber or a pharmacist rather than pushing through, and ask to be referred to a dietitian if you need detailed advice.",
        ],
      },
      {
        heading: "What a personal trainer can do for you",
        body: [
          "A good trainer can build a strength routine around how you actually feel that week, teach you to lift safely, and track the things the scales miss: how much you can lift, how far you can walk, how you feel getting up off the floor. They can also keep you training once the weight loss slows, which matters, because the habits are what you'll still have if you ever come off the medicine.",
          "Tell your trainer you're on a weight loss medicine and which dose stage you're at, in the same way you'd mention any other prescription. Some days you may have less fuel in the tank than usual, and a trainer who knows can plan lighter sessions for those days. A trainer shouldn't give you advice about the medicine itself: that's a conversation for your prescriber.",
          "Look for a trainer who lists strength training or weight loss, and who talks about habits and getting stronger rather than quick fixes. If a gym feels daunting, plenty of trainers come to your home or work with you online.",
        ],
      },
      {
        heading: "Coming off the jab",
        body: [
          "Many people put weight back on after stopping. The British Nutrition Foundation points to research suggesting people regained about 58% of the weight they'd lost within a year of stopping. Holding on to muscle, and building habits like regular strength training while you're on the medicine, gives you the best footing for whatever comes next. Talk to your prescriber before you stop or change your dose.",
        ],
      },
      {
        heading: "Staying safe",
        body: [
          "These are prescription-only medicines. The MHRA warns that fake pens can look very like the real thing, that powder vials you mix yourself are not authorised, and that you should never buy them from beauty salons or social media. The only way to be sure you're getting the genuine medicine is a prescription from a legitimate pharmacy, which you can check on the GPhC register (or the PSNI register in Northern Ireland).",
          "The MHRA also advises using contraception while taking these medicines and not taking them in pregnancy, and to get urgent help for severe stomach pain that spreads to your back and won't go away. If you have questions about your own medicine, your dose or whether it's right for you, your GP, prescriber or pharmacist is the person to ask.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/strength", label: "Strength training trainers" },
      { href: "/specialisms/weight-loss", label: "Weight loss trainers" },
      { href: "/articles/personal-training-for-weight-loss", label: "Personal training for weight loss" },
      { href: "/articles/how-to-start-lifting-weights", label: "How to start lifting weights" },
    ],
  },
  {
    slug: "how-much-does-a-personal-trainer-cost",
    title: "How much does a personal trainer cost in the UK? What the published figures say",
    summary: "Published UK guides put one-to-one sessions anywhere from about £20 to £90, with London higher still. What drives the price, how to pay less without getting less, and what to ask before you book.",
    published: "2026-12-17",
    updated: "2026-12-17",
    section: "choosing",
    headline: "What does a personal trainer actually cost? The honest answer",
    photo: { alt: "A coach in a Sweat Daily T-shirt talks a client through a set in a bright gym", credit: "Graham Mansfield", source: "https://unsplash.com/photos/a-man-and-a-woman-working-out-in-a-gym-9faBzIlnV14" },
    quick: [
      "Published UK guides put a one-to-one session at roughly £20 to £90, with London at the top end and beyond.",
      "Location, experience, session length and where you train move the price more than anything else.",
      "Blocks of sessions, small groups, shorter sessions and online coaching can all bring the cost down.",
    ],
    callout: { at: 0, big: "£20–£90", text: "the range one 2025 UK cost guide gives for a single one-to-one session" },
    sections: [
      {
        heading: "The short answer",
        body: [
          "There is no single price for a personal trainer in the UK, because almost all of them are self-employed and set their own rates. What you can do is look at the ranges that published guides give, and then work out where a trainer near you is likely to sit.",
          "Airtasker's 2025 cost guide puts a one-to-one session at between £20 and £90, and gives £40 to £90 for London against £20 to £40 outside it. Insure4Sport, an insurer for fitness professionals, said in May 2025 that the commonly quoted UK average is £30 to £50 an hour, while some London trainers charge up to £200 for a session.",
          "Those are other people's figures, not ours. We don't show prices on LocalPT listings, because trainers change them and we would rather show nothing than show something out of date. Every trainer we list will tell you their rates if you ask.",
        ],
      },
      {
        heading: "What pushes the price up or down",
        body: [
          "Where you live is the biggest factor. City-centre rents, and the cost of living for the trainer, feed straight into what they charge, which is why London sits apart in every guide.",
          "Experience and specialism come next. A trainer with years of pre and postnatal work, injury rehab or competition prep behind them will usually charge more than someone newly qualified, and for many people that is worth paying for.",
          "Then there is where and how long you train. A trainer who drives to your house is paying for fuel and losing travel time, so home visits often cost more. A private studio costs more to run than a park. A 30-minute session is normally cheaper than a full hour, though rarely half the price.",
        ],
      },
      {
        heading: "Ways to pay less without getting less",
        body: [
          "Ask about blocks. Many trainers knock a little off when you book ten or more sessions up front. Check what happens if you can't use them all, and how much notice you need to give to move one.",
          "Train in a small group. Two to six people sharing a trainer splits the cost, and bootcamps and small group sessions are often a fraction of the price of one-to-one. You get less individual attention, but for a lot of people that is a fair trade.",
          "Mix it up. Some people book a session every two or three weeks to learn the moves and get a new plan, then train on their own in between. Online coaching, where a trainer writes your programme and checks in remotely, is another way to keep the expertise and cut the cost.",
        ],
      },
      {
        heading: "What you should get for your money",
        body: [
          "Whatever the price, a good trainer should be qualified to at least Level 3, insured, and ask about your health, injuries and goals before your first session. They should explain what they are asking you to do and why, and track how you are getting on.",
          "Cheap is not a bargain if the sessions are generic, and expensive is not a guarantee either. Ask what is included: is there a plan to follow between sessions, any help with food, messages between visits? Two trainers charging the same can offer very different things.",
        ],
      },
      {
        heading: "Questions to ask before you book",
        body: [
          "How much is one session, and is it cheaper in a block or a small group? How long is a session? What is the cancellation policy? Is there a minimum commitment? Do you charge extra to come to me?",
          "It is normal to ask all of this in your first message. Most trainers would much rather talk about money up front than have a new client drift away after the first invoice.",
        ],
      },
    ],
    related: [
      { href: "/locations", label: "Personal trainers by town" },
      { href: "/specialisms/bootcamp", label: "Outdoor bootcamps and small groups" },
      { href: "/online", label: "Online personal trainers" },
      { href: "/articles/is-a-personal-trainer-worth-it", label: "Is a personal trainer worth it?" },
      { href: "/articles/how-to-check-a-personal-trainer-is-qualified", label: "How to check a trainer is qualified" },
    ],
  },
  {
    slug: "how-to-become-a-personal-trainer",
    title: "How to become a personal trainer in the UK: qualifications, routes and first clients",
    summary: "The Level 2 and Level 3 qualifications you need, the college, apprenticeship and course routes in, the insurance and paperwork that come with going self-employed, and how new trainers find their first clients.",
    published: "2026-12-17",
    updated: "2026-12-17",
    section: "for-trainers",
    headline: "So you want to be a personal trainer? The real route in",
    photo: { alt: "A young trainer in a grey T-shirt stands with arms folded in a gym, racks behind him", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/man-with-arms-crossed-in-a-gym-V-gUIqzSXig" },
    quick: [
      "You need a Level 2 gym instructor qualification, then a Level 3 in personal training.",
      "College, an apprenticeship or a private course provider all get you there.",
      "Most PTs are self-employed, so insurance, first aid and HMRC come with the job.",
    ],
    sections: [
      {
        heading: "The qualifications you need",
        body: [
          "There is no legal licence to be a personal trainer in the UK, but in practice gyms, insurers and clients all expect the same two steps. First a Level 2 qualification in gym or fitness instructing, then a Level 3 qualification in personal training.",
          "Many providers sell the two together as a single Level 3 diploma. CIMSPA, the professional body for sport and physical activity, recognises courses from its approved training partners, so check that any course you are looking at is on its list before you pay.",
          "You will also want a first aid certificate that includes CPR. The National Careers Service lists it as usual for the job, and most gyms and insurers will ask to see one.",
        ],
      },
      {
        heading: "Three ways in",
        body: [
          "College. Many further education colleges run personal training diplomas, often over an academic year, sometimes alongside other sport and fitness qualifications.",
          "Apprenticeship. There is a Level 3 personal trainer apprenticeship, approved by CIMSPA, where you work in a gym or leisure centre and study at the same time. You earn while you learn, and the employer covers the training.",
          "Private course providers. Companies across the UK run Level 2 and Level 3 courses online, in person or a mix of both, at a range of speeds and prices. Compare what is included: practical assessment days, tutor support, how many resits you get, and whether there is any help finding work afterwards.",
        ],
      },
      {
        heading: "Going self-employed",
        body: [
          "Most personal trainers in the UK work for themselves, either renting space in a gym, running their own studio, training people outdoors or online, or visiting clients at home.",
          "That brings some paperwork. You will need to register with HMRC for Self Assessment and keep records of what you earn and spend. You will need insurance, usually public liability and professional indemnity, and many gyms will ask to see it before you start. If you plan to train children or vulnerable adults, expect an enhanced background check.",
          "Joining the CIMSPA directory is voluntary, but it lets clients check your qualifications in a few seconds, which helps when they are deciding who to trust.",
        ],
      },
      {
        heading: "What the job is really like",
        body: [
          "The National Careers Service describes typical hours as 32 to 34 a week and variable, often evenings, weekends and bank holidays, because that is when clients are free. Early mornings before work and lunchtimes are busy too.",
          "The training itself is only part of it. You will spend time writing programmes, answering messages, chasing payments and finding new clients. Teaching, communication and patience matter as much as how much you know about squats.",
        ],
      },
      {
        heading: "Finding your first clients",
        body: [
          "Most new trainers start with people they know, then grow by word of mouth. A clear specialism helps people remember you: postnatal, older adults, running, strength for beginners, whatever you are genuinely good at and enjoy.",
          "Make it easy for people to find you. A simple website that says where you train, what you specialise in and how to get in touch goes a long way, and so does being listed in directories people use to search for a trainer near them.",
        ],
      },
    ],
    related: [
      { href: "/articles/how-much-do-personal-trainers-earn-uk", label: "How much personal trainers earn" },
      { href: "/register", label: "Are you a trainer? Get listed on LocalPT" },
      { href: "/articles/how-to-check-a-personal-trainer-is-qualified", label: "Level 3, CIMSPA and insurance explained" },
      { href: "/articles/what-happens-in-a-personal-training-session", label: "What happens in a PT session" },
      { href: "/locations", label: "See trainers in your town" },
    ],
  },
  {
    slug: "your-first-pilates-class",
    title: "Your first Pilates class: what to wear, what happens and how to survive it",
    summary: "Nervous about your first Pilates class? What to wear, when to arrive, what the teacher will ask, the moves and words you'll hear, and why it feels slow but hard.",
    published: "2026-12-17",
    updated: "2026-12-17",
    section: "pilates-yoga",
    headline: "Your first Pilates class: what nobody tells you before you go",
    photo: { alt: "Three women lie on mats in a bright studio, each lifting one leg straight up from a bridge", credit: "Jan Suchánek", source: "https://unsplash.com/photos/three-women-doing-bridge-pose-yoga-Mlnt5avLxaY" },
    quick: [
      "Wear fitted, comfortable clothes and arrive ten minutes early to talk to the teacher.",
      "Tell the instructor about any injury, back pain or pregnancy before the class starts.",
      "It looks gentle and feels hard. Slow, small movements are the whole point.",
    ],
    sections: [
      {
        heading: "Before you go",
        body: [
          "Pick a class labelled beginners, foundations or all levels. If you are choosing between mat and reformer, a mat class is the gentler start and needs nothing but you. Reformer classes use a sliding machine with springs and are brilliant, but there is more to learn on your first visit.",
          "Wear something fitted that you can move in: leggings or joggers that don't flap, and a top that won't ride up when you lie down or roll back. Pilates is usually done barefoot on a mat. Many reformer studios ask for grip socks, so check the booking page.",
          "Most studios provide mats. Bring water and arrive about ten minutes early, so you can fill in any form, find a spot and say hello.",
        ],
      },
      {
        heading: "The quick chat with the teacher",
        body: [
          "A good instructor will ask if you are new and whether you have any injuries or health conditions. This is the moment to mention a bad back, a recent operation, pregnancy or a baby in the last few months. It is not a fuss. It lets them give you alternatives before you need them.",
          "If you have a health condition, are pregnant or have recently given birth, it is worth checking with your GP or midwife before you start, and looking for an instructor with experience in that area.",
        ],
      },
      {
        heading: "What actually happens",
        body: [
          "Most classes start lying on your back, finding what teachers call a neutral spine: the natural curves of your back, not pressed flat into the mat and not arched up. You will hear a lot about breathing, usually in through the nose and out through the mouth, and about drawing in the deep muscles around your middle.",
          "Then come the exercises. Expect bridges, where you lift your hips off the mat, leg slides and circles, gentle twists, work on your side and on all fours, and very possibly something called the hundred, where you pump your arms while holding your head and legs up. Everything is slow and controlled, with a few repetitions done well rather than lots done fast.",
          "Classes usually finish with some stretching. Expect to be warm, a little wobbly in the middle, and surprised that something so quiet was that hard.",
        ],
      },
      {
        heading: "Common first-class worries",
        body: [
          "I'm not flexible. You don't need to be. Pilates will help with that, and every move has an easier version.",
          "Everyone else knows what they're doing. They were all new once, and nobody is watching you. Watch the teacher and copy what you can.",
          "I can't feel the muscles they keep talking about. That is normal at first. It usually clicks after a few weeks of regular classes.",
        ],
      },
      {
        heading: "After the class",
        body: [
          "A bit of stiffness around your stomach, back and bottom over the next day or two is normal. Sharp pain is not, so stop and get it checked if you feel any.",
          "One or two classes a week is plenty to start with. If you like it, a one-to-one session or two with an instructor is a good way to get the basics right, especially before moving on to reformer classes.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/pilates", label: "Pilates instructors near you" },
      { href: "/specialisms/reformer-pilates", label: "Reformer Pilates studios" },
      { href: "/articles/pilates-for-beginners", label: "Pilates for beginners" },
      { href: "/articles/reformer-vs-mat-pilates", label: "Reformer vs mat Pilates" },
    ],
  },
  {
    slug: "new-year-fitness-resolutions-that-last",
    title: "New Year fitness resolutions: how to make yours last past January",
    summary: "Most fitness resolutions don't fail because people are lazy. They fail because they're too big, too vague, or too lonely. How to set one you'll still be keeping in March.",
    published: "2027-01-01",
    updated: "2027-01-01",
    section: "body-mind",
    headline: "Your New Year fitness resolution isn't doomed. It's probably just too big",
    photo: { alt: "A woman runs along a city street at night, the lights behind her blurred into streaks", credit: "Venti Views", source: "https://unsplash.com/photos/a-woman-running-on-a-city-street-at-night-Ayd1dEmSSjU" },
    quick: [
      "Make it small, specific and booked into your week.",
      "Tie it to something you already do, and to someone expecting you.",
      "Missing a week isn't failing. Stopping is. Just turn up to the next one.",
    ],
    callout: { at: 1, big: "150 minutes", text: "of moderate activity a week, plus strength work on two days, is the UK guideline for adults. You can build up to it" },
    shop: "beginner-gym-plan",
    sections: [
      {
        heading: "It's not you, it's the resolution",
        body: [
          "“Get fit.” “Lose weight.” “Go to the gym every day.” These are the classic New Year resolutions, and they share a problem: none of them tells you what to do on a cold Tuesday evening in the second week of January. A goal you can't act on today is a wish, not a plan.",
          "The people who are still going in March are rarely the most motivated on 1 January. They're the ones who picked something small enough to keep doing when the motivation runs out, which it always does.",
        ],
      },
      {
        heading: "Make it small and specific",
        body: [
          "Swap the big goal for an action: “walk for 20 minutes at lunchtime on Monday, Wednesday and Friday”, or “do one strength session a week with a trainer”. You'll know every day whether you've done it, and that clarity is what keeps you going.",
          "If you want a bigger target to aim at, the UK Chief Medical Officers' guidelines suggest adults get 150 minutes of moderate activity a week, and do something that strengthens the muscles on at least two days. That's the destination. January is just the first few steps towards it.",
        ],
      },
      {
        heading: "Put it in the diary",
        body: [
          "Treat exercise like any other appointment. Pick the days and times now, put them in your calendar, and protect them like you would a dentist's appointment. “I'll go when I get a chance” is how January turns into February.",
          "It also helps to attach the new habit to something you already do every day. A walk straight after dropping the kids at school, a stretch while the kettle boils, a class on the way home from work. The old habit becomes the reminder for the new one.",
        ],
      },
      {
        heading: "Don't do it alone",
        body: [
          "Someone expecting you is one of the strongest reasons to turn up. That might be a friend you walk with, a running club, a parkrun on Saturday morning, a regular class, or a personal trainer with a booked session. It is much harder to skip when skipping means letting someone down.",
          "A trainer adds something else too: a plan that fits your starting point, so you don't do too much in week one and spend week two too sore to move.",
        ],
      },
      {
        heading: "Expect to miss a week",
        body: [
          "Colds happen. Work gets busy. The car breaks down. Missing a session, or even a week, isn't the end of the resolution, and thinking it is causes more people to give up than anything else. The rule that works is simple: never miss twice. Just turn up to the next one.",
          "And if the resolution you picked turns out to be the wrong one, change it. Hating running and switching to swimming or Pilates isn't quitting. It's finding the thing you'll actually keep doing.",
        ],
      },
      {
        heading: "Where to start this week",
        body: [
          "Pick one action, put it in the diary for this week, and tell one person about it. If you'd like help, you can find personal trainers and classes near you by town on LocalPT, or start on your own with one of our plans, written for exactly these first few weeks.",
        ],
      },
    ],
    related: [
      { href: "/january-fitness", label: "January fitness near you, town by town" },
      { href: "/articles/starting-with-a-personal-trainer-in-january", label: "Starting with a personal trainer in January" },
      { href: "/specialisms/confidence", label: "Trainers who work well with beginners" },
      { href: "/articles/how-parkrun-changed-saturday-mornings", label: "How parkrun changed Saturday mornings" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "physio-or-personal-trainer-training-around-an-injury",
    title: "Physio or personal trainer? Who to see when you're training around an injury",
    summary: "A sore knee, a grumbling back, a shoulder that clicks. When to see a physio, when a personal trainer can help, and how the two work best together to get you moving again.",
    published: "2027-01-08",
    updated: "2027-01-08",
    section: "body-mind",
    headline: "Physio, trainer, or both? How to get back to training after an injury",
    photo: { alt: "A therapist kneels beside a man lying on a treatment couch and examines his bent knee", credit: "yury kirillov", source: "https://unsplash.com/photos/a-man-getting-his-leg-examined-by-a-doctor-pbUWW-CBoqY" },
    quick: [
      "Physios diagnose and treat injuries. Personal trainers don't diagnose.",
      "Often the best route is a physio first, then a trainer to build you back up.",
      "Severe pain, swelling, numbness or not being able to bear weight means see a doctor first.",
    ],
    callout: { at: 1, big: "HCPC", text: "registration is required for anyone in the UK calling themselves a physiotherapist. You can check the register online" },
    sections: [
      {
        heading: "When it hurts, who do you call?",
        body: [
          "Most people who exercise end up with a niggle at some point: a knee that aches after running, a back that complains after lifting, a shoulder that won't go overhead. The question is who to see about it, and the answer depends on what you need: someone to work out what's wrong, or someone to help you get stronger around it.",
        ],
      },
      {
        heading: "What a physio does",
        body: [
          "Physiotherapists are trained to assess, diagnose and treat injuries and problems with how the body moves. In the UK, physiotherapist is a protected title: anyone using it must be registered with the Health and Care Professions Council, and you can check a name on the HCPC register online.",
          "A physio will examine you, work out what's going on, and give you a treatment plan, which almost always includes exercises to do at home. In many parts of the UK you can refer yourself to an NHS physio without seeing a GP first, and plenty of physios also work privately.",
        ],
      },
      {
        heading: "What a personal trainer does",
        body: [
          "A personal trainer's job is to help you get fitter and stronger safely. They aren't trained to diagnose injuries, and a good one won't try. What they're very good at is the long middle part of recovery: taking the exercises a physio has given you, building on them week by week, and getting you back to the training you enjoy.",
          "Some trainers have extra qualifications in exercise after injury or for people with long-term health conditions. On LocalPT you can filter for trainers who list injury rehab as a specialism. It's always worth asking what training they've done and what kind of injuries they usually work with.",
        ],
      },
      {
        heading: "Why both often works best",
        body: [
          "For many injuries, the smoothest route back is a physio first, then a trainer. The physio works out what's wrong and sets the early exercises. Once you're cleared to train, a trainer can turn those into a full plan and keep an eye on how you move as the work gets harder.",
          "The best results come when everyone is on the same page. Tell your trainer exactly what your physio said, share any exercises you've been given, and go back to the physio if something gets worse rather than better.",
        ],
      },
      {
        heading: "Other people you might see",
        body: [
          "Osteopaths and chiropractors are also regulated health professions in the UK, with their own registers. Sports therapists and sports massage therapists can be helpful too, especially for people who play sport, though they are not regulated in the same way, so check qualifications and membership of a professional body.",
        ],
      },
      {
        heading: "When to see a doctor first",
        body: [
          "Some things need medical advice before anyone else. Severe pain, a lot of swelling, numbness or pins and needles, not being able to put weight on a leg, or pain after a fall or a crash are all reasons to see your GP, call NHS 111, or go to urgent care. The same goes for chest pain, dizziness or feeling faint during exercise: stop, and get it checked.",
          "For everyday aches that don't settle after a week or two of rest and gentle movement, a physio is usually a good first stop.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/rehab", label: "Trainers who work with injuries" },
      { href: "/specialisms/older-adults", label: "Trainers for healthy ageing" },
      { href: "/articles/how-to-check-a-personal-trainer-is-qualified", label: "How to check a trainer is qualified" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "how-much-protein-do-you-need",
    title: "How much protein do you need? A no-hype guide for people who train",
    summary: "Protein is on every snack bar and yoghurt pot now. What the UK guidance actually says, whether people who train need more, where to get it from everyday food, and whether you need a shake at all.",
    published: "2027-01-15",
    updated: "2027-01-15",
    section: "nutrition",
    headline: "Protein without the hype: how much you need and where to get it",
    photo: { alt: "A wooden bowl of sliced meat, rice, chickpeas and salad", credit: "joe boshra", source: "https://unsplash.com/photos/healthy-bowl-with-chicken-rice-beans-and-corn-6XDDOrCMs64" },
    quick: [
      "UK guidance for adults is about 0.75g of protein per kilo of body weight a day.",
      "Most people in the UK already eat enough. Spreading it across meals helps.",
      "Food first. A shake is a convenience, not a requirement.",
    ],
    callout: { at: 0, big: "0.75g", text: "of protein per kilo of body weight a day is the UK reference intake for adults" },
    shop: "high-protein-guide",
    sections: [
      {
        heading: "What the guidance says",
        body: [
          "The UK reference intake for protein for adults is about 0.75g per kilo of body weight a day. For a typical adult that works out at roughly 45g a day for women and 55g a day for men, which are the figures you'll see in NHS advice.",
          "That's the amount that covers the needs of most healthy adults. It isn't a target to beat or a magic number for building muscle. It's a sensible floor.",
        ],
      },
      {
        heading: "Do people who train need more?",
        body: [
          "If you do a lot of strength training, or you're trying to build muscle, many sports nutrition experts suggest eating somewhat more than the basic reference intake. Older adults can also benefit from paying attention to protein, because it helps keep muscle as we age, especially alongside strength training.",
          "But more isn't always better, and the right amount depends on you: your size, your training, your health and your goals. If you have a health condition, particularly a kidney condition, or you want tailored advice, a registered dietitian is the person to ask. Dietitian is a protected title in the UK, while “nutritionist” on its own is not.",
        ],
      },
      {
        heading: "Spread it out",
        body: [
          "Many people eat most of their protein at dinner and very little at breakfast. Spreading it across the day, with some at each meal, is an easy change that many trainers suggest, and it tends to keep you fuller between meals too.",
        ],
      },
      {
        heading: "Where to get it from",
        body: [
          "The NHS Eatwell Guide points to beans, pulses, fish, eggs and meat as good protein sources, alongside dairy and dairy alternatives. Lentils, chickpeas, tofu, Greek yoghurt, cottage cheese, tinned fish and eggs are all cheap, quick and easy to add to meals you already eat.",
          "The NHS suggests two portions of fish a week, one of them oily, and advises people who eat more than 90g of red or processed meat a day to cut down to 70g. Plant proteins count too, and a mix of beans, pulses, grains, nuts and seeds covers the bases for people who don't eat meat.",
        ],
      },
      {
        heading: "Do you need protein shakes?",
        body: [
          "Most people don't. A shake is just protein in a convenient form, handy after training or when you're short of time, but it does nothing that food can't. Bars and “high protein” snacks can be useful too, though some are high in sugar or salt, so check the label.",
          "If you'd like a hand putting it into practice, our high-protein guide in the shop has everyday meal ideas built around ordinary supermarket food.",
        ],
      },
      {
        heading: "The bigger picture",
        body: [
          "Protein matters, but it's one part of eating well. Fruit and vegetables, fibre, enough water and enough sleep all do their bit. A personal trainer can help you fit good habits around your training, and if you need detailed dietary advice they should point you to a registered dietitian.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/muscle-gain", label: "Trainers for muscle gain" },
      { href: "/specialisms/strength", label: "Strength coaches" },
      { href: "/articles/how-to-start-lifting-weights", label: "How to start lifting weights" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "personal-training-for-beginners",
    title: "Personal training for beginners: what to expect if you've never trained",
    summary: "Never set foot in a gym? What a personal trainer does with complete beginners, the worries nearly everyone has before the first session, and how to find a trainer who is good with people starting from scratch.",
    published: "2026-12-06",
    updated: "2026-12-06",
    section: "choosing",
    headline: "Never trained before? Good. That's exactly who personal trainers are for",
    photo: { alt: "A personal trainer and a client sit together in a gym, going through a plan on a tablet", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/man-and-woman-looking-at-tablet-in-gym--9ZkLl7uoT0" },
    quick: [
      "Trainers expect beginners: you don't need to get fit before you start.",
      "The first session is mostly talking, then gentle movement to see where you are.",
      "Look for a trainer who lists beginners or confidence as a specialism.",
    ],
    callout: { at: 2, big: "2 days", text: "a week of muscle-strengthening activity is part of the UK guidelines for adults, alongside 150 minutes of moderate activity" },
    shop: "beginner-gym-plan",
    sections: [
      {
        heading: "You don't need to get fit first",
        body: [
          "The most common thing beginners say is some version of “I'll get a bit fitter, then I'll book a trainer.” It's backwards. Starting from nothing is exactly when a trainer earns their money, because the first few weeks are where people pick up bad habits, overdo it, get sore, and give up.",
          "Personal trainers work with beginners all the time. Many of them would tell you it's their favourite kind of client, because the progress in the first few months is so quick and so obvious. You are not going to shock anyone by being out of breath after a few minutes.",
        ],
      },
      {
        heading: "The worries nearly everyone has",
        body: [
          "Being judged. Not knowing how to use anything. Being the least fit person in the room. Being made to do something that hurts, or being shouted at like on the telly. Feeling awkward about your body. These come up again and again, and they are completely normal.",
          "A good trainer deals with all of them before you start. They will explain everything they ask you to do, show it first, and go at your pace. If the gym itself is the scary part, plenty of trainers work in small private studios, outdoors in a local park, or at your home, so the first sessions can happen somewhere you feel comfortable.",
        ],
      },
      {
        heading: "What actually happens at the start",
        body: [
          "Most trainers begin with a conversation rather than a workout. Expect questions about your health, any injuries or conditions, any medication, your sleep, your job, and what you want to get out of it. Many use a short health questionnaire called a PAR-Q, and if anything on it needs checking they may suggest you speak to your GP before you start.",
          "Then comes some gentle movement so they can see how you move: getting up from a chair, a few easy stretches, maybe some walking or light work on a machine. It's not a test you can fail. It just gives them a starting point, so the plan fits you rather than some imagined average person.",
        ],
      },
      {
        heading: "What the first few weeks look like",
        body: [
          "For most beginners, the early weeks are about learning a handful of basic movements well: squatting, pushing, pulling, lifting something off the floor, carrying, and getting your heart rate up in a way you can keep going. Weights start light, or with just your bodyweight, and go up as you get comfortable.",
          "The UK Chief Medical Officers' guidelines suggest adults aim for 150 minutes of moderate activity a week and do something that strengthens the muscles on at least two days. You don't need to hit that in week one. A good trainer will build you towards it, and help you fit some of it in between sessions too.",
          "Expect to feel some muscle soreness a day or two after the first sessions. It usually fades quickly as your body gets used to the work. Sharp pain is different, and worth telling your trainer about straight away.",
        ],
      },
      {
        heading: "How to find a trainer who's good with beginners",
        body: [
          "Look at who a trainer says they work with. Some trainers mainly coach athletes or bodybuilders, which is great for those people but not always what a nervous beginner needs. On LocalPT you can filter by the Beginners and confidence specialism, as well as by town, so you only see people who say they like working with new starters.",
          "Before you book, check the basics: a recognised qualification (the usual one is a Level 3 Diploma in Personal Training) and insurance. Then have a quick chat. If they listen more than they talk and explain things in plain English, that's a very good sign.",
        ],
      },
      {
        heading: "If one-to-one feels like too much",
        body: [
          "Some beginners find a trainer's full attention a lot to handle at first. Small group sessions, outdoor bootcamps and online coaching are all ways to get some expert help with a bit less spotlight, and they usually cost less per session too.",
          "And if you'd rather start on your own, a simple, structured plan beats making it up as you go. Our beginner gym plan is written for exactly that first month.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/confidence", label: "Trainers who work well with beginners" },
      { href: "/articles/what-happens-in-a-personal-training-session", label: "What happens in a personal training session" },
      { href: "/articles/questions-to-ask-a-personal-trainer", label: "Questions to ask a personal trainer" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "mobile-personal-trainer-home-visits",
    title: "Mobile personal trainers: what training at home with a PT is really like",
    summary: "A personal trainer who comes to your house sounds like a luxury, but for plenty of people it is the thing that makes training happen. How home sessions work, how much space you need, and who they suit best.",
    published: "2026-12-06",
    updated: "2026-12-06",
    section: "choosing",
    headline: "The personal trainer who comes to you: is training at home the answer?",
    photo: { alt: "A personal trainer kneels beside a woman in a wheelchair as she lifts small dumbbells in her living room", credit: "Care Assure", source: "https://unsplash.com/photos/woman-in-wheelchair-lifting-dumbbells-Zx4ddAfk0Ck" },
    quick: [
      "Mobile trainers bring the kit; you need about the floor space of a yoga mat.",
      "Home sessions suit new parents, older adults, nervous starters and busy diaries.",
      "Check qualifications and insurance, as with any trainer, before they visit.",
    ],
    shop: "dumbbell-only-plan",
    sections: [
      {
        heading: "Training without leaving the house",
        body: [
          "A mobile personal trainer is just a trainer who comes to you, usually to your home, sometimes to your workplace or a local park. You get the same thing you'd get in a gym: a plan built for you, someone watching your technique, and a booked time that you're very unlikely to skip when they're already on the doorstep.",
          "What you lose is the travel, the changing rooms and the walk across a busy gym floor. For a lot of people, those are exactly the things that stopped them going in the first place.",
        ],
      },
      {
        heading: "How much space do you really need?",
        body: [
          "Less than most people think. If you can lie down on a mat with your arms stretched out without hitting the sofa, you have enough room for a proper session. A living room with the coffee table pushed back, a bedroom, a garage or a garden all work.",
          "Most mobile trainers bring the kit: things like resistance bands, a set of dumbbells or kettlebells, a mat and a step. Some will also show you how to use what you already have, from the stairs to a sturdy chair, so you can keep going between visits.",
        ],
      },
      {
        heading: "Who home sessions suit best",
        body: [
          "New parents are an obvious fit. Getting out of the house with a baby is a project in itself, and a trainer who comes to you can work around naps. If you're returning to exercise after having a baby, look for a trainer with pre and postnatal training, and get the go-ahead from your GP or midwife first, usually around your six to eight week check.",
          "Older adults often like home training too, especially when balance, strength and confidence are the main goals. Doing exercises in the room where you'll use that strength, getting up from your own chair and climbing your own stairs, can make it feel very practical.",
          "Then there are people who simply don't like gyms, people with very tight schedules, and anyone recovering from an illness or injury who isn't ready for a busy room yet.",
        ],
      },
      {
        heading: "The downsides, honestly",
        body: [
          "You won't have the big equipment. If your goal is to lift heavy barbells, a home setup will only take you so far, and you may be better off with a trainer in a gym or studio. Home sessions also mean having someone in your house, which some people love and some don't.",
          "Distractions are real, too. Phones, deliveries, children and dogs all have a way of joining in. It helps to treat the session like any other appointment and clear the room for the hour.",
        ],
      },
      {
        heading: "Checks before someone comes to your home",
        body: [
          "The same basics apply as with any trainer: a recognised qualification and insurance that covers personal training, including at clients' homes. It's fine to ask to see both.",
          "If there are children or vulnerable people in the house during sessions, it's also reasonable to ask whether the trainer has a DBS check. A good trainer won't mind any of these questions.",
        ],
      },
      {
        heading: "Finding a mobile trainer near you",
        body: [
          "On LocalPT, trainers who offer home visits are marked as such, and you can see them all on the home visits page or narrow it down by town. If nobody nearby travels to you, online coaching is another way to train at home with a professional checking in.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/home-visits", label: "Mobile personal trainers who come to you" },
      { href: "/online", label: "Online personal trainers" },
      { href: "/articles/personal-training-for-over-50s", label: "Personal training for over 50s" },
      { href: "/articles/how-to-check-a-personal-trainer-is-qualified", label: "How to check a trainer is qualified" },
    ],
  },
  {
    slug: "staying-active-over-christmas",
    title: "How to stay active over Christmas (without being the one who ruins it)",
    summary: "Christmas is not the time for a new regime. Easy, sociable ways to keep moving through the festive weeks, from the Boxing Day walk to a parkrun on Christmas morning, so January feels like a restart rather than a start.",
    published: "2026-12-06",
    updated: "2026-12-06",
    section: "body-mind",
    headline: "Mince pies, sofas and one long walk: how to stay active over Christmas",
    photo: { alt: "A grown-up and a child walk side by side through deep snow on a bright winter day, leaving footprints behind them", credit: "Kostiantyn Li", source: "https://unsplash.com/photos/a-man-and-a-child-walking-in-the-snow-vsJeRsxPPsY" },
    quick: [
      "Aim to keep moving, not to get fitter. Christmas is maintenance season.",
      "The best festive exercise is sociable: walks, games and parkrun.",
      "A little often beats a big session you'll skip.",
    ],
    callout: { at: 1, big: "10 minutes", text: "of brisk walking counts. Little bits of activity across the day all add up" },
    sections: [
      {
        heading: "Lower the bar on purpose",
        body: [
          "The festive weeks are not the time to start a punishing new regime, and they're definitely not the time to make anyone else feel guilty about the trifle. The goal is simply to keep moving, so that when normal life comes back in January you are picking things up rather than starting from scratch.",
          "Think of it as maintenance. If you usually train three times a week, two shorter sessions and plenty of walking is a good Christmas. If you don't usually train at all, a daily walk is a brilliant one.",
        ],
      },
      {
        heading: "Walking is the secret weapon",
        body: [
          "A brisk walk is the easiest exercise to fit around Christmas, because it doubles as time with people. The Boxing Day walk is a tradition for a reason. NHS advice is that even 10 minutes of brisk walking counts towards your weekly activity, and that breaking up long spells of sitting is good for you in itself.",
          "So go for the walk before lunch, take the long way to the pub, or get everyone out of the house between the presents and the film. A bit of fresh air also does wonders for the post-dinner slump.",
        ],
      },
      {
        heading: "parkrun doesn't stop for Christmas",
        body: [
          "Many parkrun events put on a special run on Christmas Day, and New Year's Day brings extra events too. It is still free, you can walk the whole thing, and plenty of people turn up in festive jumpers or hats. Check your local event's page nearer the time, because not every course runs on the day, and remember your barcode.",
          "If you've never been, Christmas morning is a friendly first time. Nobody is there to race you.",
        ],
      },
      {
        heading: "Short sessions at home",
        body: [
          "If you like a proper workout, keep it short and keep it booked in. Fifteen or twenty minutes first thing, before the day gets away from you, is far easier to protect than an hour in the afternoon. Squats, lunges, press-ups against the kitchen worktop and a plank on the living room floor need no kit at all.",
          "If you train with a personal trainer, ask what they suggest for the weeks they're off. Many will happily give you a few sessions to do on your own so you don't lose momentum.",
        ],
      },
      {
        heading: "Make it a game, not a lecture",
        body: [
          "Sociable movement works better than solo virtue. A kick-about in the park, a family bike ride on new Christmas bikes, ice skating, sledging if you're lucky enough to get snow, or dancing to the music channel all count, and nobody has to call it exercise.",
          "It is also kind to remember that not everyone wants to talk about calories or weight over Christmas. Keep your own goals to yourself, invite people along, and let them say no.",
        ],
      },
      {
        heading: "Then, January",
        body: [
          "If you want to start properly in the new year, a little planning in the quiet days after Christmas goes a long way. Find a trainer or a class near you, book the first session for the first full week of January, and you'll be one of the people who started rather than one of the people who meant to.",
        ],
      },
    ],
    related: [
      { href: "/christmas-parkruns", label: "Which parkruns are on Christmas Day and New Year's Day" },
      { href: "/articles/how-parkrun-changed-saturday-mornings", label: "How parkrun changed Saturday mornings" },
      { href: "/articles/training-through-a-british-winter", label: "Training through a British winter" },
      { href: "/articles/starting-with-a-personal-trainer-in-january", label: "Starting with a personal trainer in January" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "pilates-vs-yoga",
    title: "Pilates vs yoga: what's the difference and which should you try?",
    summary: "They both happen on a mat and both make you bendier, but Pilates and yoga come from very different places and feel different in a class. What each one is, what it's good for, and how to choose.",
    published: "2026-12-11",
    updated: "2026-12-11",
    section: "pilates-yoga",
    headline: "Pilates or yoga? The honest difference, and how to pick",
    photo: { alt: "A mixed group sits cross-legged on mats in a bright studio, arms stretched out to the sides during a class", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/people-practicing-yoga-in-studio-j4Hrnxp6Mv8" },
    quick: [
      "Pilates is about control, core strength and precise movement.",
      "Yoga is about flowing through poses, flexibility and the breath, often with a calmer feel.",
      "Pick the one you'll keep going to. Plenty of people do both.",
    ],
    sections: [
      {
        heading: "Same mat, different roots",
        body: [
          "From the doorway, a Pilates class and a yoga class can look almost identical: people on mats, moving slowly, breathing loudly. But they come from very different places.",
          "Yoga is thousands of years old and comes from India, where it was part of a wider spiritual practice. The yoga taught in most UK classes today focuses on the physical poses and the breath, though many teachers keep some of the relaxation and meditation that goes with it.",
          "Pilates is a much newer invention. It was developed in the early twentieth century by Joseph Pilates, who originally called it Contrology, and was brought to wider fame in New York. It was designed as a method of exercise, with a strong focus on controlled movement and the deep muscles around the trunk.",
        ],
      },
      {
        heading: "What a Pilates class feels like",
        body: [
          "Pilates tends to feel precise. You'll do lots of small, controlled movements, often lying down, with a teacher talking about posture, alignment and which muscles should be working. The repetitions are slow, and the focus is on doing each one well rather than doing lots of them. It can be surprisingly hard work.",
          "There are two main kinds. Mat Pilates needs nothing more than a mat and sometimes small props like a ball or band. Reformer Pilates uses a sliding machine with springs to add resistance, and has become hugely popular in studios across the UK.",
        ],
      },
      {
        heading: "What a yoga class feels like",
        body: [
          "Yoga is more about moving between poses and holding them, linked to the breath. Styles vary a lot. Vinyasa and power yoga flow quickly and can be sweaty, hatha is usually slower, and yin and restorative yoga are mostly about long, gentle holds. Hot yoga does it all in a heated room.",
          "Most yoga classes end with a few minutes lying still, and many include some breathing practice or a short relaxation. If you're looking for something that calms you down as well as stretches you out, yoga is often the better bet.",
        ],
      },
      {
        heading: "Which is better for what",
        body: [
          "If your main aim is core strength, posture or control, especially if you sit at a desk all day, Pilates is a natural fit. It's also popular with people coming back from injury and after having a baby, though anyone with a health condition, back pain or a recent pregnancy should check with a GP or physio first and tell the instructor.",
          "If you want flexibility, balance and a bit of headspace, yoga is a great choice. Both build strength and both improve how you move, so you won't go wrong with either. Neither is a replacement for some heavier strength work or cardio if those are your goals, but both make a very good partner to them.",
        ],
      },
      {
        heading: "How to choose (and why you don't have to)",
        body: [
          "Try one class of each and see which one you look forward to. The one you'll actually go to every week is the better choice, whatever anyone says about the benefits.",
          "If you're nervous, look for classes labelled beginners or foundations, or book a one-to-one session first. A good instructor will ask about injuries before you start and give you easier options for anything that doesn't feel right. Plenty of people end up doing both: Pilates for strength and control, yoga for stretching and switching off.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/pilates", label: "Pilates instructors" },
      { href: "/specialisms/yoga", label: "Yoga teachers and trainers" },
      { href: "/articles/reformer-vs-mat-pilates", label: "Reformer vs mat Pilates" },
      { href: "/articles/pilates-for-beginners", label: "Pilates for beginners" },
    ],
  },
  {
    slug: "christmas-gifts-for-people-who-train",
    title: "Christmas gift ideas for people who love fitness (that they'll actually use)",
    summary: "With a week to go, presents for the runner, the living-room lifter and the Pilates regular in your life, plus how to give sessions with a personal trainer without dropping a hint.",
    published: "2026-12-18",
    updated: "2026-12-21",
    section: "training",
    headline: "Step away from the novelty socks: Christmas gifts for people who train",
    photo: { alt: "A runner dressed as Father Christmas, mid-stride in a city road race", credit: "Jim Luo", source: "https://unsplash.com/photos/man-in-santa-costume-running-a-race-27To-SUJKGY" },
    quick: [
      "The best fitness gifts make the next session easier, not harder.",
      "Shoes and big kit are personal: give a voucher, not a guess.",
      "Skip anything that hints someone should change how they look.",
    ],
    callout: { at: 0, big: "7", text: "days to go. Vouchers, class passes and race entries can all be sorted at the last minute" },
    shop: "new-year-plan-bundle",
    ads: { placement: "gifts", at: 3 },
    sections: [
      {
        heading: "The one rule",
        body: [
          "The fitness present that gets used is the one that makes the next session a little easier: warmer, brighter, comfier, or simply one less thing to sort out. The one that ends up in a drawer is usually the clever gadget nobody asked for.",
          "So before you buy, do some quiet detective work. What do they already do, and when? What do they moan about? Cold hands on the morning run, a mat that slides on the kitchen floor and a barcode forgotten every other Saturday are all problems you can wrap.",
        ],
      },
      {
        heading: "For the runner",
        body: [
          "Winter running happens in the dark for a lot of people, so a decent head torch, a bright or reflective layer and a pair of thin running gloves are the kind of thing they will reach for every week. Proper running socks are the rare socks that get a genuine thank you.",
          "If they do parkrun, a barcode wristband or tag means the barcode is never left at home. And if they have mentioned a race, an entry for it shows you were listening.",
          "Leave the running shoes to them. Fit is personal, and many running shops like to watch you run before suggesting a pair. A voucher for their favourite shop does the same job without the guesswork.",
        ],
      },
      {
        heading: "For the living-room lifter",
        body: [
          "People who train at home tend to need a few simple things done well: a thicker, grippier mat, a set of resistance bands, or a kettlebell or dumbbells at a sensible weight. Weights are the gift where it pays to ask, or at least to look at what they already use, because too light gets boring and too heavy gets left in the hall.",
          "Big kit like benches and racks needs space and a firm yes. If in doubt, a voucher for a fitness shop lets them choose.",
        ],
      },
      {
        heading: "For the Pilates or yoga regular",
        body: [
          "A class pass at the studio they already go to is hard to beat, because it is money they would have spent anyway. Many reformer studios ask people to wear grip socks, so a couple of pairs make a good stocking filler for regulars. A well-made mat or a bag to carry it in will get used too.",
        ],
      },
      {
        heading: "Sessions with a personal trainer",
        body: [
          "Sessions with a trainer can be a brilliant present for someone who has said they want help getting started, or getting stronger after a break. Plenty of independent trainers will sell a block of sessions or a gift voucher if you ask them directly.",
          "Two things make it go well. First, let them choose: a voucher to put towards a trainer, or a list of a few local options, is better than a booked appointment with someone they have never spoken to. Second, let them book the first conversation themselves. A good trainer will ask about health, injuries and goals before the first session, and that is a chat people should have on their own terms. It is also worth checking any trainer is properly qualified and insured before you buy.",
        ],
      },
      {
        heading: "And for your own personal trainer?",
        body: [
          "There is no rule that says you should give your PT a present, and a good trainer won't expect one. If you want to say thank you, the things most trainers value cost little: a card that says what difference the sessions made, a review on the site or page where they find clients, or recommending them to a friend.",
          "Most independent trainers are small businesses, so that kind of word of mouth is often worth more to them than anything wrapped. If you would like to give something too, keep it simple and personal rather than fitness-themed: they already own a water bottle.",
        ],
      },
      {
        heading: "What to leave on the shelf",
        body: [
          "Unless someone has specifically asked for them, skip the bathroom scales, the diet books and anything with “body” and “blitz” on the box. A present that suggests someone should change how they look is a hint, not a gift, and Christmas morning is a bad time to deliver it.",
          "Clothes in a guessed size, gadgets that need a monthly subscription and anything that needs a lot of space are best checked first, or swapped for a voucher.",
        ],
      },
      {
        heading: "And one for you",
        body: [
          "If January is when you plan to start, you can give yourself a head start now. Our shop has plans you can download and follow from your first session, and you can browse trainers near you by town in the meantime, so the first week of the new year is already sorted.",
          "The same plans work as a last-minute present for someone who has said they want to start in January. Tick the gift box at checkout and the PDF opens with a page made out to them, with your message, ready to forward on Christmas morning.",
        ],
      },
    ],
    related: [
      { href: "/articles/how-to-check-a-personal-trainer-is-qualified", label: "How to check a trainer is qualified" },
      { href: "/specialisms/running", label: "Running coaches" },
      { href: "/specialisms/pilates", label: "Pilates instructors" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "is-a-personal-trainer-worth-it",
    title: "Is a personal trainer worth it? Who it pays off for, and who can skip it",
    summary: "What you really get from a personal trainer, who gets the most out of one, when you can do without, and how to make every session count if you go for it.",
    published: "2026-12-01",
    updated: "2026-12-01",
    section: "choosing",
    headline: "Is a personal trainer worth it? Yes, no, and the bit in between",
    photo: { alt: "A personal trainer explains an exercise to a woman on the gym floor", credit: "Sergio Kian", source: "https://unsplash.com/photos/a-man-talking-to-a-woman-in-a-gym-M93-M-p95KU" },
    quick: [
      "You're paying for a plan, a coach watching your form, and someone expecting you.",
      "It's most worth it when you're starting out, coming back, or stuck.",
      "Even a short block of sessions can set you up to train on your own.",
    ],
    callout: { at: 3, big: "Level 3", text: "Diploma in Personal Training: the standard qualification to look for in a UK personal trainer" },
    shop: "dumbbell-only-plan",
    sections: [
      {
        heading: "What you're really paying for",
        body: [
          "A personal trainer isn't just someone counting your reps. You're paying for three things: a plan built around you, a trained eye on how you move, and an appointment that someone else is expecting you to keep.",
          "That last one sounds small, but it is often the one that matters most. Plenty of people know roughly what they should be doing. What they struggle with is doing it on a wet Tuesday in February. A booked session with a real person waiting for you is very hard to talk yourself out of.",
        ],
      },
      {
        heading: "When a trainer is most worth it",
        body: [
          "If you are brand new to exercise, or nervous about walking into a gym, a trainer can save you months of guesswork and make the whole thing feel far less daunting. The same goes for people coming back after a long break, an injury or having a baby, where a sensible starting point matters more than ever.",
          "Trainers are also worth it when you are stuck: the same weights for months, a weight-loss plateau, or a goal like a first race that you don't know how to build towards. And if you have a health condition or you're older and want to get stronger safely, a trainer with the right experience can give you confidence that you're doing the right things.",
        ],
      },
      {
        heading: "When you might not need one",
        body: [
          "If you already train regularly, enjoy it and keep making progress, you may not need a trainer every week. The same is true if you love a particular class or club and turn up without fail: you already have the structure and the people expecting you.",
          "Some people simply prefer to work things out on their own with a plan to follow. That is a perfectly good way to train, as long as the plan is sensible and you start lighter than you think you need to.",
        ],
      },
      {
        heading: "How to tell if a trainer will be worth it for you",
        body: [
          "A trainer is only worth it if they are good at their job and suit you. Personal trainer isn't a protected title in the UK, so check the basics: the standard qualification is a Level 3 Diploma in Personal Training, and a self-employed trainer should have insurance that covers personal training.",
          "Then look for experience with people like you. A trainer who works mostly with bodybuilders may not be the best fit for a nervous beginner, and the reverse is true too. On LocalPT you can filter trainers by specialism, from beginners and healthy ageing to pre and postnatal and injury rehab.",
        ],
      },
      {
        heading: "You don't have to sign up forever",
        body: [
          "One of the most useful ways to use a trainer is as a short course rather than a lifelong habit. A block of sessions to learn the basics, build a routine and leave with a plan can set you up to train on your own for a long time. Some people then check in every few weeks to have their technique looked at and their plan moved on.",
          "If money is tight, there are other ways to get a coach in your corner. Small group sessions and outdoor bootcamps usually cost less per person than one-to-one training, and online coaching gives you a plan and regular check-ins without a trainer in the room.",
        ],
      },
      {
        heading: "Making every session count",
        body: [
          "If you do book, tell your trainer what you want from the start, and be honest about your health, your injuries and how much time you really have. Turn up on time, ask questions, and do the bits they suggest between sessions. The people who get the most from a trainer are rarely the fittest at the start. They are the ones who keep turning up.",
          "It is also fine to change your mind. If after a few sessions it doesn't feel right, say so and try someone else. You will be spending a lot of time together, and getting on matters.",
        ],
      },
    ],
    related: [
      { href: "/locations", label: "Personal trainers by town" },
      { href: "/specialisms/confidence", label: "Trainers who work well with beginners" },
      { href: "/specialisms/bootcamp", label: "Outdoor bootcamps" },
      { href: "/articles/how-to-check-a-personal-trainer-is-qualified", label: "How to check a trainer is qualified" },
    ],
  },
  {
    slug: "couch-to-5k-what-your-first-5k-is-really-like",
    title: "Couch to 5K: what the nine weeks are really like, and how to finish",
    summary: "What really happens on the NHS Couch to 5K plan, the weeks where most people wobble, and how to get from your first run to your first 5k start line.",
    published: "2026-12-01",
    updated: "2026-12-01",
    section: "running",
    headline: "From sofa to start line: what your first 5k is really like",
    photo: { alt: "A man in a red jacket jogs along a gravel track on a sunny day", credit: "Jenny Hill", source: "https://unsplash.com/photos/person-running-Io2Zgb3_kdk" },
    quick: [
      "Couch to 5K is free from the NHS: three runs a week for nine weeks.",
      "Repeating a week isn't failing. It's how most people finish.",
      "Slow down. If you can't talk, you're going too fast.",
    ],
    callout: { at: 0, big: "9", text: "weeks of the free NHS Couch to 5K plan, with three runs a week and a rest day between each" },
    shop: "first-half-marathon-plan",
    ads: { placement: "firstRun", at: 3 },
    sections: [
      {
        heading: "The plan everyone's talking about",
        body: [
          "If someone you know has taken up running in the last few years, there's a good chance they started with Couch to 5K. It is a free plan from the NHS, built for people who don't run, and you can follow it on the NHS Couch to 5K app, on the NHS website or on a printed sheet stuck to the fridge.",
          "The idea is simple. You run three times a week for nine weeks, with a rest day between each run. You start by mixing short bursts of running with walking, and each week the running bits get a little longer. By the end, the plan has you running for 30 minutes without stopping.",
        ],
      },
      {
        heading: "The first run is the hardest",
        body: [
          "The first run is mostly a battle with your own head. You may feel slow, self-conscious and sure that everyone is watching. They aren't. Pick a quiet route or a park loop, go at a time that suits you, and remember that every runner you pass once did a first run too.",
          "Go slower than you think you need to. A good rule is that you should be able to say a sentence while you run. If you can't, ease off. Speed comes later, and for this plan it doesn't matter at all.",
        ],
      },
      {
        heading: "The weeks where people wobble",
        body: [
          "Most people find the first few weeks go better than expected. Then the runs get longer, and there is often a week where the jump feels big. This is where lots of people quietly stop.",
          "Here's the secret: repeating a week is not failing. Plenty of people repeat a run, or a whole week, before moving on. The plan still works if it takes you twelve weeks instead of nine. What doesn't work is skipping rest days to catch up, because that is when niggles turn into injuries.",
        ],
      },
      {
        heading: "Aches, pains and kit",
        body: [
          "Some stiffness in your legs for a day or two is normal when you start. Sharp pain, pain that gets worse as you run, or pain in a joint that hangs around is different: stop, rest, and get it checked if it doesn't settle. If you have a heart condition or any worries about your health, the NHS suggests talking to a GP before you start.",
          "You don't need much kit. Comfortable clothes, a supportive sports bra if you need one, and decent running shoes make the biggest difference. In winter, wear something bright or reflective and stick to well-lit routes when it's dark.",
        ],
      },
      {
        heading: "Thirty minutes isn't always 5k (and that's fine)",
        body: [
          "Here's something nobody tells you at the start: the end of the plan is about time, not distance. Running for 30 minutes gets some people past 5k, and leaves others a little short. Both are a brilliant result.",
          "If you want to cover the full distance, keep running three times a week and add a few minutes at a time. There is no rush.",
        ],
      },
      {
        heading: "Your first 5k start line",
        body: [
          "The most popular place to run your first 5k is parkrun: a free, timed 5k every Saturday morning in parks across the UK. People walk, jog and run it, there's always a volunteer at the back, and nobody minds how long you take.",
          "If you want more help, a running coach can look at how you run, build your plan around your week, and keep you going when motivation dips. On LocalPT you can find running coaches by town, as well as outdoor bootcamps where running is part of the mix.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/running", label: "Running coaches" },
      { href: "/articles/how-parkrun-changed-saturday-mornings", label: "How parkrun changed Saturday mornings" },
      { href: "/articles/training-through-a-british-winter", label: "Keeping going through a British winter" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "how-to-start-lifting-weights",
    title: "How to start lifting weights as a beginner (without getting hurt)",
    summary: "Why strength training is worth doing at any age, what your first few weeks with weights should feel like, and the beginner mistakes that lead to injuries.",
    published: "2026-12-01",
    updated: "2026-12-01",
    section: "training",
    headline: "Lifting weights isn't just for bodybuilders. Here's how to start without getting hurt",
    photo: { alt: "A woman lifts a barbell from the floor while a trainer watches her form", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/woman-lifting-weights-with-trainer-watching-rD0poLlu57M" },
    quick: [
      "UK guidelines say adults should do strength work on at least two days a week.",
      "Learn a handful of movements before you worry about the weight.",
      "Add a little at a time. Big jumps are how beginners get hurt.",
    ],
    callout: { at: 0, big: "2", text: "days a week of muscle-strengthening activity: what the UK Chief Medical Officers recommend for adults" },
    shop: "beginner-gym-plan",
    ads: { placement: "homeKit", at: 1 },
    sections: [
      {
        heading: "Strength isn't just for gym regulars",
        body: [
          "Lifting weights used to have an image problem: grunting, mirrors and protein shakes. These days the weights area is full of all sorts of people, and for good reason. The UK Chief Medical Officers' guidelines say adults should do activities that strengthen their muscles on at least two days a week, alongside around 150 minutes of moderate activity such as brisk walking.",
          "Most people manage the walking far more easily than the strength part. Yet getting stronger makes everyday life easier at any age: carrying shopping, lifting children, getting up from the floor, and staying steady on your feet as you get older.",
        ],
      },
      {
        heading: "Weights don't have to mean barbells",
        body: [
          "Muscle-strengthening activity covers a lot more than the barbell. Dumbbells, kettlebells, resistance bands, gym machines and your own body weight all count. So does heavy gardening, according to the NHS.",
          "For a beginner, the best kit is whatever you will actually use. A couple of dumbbells at home can be a brilliant start. Machines in a gym are a good way to learn because they guide the movement. Free weights take a bit more practice but let you train in more natural ways.",
        ],
      },
      {
        heading: "Learn the movements first",
        body: [
          "Almost every strength programme is built from the same handful of movements: squatting, hinging at the hips (think picking something up from the floor), pushing, pulling and carrying. Learn to do those well with light weights, or none at all, before you worry about how much you're lifting.",
          "This is where a trainer earns their money. A good one will watch how you move, give you one or two simple pointers at a time, and pick exercises that suit your body and any old injuries. Even a few sessions to learn the basics can make training on your own far safer.",
        ],
      },
      {
        heading: "What the first few weeks should feel like",
        body: [
          "Early sessions should feel a bit too easy. Finish each set feeling you could have done a few more, rather than straining for the last one. Your body needs time to learn the movement, and your muscles, tendons and joints need time to get used to the load.",
          "Expect to feel stiff for a day or two after the first few sessions. That's normal and usually fades as you get used to it. Sharp pain, or pain in a joint that doesn't go away, is a sign to stop and get it checked.",
        ],
      },
      {
        heading: "The beginner mistakes that lead to injuries",
        body: [
          "The most common one is adding too much, too soon. Progress comes from small steps: a little more weight, an extra rep or an extra set, not a big leap because you felt good last week. The second is copying a routine built for someone with years of training behind them. The third is skipping rest. Muscles get stronger between sessions, not during them, so leave a day or so between training the same muscles hard.",
          "And don't let your ego pick the weight. Nobody in the gym is keeping score, and the people who stay injury-free tend to be the ones who are happy to go lighter and do it well.",
        ],
      },
      {
        heading: "Getting help",
        body: [
          "If you'd like someone to show you the ropes, look for a trainer who lists strength training, or who works with beginners. If you're older, pregnant, have recently had a baby or have a health condition, look for experience with that, and check with your GP or midwife first if you are unsure. If you'd rather follow a plan on your own, our shop has a beginner gym plan and a dumbbell-only plan for home.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/strength", label: "Strength trainers" },
      { href: "/specialisms/confidence", label: "Trainers who work well with beginners" },
      { href: "/specialisms/older-adults", label: "Healthy ageing trainers" },
      { href: "/articles/what-happens-in-a-personal-training-session", label: "What happens in a PT session?" },
    ],
  },
  {
    slug: "personal-training-for-weight-loss",
    title: "Personal training for weight loss: what to expect, honestly",
    summary: "What a personal trainer can and can't do if you want to lose weight, how much difference exercise really makes, and what a sensible rate of weight loss looks like.",
    published: "2026-12-01",
    updated: "2026-12-01",
    section: "body-mind",
    headline: "Want to lose weight with a personal trainer? What they can (and can't) do for you",
    photo: { alt: "A trainer kneels beside a woman to coach her through a dumbbell exercise", credit: "maxhome fitness", source: "https://unsplash.com/photos/a-man-and-woman-exercising-wSUlQl8HPYc" },
    quick: [
      "Exercise helps, but what you eat usually makes the bigger difference to weight.",
      "The NHS suggests aiming to lose 0.5 to 1kg a week.",
      "Be wary of anyone promising dramatic results by a set date.",
    ],
    callout: { at: 2, big: "1kg", text: "a week at most: the NHS suggests aiming to lose 0.5 to 1kg (1 to 2lb) a week" },
    shop: "high-protein-guide",
    sections: [
      {
        heading: "The honest bit first",
        body: [
          "Losing weight is one of the most common reasons people look for a personal trainer, especially in January. A good trainer can help a lot. But it is worth knowing up front what they can and can't do, so you choose the right person and don't feel let down in March.",
          "Exercise on its own usually makes a smaller difference to your weight than people hope. An hour with a trainer burns energy, but it is easy to eat that back without noticing. Where exercise really earns its place is in everything else: stronger muscles, a fitter heart, better sleep and mood, and a routine that makes healthier choices feel easier.",
        ],
      },
      {
        heading: "What a trainer can do for you",
        body: [
          "A trainer can build a plan you can stick to, help you get stronger so everyday life gets easier, and keep you turning up when motivation dips. They can also help you move more outside sessions, which matters just as much: the NHS suggests adults get around 150 minutes of activity a week, and that can be broken into shorter sessions.",
          "Many trainers will also talk about food, sleep and habits in general terms. That kind of general healthy-eating guidance is useful. Detailed or medical diet advice is a different job.",
        ],
      },
      {
        heading: "What a sensible rate looks like",
        body: [
          "The NHS suggests aiming to lose 0.5 to 1kg (1 to 2lb) a week. That can feel slow when you're keen, but it adds up over months, and it is far more likely to last than a crash plan.",
          "The scales also wobble from day to day for all sorts of reasons. Many trainers suggest tracking other things too: how your clothes fit, how far you can walk, how much you can lift, or how you feel getting up the stairs.",
        ],
      },
      {
        heading: "Trainers, nutritionists and dietitians",
        body: [
          "In the UK, dietitian is a protected title: dietitians are registered with the Health and Care Professions Council and can give medical diet advice, for example if you have diabetes or another health condition. Nutritionist and personal trainer are not protected titles in the same way, so qualifications vary.",
          "If you have a health condition, take regular medication or are thinking about a big change to how you eat, speak to your GP first, who can refer you on if needed. The NHS also has a free NHS Weight Loss Plan app with tips on eating and moving more.",
        ],
      },
      {
        heading: "Red flags to watch for",
        body: [
          "Be wary of any trainer who promises a set amount of weight lost by a set date, sells you a strict diet or supplements as part of the package, or makes you feel bad about your body. Good trainers talk about health, strength and habits, and they ask about your medical history before they start.",
          "Also be wary of anyone who pushes you to buy a big block of sessions before you've met. Try a session or a short block first, and see how you get on.",
        ],
      },
      {
        heading: "Finding the right trainer",
        body: [
          "Look for trainers who list weight loss and who talk about building habits, not quick fixes. If you're starting from scratch or feel nervous about exercise, a trainer who works well with beginners is a good bet, and if you'd rather not train in a gym, plenty of trainers come to your home or coach outdoors.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/weight-loss", label: "Weight loss trainers" },
      { href: "/specialisms/home-visits", label: "Trainers who come to your home" },
      { href: "/articles/starting-with-a-personal-trainer-in-january", label: "A realistic first 12 weeks" },
      { href: "/locations", label: "Personal trainers by town" },
    ],
  },
  {
    slug: "how-to-find-a-personal-trainer",
    title: "How to find a personal trainer near you (and pick one you'll stick with)",
    summary: "Where to look for a personal trainer near you, how to narrow it down to three, and what to say in your first message, whether you're a complete beginner or getting back into it.",
    published: "2026-12-01",
    updated: "2026-12-01",
    section: "choosing",
    headline: "How to find a personal trainer you'll actually want to see every week",
    photo: { alt: "A trainer watches a smiling woman push a weighted sled across a gym floor", credit: "TSquared Lab", source: "https://unsplash.com/photos/woman-performs-exercise-with-trainer-at-gym-cCJQzTPkoFg" },
    quick: [
      "Work out where and when you can train before you start looking.",
      "Shortlist three trainers, not thirty, and message all three.",
      "A good trainer asks about your health and goals before asking for money.",
    ],
    callout: { at: 1, big: "1,300+", text: "independent trainers, studios and instructors listed on LocalPT, searchable by town" },
    shop: "beginner-gym-plan",
    sections: [
      {
        heading: "Start with your week, not the trainer",
        body: [
          "Most people start by looking for the best trainer. It works better to start with your own week. The most impressive trainer in your town is no use if they only work at the other end of it, at six in the morning, on the days you do the school run.",
          "So before you search, answer three questions. Where would you like to train: a gym, a small studio, a park, your own home, or online? When can you really get there, week in, week out? And what do you want help with: getting started, getting stronger, losing weight, a race, a bad back, or getting back to exercise after a baby? Those answers will cut a long list down to a handful very quickly.",
        ],
      },
      {
        heading: "Where to look",
        body: [
          "A directory is the quickest place to start, because you can see everyone in one place and filter by what matters to you. On LocalPT you can browse by town, then narrow it down by specialism, by trainers who come to your home, or by trainers who coach online.",
          "If you already belong to a gym, ask there too. Plenty of trainers who work in gyms are self-employed, and most are happy to have a quick chat on the gym floor. Word of mouth is worth a try as well: ask friends, colleagues or your running club who they have trained with, and what it was like.",
          "Lots of trainers also share their work on social media. That can be a useful way to see how someone coaches and talks to people, but treat it like any other advert and check the basics before you book.",
        ],
      },
      {
        heading: "New to all this? Look for patience, not a six-pack",
        body: [
          "If you have never trained before, or it has been a long time, the trainer's own fitness matters far less than how they treat beginners. Look for people who mention beginners, confidence or building habits, and who talk about the people they train rather than just themselves.",
          "A good beginners' trainer will make the first few weeks feel almost too easy, explain everything as they go, and never make you feel silly for asking. On LocalPT, these trainers are listed under Beginners & confidence.",
        ],
      },
      {
        heading: "Narrow it down to three",
        body: [
          "Three is a good number: enough to compare, few enough that you actually get in touch. For each one, check where they train, what they specialise in, and whether they have worked with people like you, for example older adults, people with an injury, or people who are pregnant or have recently given birth.",
          "Personal trainer isn't a protected title in the UK, so check the basics too. The standard qualification to look for is a Level 3 Diploma in Personal Training, and a self-employed trainer should have insurance that covers personal training. Most trainers are happy to tell you both.",
        ],
      },
      {
        heading: "What to put in your first message",
        body: [
          "Keep it short. Say what you would like help with, where and when you can train, and anything they should know about your health or injuries. Then ask whether they offer a first chat or a trial session, and how much sessions cost. Prices vary a lot between towns and trainers, so it is normal to ask straight away.",
          "Send the same message to all three. You don't owe anyone a long story, and comparing three replies side by side makes the choice much easier.",
        ],
      },
      {
        heading: "Signs you've found the right one",
        body: [
          "The right trainer replies clearly, answers what you asked, and asks you questions back: about your health, your goals, and how much time you really have. They can explain what the first few weeks will look like and why.",
          "Be wary of anyone who pushes you to buy a big block of sessions before you have met, or promises dramatic results by a set date. And remember that it is fine to try a session and decide someone isn't for you. You will be spending a lot of time together, so getting on matters.",
        ],
      },
      {
        heading: "No one nearby?",
        body: [
          "If there is nobody near you who fits, you still have options. Online coaching means a coach writes your plan and checks in with you, wherever you live. Some trainers travel to clients' homes, which helps if you don't want to go to a gym or can't easily get to one. And small group sessions or outdoor bootcamps give you a coach and a set time to turn up, usually for less per session than one-to-one.",
        ],
      },
    ],
    related: [
      { href: "/locations", label: "Personal trainers by town" },
      { href: "/specialisms/confidence", label: "Trainers who work well with beginners" },
      { href: "/online", label: "Online personal trainers" },
      { href: "/articles/questions-to-ask-a-personal-trainer", label: "Questions to ask before your first session" },
    ],
  },
  {
    slug: "personal-trainer-pt-private-trainer-names",
    title: "PT, personal trainer, private trainer or gym instructor? What each name means in the UK",
    summary: "PT, 1-2-1 training, private trainer, gym instructor, mobile PT, coach: what each name usually means in the UK, how a personal trainer differs from a gym instructor, and which one fits what you want.",
    updated: "2026-12-18",
    published: "2026-11-27",
    section: "choosing",
    headline: "PT, 1-2-1, private trainer, coach: the names decoded",
    photo: { alt: "A trainer kneels beside a client doing push-ups in a gym", credit: "Jonathan Borba", source: "https://unsplash.com/photos/woman-kneeling-beside-man-R0y_bEUjiOM" },
    quick: [
      "Personal trainer, PT and 1-2-1 training all mean much the same thing.",
      "What changes the price is where you train, who else is there and who the trainer works for.",
      "None of these titles is protected by law in the UK, so always ask about qualifications.",
    ],
    callout: { at: 6, big: "0", text: "of these job titles are protected by law in the UK" },
    sections: [
      {
        heading: "Mostly, they mean the same thing",
        body: [
          "Personal trainer, PT, personal training and one-to-one training all describe the same basic service: a trainer plans sessions around you, coaches you through them and keeps track of your progress. PT is simply the short form. Some people also say personal PT or private PT, which mean the same.",
          "The names start to matter when they tell you where you train, who else is in the session, and who the trainer works for. Those three things change the price and the feel of it far more than the label does.",
        ],
      },
      {
        heading: "1-2-1, one-to-one and small group",
        body: [
          "1-2-1 or one-to-one personal training means it is just you and the trainer for the whole session. It is the most flexible option and the most expensive per hour, because the trainer's time is all yours.",
          "Small group personal training, including bootcamps, puts a few people with one trainer. Each person gets less individual attention, but it costs less per session and some people find training with others keeps them going. Ask how many people are in a group, because small group can mean anything from three to twenty.",
          "Duo or partner training sits in between: two people, usually friends or a couple, sharing one trainer and splitting the cost.",
        ],
      },
      {
        heading: "Private trainer and gym PT",
        body: [
          "A private trainer or private PT is usually self-employed. They might rent space in a gym, run their own small studio, train people outdoors or come to your home. You book and pay them directly.",
          "Many gyms also employ trainers, and you usually need a membership there to train with them. LocalPT is built for independent trainers and small studios, so the trainers you find here run their own diaries and set their own way of working.",
        ],
      },
      {
        heading: "Personal trainer vs gym instructor: what's the difference?",
        body: [
          "A gym instructor usually works for a gym. They show new members how the equipment works, run inductions, keep an eye on the gym floor and may write you a general starter programme. In the UK the usual qualification is a Level 2 Certificate in Gym Instructing.",
          "A personal trainer works with you one to one, or in a small group, and builds sessions and a plan around your goals, history and any injuries, then adjusts it as you progress. The usual qualification is a Level 3 Diploma in Personal Training, which most people take after the Level 2. Many trainers also register with CIMSPA, the professional body for sport and physical activity.",
          "So a gym instructor helps everyone in the building get started safely, while a personal trainer coaches you specifically. Help from a gym instructor is often included in a membership; a personal trainer is booked and paid for separately. If you want a plan built for you and someone to keep you on track, you want a personal trainer.",
        ],
      },
      {
        heading: "Mobile and home personal trainers",
        body: [
          "A mobile personal trainer comes to you, at home, in a park or at your workplace, and brings the equipment. It suits parents, people with busy jobs and anyone who would rather not go to a gym. Some charge a little more to cover travel, and ask how far they will go and how much space you need.",
        ],
      },
      {
        heading: "Online personal trainers",
        body: [
          "An online personal trainer coaches you remotely. That might be live video sessions, or a written plan in an app with check-ins each week. It usually costs less than in-person training and works wherever you live, but nobody is there to correct your form in the moment, so it suits people who already know the basics. Our guide to online and in-person training goes into this in more detail.",
        ],
      },
      {
        heading: "Coach, instructor and teacher",
        body: [
          "Coach often means someone who specialises: a strength coach, running coach or online coach. Instructor is common for Pilates and for gym staff, and teacher for yoga. A Level 2 gym instructor can supervise you in a gym, while a Level 3 personal trainer is qualified to write programmes and coach you one to one.",
          "None of these titles is protected by law in the UK, so whatever someone calls themselves, it is worth asking what qualifications and insurance they hold.",
        ],
      },
      {
        heading: "Which should you search for?",
        body: [
          "If you want someone's full attention and a plan built for you, look for 1-2-1 personal training near you. If cost matters most, try small group sessions or a bootcamp. If getting to a gym is the problem, search for a mobile trainer or an online coach. You can filter by all of these here, and every listing shows what that trainer offers.",
        ],
      },
    ],
    related: [
      { href: "/locations", label: "Personal trainers by town" },
      { href: "/specialisms/home-visits", label: "Mobile personal trainers" },
      { href: "/online", label: "Online personal trainers" },
      { href: "/specialisms/bootcamp", label: "Small group and bootcamps" },
    ],
  },
  {
    slug: "pilates-for-beginners",
    title: "Pilates for beginners: what your first class is really like (+ 5 easy moves)",
    summary: "What a first Pilates class is like and how long it lasts, five beginner moves to try at home, the words instructors use, what to wear, how often to go, and how to find a beginners' class near you.",
    updated: "2026-12-21",
    published: "2026-11-26",
    section: "pilates-yoga",
    headline: "Your first Pilates class: the shaking is normal (and other things nobody tells you)",
    photo: { alt: "People stretching forward on mats in a studio", credit: "Christian Harb", source: "https://unsplash.com/photos/people-stretching-on-yoga-mats-in-a-studio-UGNGnSdEklQ" },
    quick: [
      "Mention any injury, pregnancy or recent birth on the health form, even if it seems minor.",
      "Small, slow movements are harder than they look. Shaking is normal; pain isn't.",
      "Once or twice a week is a good start.",
    ],
    callout: { at: 2, big: "45-60", text: "minutes: how long most Pilates classes last" },
    sections: [
      {
        heading: "What Pilates is",
        body: [
          "Pilates is a way of exercising that focuses on control, breathing and the deep muscles around your middle, hips and back. Movements are slow and precise rather than fast and sweaty. It suits most ages and fitness levels, because nearly every exercise has an easier and a harder version.",
          "You will usually choose between mat classes, done on the floor with your body weight, and reformer classes, done on a machine with springs. If you are not sure which, our guide to reformer and mat Pilates explains the difference.",
        ],
      },
      {
        heading: "Before your first class",
        body: [
          "Most instructors ask you to fill in a short health form. Mention any injuries, back or joint problems, recent surgery, pregnancy or a recent birth, even if they seem minor. Arrive five or ten minutes early so the instructor can talk to you and show you how to set up.",
          "Many reformer studios ask new clients to book an introduction class or a private session first. It is worth doing, because the machine takes a little getting used to.",
        ],
      },
      {
        heading: "What happens in your first class, and how long it lasts",
        body: [
          "Classes usually last 45 to 60 minutes. Expect to start lying on your back, learning how to breathe and how to find a comfortable position for your spine. From there the class works through a series of exercises for your middle, legs, arms and back, often finishing with some stretching.",
          "It may feel gentle at first, and then surprisingly hard. Small, slow movements done properly ask a lot of muscles you don't often use. Shaking is normal. If something pinches or hurts, stop and tell the instructor, who should give you another option.",
        ],
      },
      {
        heading: "Five beginner Pilates moves to try at home",
        body: [
          "These are the basic moves most beginners' classes build on. Do them slowly on a mat or carpet, breathing steadily, five to eight times each. Stop if anything hurts, and if you have a back problem, are pregnant or have recently given birth, get an instructor or physiotherapist to show you first.",
          "Pelvic curl: lie on your back with knees bent and feet flat. Breathe out and gently roll your hips and then your back off the floor, one section at a time, until you are resting on your shoulder blades. Breathe in at the top, then roll back down slowly.",
          "Toe taps: lie on your back and lift your legs one at a time so your knees are bent at a right angle over your hips. Keeping your lower back steady, lower one foot to tap the floor, bring it back, then switch legs.",
          "Chest lift: lie with knees bent and hands behind your head. Breathe out and curl your head and shoulders a little way off the floor, keeping your chin off your chest, then lower with control. It is smaller than a sit-up, and that is the point.",
          "Side-lying leg lift: lie on your side with your head resting on your lower arm and your legs long. Lift the top leg to about hip height and lower it slowly, without letting your hips roll back. Then turn over.",
          "Opposite arm and leg reach: on your hands and knees, slide one arm forward and the opposite leg back until both are level with your body, hold for a breath, then return and switch sides. Keep your hips level, as if balancing a cup of tea on your lower back.",
        ],
      },
      {
        heading: "Words you might hear",
        body: [
          "Neutral spine means keeping the natural curves of your back, neither flattened nor arched. Imprint means gently pressing your lower back towards the mat. Your powerhouse, or centre, is the band of muscles around your middle, hips and lower back. Instructors also talk a lot about breathing in through the nose and out through the mouth to help you move with control.",
          "You don't need to know any of this before you go. A good instructor will explain each term the first time it comes up.",
        ],
      },
      {
        heading: "What to wear and bring",
        body: [
          "Wear close-fitting clothes you can move in, so the instructor can see your position. Most people do Pilates barefoot on a mat, and many reformer studios ask for grip socks, so check before you go. Bring water. Mat classes usually provide mats, but some people prefer to bring their own.",
        ],
      },
      {
        heading: "How often to go, and when you'll notice a difference",
        body: [
          "Once or twice a week is a good start. Many people say they feel steadier, stand taller or move more easily after a few weeks of regular classes, though it varies from person to person. Pilates works well alongside walking, running or strength training, and the UK Chief Medical Officers' guidelines suggest adults do some muscle-strengthening activity on at least two days a week.",
        ],
      },
      {
        heading: "Choosing a class or instructor",
        body: [
          "Pilates teacher isn't a protected title in the UK, so ask what training your instructor has done, how long the course was, and whether it covered mat, reformer or both. Ask how many people are in a class and whether there is a beginners' class. Smaller groups mean more help with your position.",
          "If you have a back problem, an injury, a long-term condition, or are pregnant or recently postnatal, start with one-to-one sessions or a small group, and check with your GP, midwife or physiotherapist first. Some instructors specialise in these groups and will say so.",
        ],
      },
      {
        heading: "Starting Pilates in January",
        body: [
          "January is when a lot of people try Pilates for the first time, so plan a little ahead. Many studios run beginners' courses as blocks of four to six weeks that start in the first or second week of the month, and once a block is full you may wait until February. Evening and weekend reformer classes tend to book up first.",
          "If you can, book your introduction class or first block in late December or the first days of January. Then start with one class a week for the first month. It is easier to keep going with one class you never miss than three you skip by February.",
        ],
      },
      {
        heading: "Finding a beginners' Pilates class near you",
        body: [
          "Look for classes called beginners, foundation or introduction, and ask whether newcomers can join any week or need to start with a block. Mat classes in community halls are usually the cheapest way in; reformer studios cost more because of the machines and the smaller groups. Our Pilates listings cover independent instructors and small studios across the UK, by town, and each listing links to the instructor's own site so you can check class times and levels.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/pilates", label: "Pilates instructors near you" },
      { href: "/specialisms/reformer-pilates", label: "Reformer Pilates studios near you" },
      { href: "/articles/reformer-vs-mat-pilates", label: "Reformer or mat Pilates?" },
    ],
  },
  {
    slug: "starting-with-a-personal-trainer-in-january",
    title: "Starting with a personal trainer in January: a realistic first 12 weeks",
    summary: "How to start training in the new year without burning out by February: what to expect month by month, how to set a goal you can keep, and when to book.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "training",
    headline: "Why most January fitness plans are dead by February, and how to make yours last",
    photo: { alt: "Two people training with battle ropes in a gym", credit: "Meghan Holmes", source: "https://unsplash.com/photos/two-person-inside-gym-exercising-buWcS7G1_28" },
    quick: [
      "New year plans fail when they're built for the most motivated version of you.",
      "Pick one goal you can measure, like running 5k without stopping.",
      "Book in December: early morning and evening slots fill first.",
    ],
    callout: { at: 4, big: "150", text: "minutes of moderate activity a week, plus strength work on two days: the UK Chief Medical Officers' guideline" },
    shop: "beginner-gym-plan",
    sections: [
      {
        heading: "Why January plans fall apart",
        body: [
          "Most new year fitness plans don't fail because people are lazy. They fail because the plan is built for the most motivated version of you, the one who exists for about a fortnight. Five hard sessions a week, a strict diet and no rest days is a lot to fit around work, family and short, dark days.",
          "A trainer's real job in January is to slow you down a little: to build a routine you can still keep in March, when the motivation has worn off and the habit has to do the work.",
        ],
      },
      {
        heading: "Pick one goal you can measure",
        body: [
          "\"Get fit\" is hard to plan around. Something like \"squat my own body weight\", \"run 5k without stopping\", \"walk up the stairs at work without being out of breath\" or \"train twice a week until Easter\" gives you and your trainer something to work towards and a way to see progress.",
          "It is fine if your goal is about how you feel rather than how you look. Tell the trainer that at the start, so the plan fits.",
        ],
      },
      {
        heading: "Weeks 1 to 4: learn the basics",
        body: [
          "Expect the first month to feel easier than you thought. A good trainer will spend it teaching you a handful of movements (squatting, hinging, pushing, pulling and carrying) and finding a starting weight or level that leaves you with a bit in reserve.",
          "You will probably feel stiff for a day or two after the first few sessions. That usually settles as your body gets used to it. Sharp pain, or pain in a joint that doesn't go away, is different, so mention it.",
        ],
      },
      {
        heading: "Weeks 5 to 8: build the routine",
        body: [
          "By now the movements should feel familiar and your trainer should be adding a little each week: a bit more weight, an extra set, or a harder version of an exercise. This is also the point where most people start missing sessions, so it is worth agreeing fixed days and times that you treat like any other appointment.",
          "If you only see a trainer once a week, ask them for a short plan to do on your own on one other day. The UK Chief Medical Officers' guidelines suggest adults do muscle-strengthening activity on at least two days a week, alongside around 150 minutes of moderate activity such as brisk walking.",
        ],
      },
      {
        heading: "Weeks 9 to 12: check your progress",
        body: [
          "Around the three-month mark, sit down with your trainer and look back. Are you lifting more than in week one? Is the walk, run or flight of stairs easier? Are you still turning up? Use that to decide what comes next: the same goal with a harder target, a new goal, or fewer sessions with more training on your own.",
        ],
      },
      {
        heading: "When to book",
        body: [
          "Trainers are busiest in the first few weeks of January, and popular early morning and evening slots fill first. Getting in touch in December, even just to have a first conversation, gives you a better choice of times. If you start in mid-January or February instead, that is fine too. There is nothing special about the first of the month.",
        ],
      },
      {
        heading: "If you are new, older, pregnant or have a health condition",
        body: [
          "Tell the trainer before the first session. If you have a heart condition, high blood pressure, are pregnant or have recently given birth, or have had recent surgery, check with your GP or midwife first. Look for a trainer who lists the experience you need, such as working with beginners, older adults, or pre and postnatal clients.",
        ],
      },
    ],
    related: [
      { href: "/january-fitness", label: "January fitness near you, town by town" },
      { href: "/specialisms/confidence", label: "Trainers who work well with beginners" },
      { href: "/articles/how-often-should-you-see-a-personal-trainer", label: "How often should you see a trainer?" },
    ],
  },
  {
    slug: "bootcamps-and-small-group-training",
    title: "Bootcamps and small group training: what to expect and how to choose",
    summary: "What happens at an outdoor bootcamp or small group class, who it suits, how it differs from one-to-one training, and what to ask before you join.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "training",
    headline: "Bootcamp isn't the army: what really happens at a group session in the park",
    photo: { alt: "A coach watches a group doing push-ups outdoors", credit: "Will Haddock", source: "https://unsplash.com/photos/trainer-watches-athletes-doing-push-ups-outdoors-JmtGnsl_NuE" },
    quick: [
      "A good bootcamp gives easier and harder versions of every exercise.",
      "Small group training sits between a bootcamp and one-to-one sessions.",
      "Ask what happens when it rains, gets dark early or the park is waterlogged.",
    ],
    callout: { at: 1, big: "2-8", text: "people: the usual size of a small group personal training session" },
    sections: [
      {
        heading: "What a bootcamp actually is",
        body: [
          "A bootcamp is a group exercise class, usually outdoors in a park or on a playing field, run by a personal trainer. Sessions tend to last 45 minutes to an hour and mix bodyweight exercises, running or shuttle drills, and simple kit such as kettlebells, resistance bands or medicine balls.",
          "Despite the name, a well-run bootcamp shouldn't feel like the army. The trainer should give easier and harder versions of each exercise, so a beginner and a regular can work side by side.",
        ],
      },
      {
        heading: "Small group personal training",
        body: [
          "Small group personal training sits between a bootcamp and one-to-one sessions. Groups are usually somewhere between two and eight people, often indoors in a small studio, and the trainer has time to watch each person's technique and adjust weights for them. Some trainers let you bring a friend or partner to a one-to-one slot and split it between you.",
        ],
      },
      {
        heading: "Who group training suits",
        body: [
          "It suits people who enjoy training with others, find it easier to turn up when a group is expecting them, and want a trainer's structure without one-to-one costs. Lots of people also like being outside, especially in spring and summer.",
          "It is less suited to anyone who needs close individual attention: if you are coming back from an injury, are pregnant or recently postnatal, have a health condition, or want to learn technical lifts, a few one-to-one sessions first are usually a better start.",
        ],
      },
      {
        heading: "Questions to ask before you join",
        body: [
          "How many people are in a typical session, and is there a limit? Is there a trial session? What happens when it rains, gets dark early, or the park is waterlogged? Do they ask about your health and injuries before your first class? Are they qualified and insured, and do they carry a first aid kit?",
          "Ask what a typical week of sessions looks like, and whether the programme changes over time or repeats. Classes that build from one week to the next help you see progress.",
        ],
      },
      {
        heading: "Your first session",
        body: [
          "Arrive five or ten minutes early so the trainer can talk to you before it starts. Wear layers you can take off, trainers with a good grip (grass gets slippery), and bring water. In winter, a hat and gloves for the warm-up make a big difference. Take the easier option on everything the first time, then build up.",
        ],
      },
      {
        heading: "Outdoor training in the UK weather",
        body: [
          "Most outdoor groups run all year, but winter sessions are often shorter, move under cover or switch to an indoor space. Ask about lighting if sessions are early in the morning or after work, and how you will hear about cancellations.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/bootcamp", label: "Outdoor bootcamps near you" },
      { href: "/articles/questions-to-ask-a-personal-trainer", label: "Questions to ask a trainer" },
      { href: "/tools/heart-rate-zone-calculator", label: "Work out your heart rate zones" },
    ],
  },
  {
    slug: "how-to-check-a-personal-trainer-is-qualified",
    title: "How to check a personal trainer is qualified: Level 3, CIMSPA and insurance",
    summary: "What a Level 3 qualification means, how to look a trainer up on the CIMSPA register, and the insurance they should hold.",
    updated: "2026-12-21",
    published: "2026-11-24",
    section: "choosing",
    headline: "Anyone can call themselves a personal trainer. Here's how to check yours is the real deal",
    photo: { alt: "A trainer watches a woman lift a barbell", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/woman-lifting-weights-with-trainer-watching-rD0poLlu57M" },
    quick: [
      "Personal trainer isn't a protected title in the UK.",
      "Look for a Level 3 qualification, and search the CIMSPA directory.",
      "A self-employed trainer should have insurance and be happy to show it.",
    ],
    callout: { at: 1, big: "L3", text: "the Level 3 Diploma in Personal Training: the standard qualification to look for" },
    sections: [
      {
        heading: "Personal training isn't a protected title",
        body: [
          "In the UK anyone can call themselves a personal trainer. There is no law that says they need a qualification first. Most good trainers are qualified, but it is worth checking before you hand over money, especially if you have an injury or a health condition.",
        ],
      },
      {
        heading: "Level 2 and Level 3",
        body: [
          "A Level 2 Certificate in Gym Instructing lets someone supervise people in a gym and show them equipment. A Level 3 Diploma in Personal Training is the standard qualification for writing programmes and coaching people one to one. If someone is selling personal training, Level 3 is what to look for.",
          "Many trainers add specialist courses on top, such as antenatal and postnatal exercise, exercise referral, or training older adults. Ask which awarding body issued the course and roughly when they did it.",
        ],
      },
      {
        heading: "The CIMSPA register",
        body: [
          "CIMSPA, the Chartered Institute for the Management of Sport and Physical Activity, is the professional body for the sector. Trainers who hold a recognised qualification can join its directory as a member. Membership is voluntary, so not being listed doesn't mean someone is unqualified, but being listed is a good sign.",
          "You can search the directory on the CIMSPA website by name. If a trainer says they are a member and you can't find them, ask for their membership number.",
        ],
      },
      {
        heading: "Insurance and first aid",
        body: [
          "A self-employed trainer should have public liability insurance and professional indemnity insurance that covers personal training. It is reasonable to ask to see the certificate, and a professional won't mind.",
          "Ask whether they hold a current first aid certificate that includes CPR. If they train people in parks or homes, they are often the only person there if something goes wrong.",
        ],
      },
      {
        heading: "Certified, qualified, registered: what the words mean",
        body: [
          "You will see trainers describe themselves as certified, qualified, accredited or registered. In the UK the thing to check is the qualification itself: which one it is, what level, and which awarding body issued it. A Level 3 Diploma in Personal Training from a recognised awarding body is what most people mean by a qualified PT.",
          "Trainers don't have to be on any register to work. Joining the CIMSPA directory is a voluntary extra that shows they hold a recognised qualification, so it is a useful check, not a requirement.",
        ],
      },
      {
        heading: "Checking a Pilates instructor",
        body: [
          "Pilates instructor isn't a protected title either. CIMSPA says the starting point is a Level 3 qualification in teaching mat Pilates, such as a Level 3 Diploma in Instructing Pilates Matwork. A personal training qualification on its own doesn't cover teaching Pilates.",
          "Teaching on the reformer and other equipment comes after that, through further training. If you are booking reformer classes, ask whether the instructor has trained on the reformer specifically.",
        ],
      },
      {
        heading: "Questions that tell you more than a certificate",
        body: [
          "Do they ask about your health, injuries and medication before the first session? Do they have a written plan for you, and do they record what you do? Can they explain why each exercise is there? Qualifications set a minimum. These answers show how a trainer actually works.",
        ],
      },
    ],
    related: [
      { href: "/articles/questions-to-ask-a-personal-trainer", label: "Questions to ask before your first session" },
      { href: "/trainers", label: "Search independent trainers" },
      { href: "/specialisms/pilates", label: "Pilates classes near you" },
    ],
  },
  {
    slug: "pre-and-postnatal-personal-training",
    title: "Pre and postnatal personal training: what it is and when to start",
    summary: "What a pre and postnatal trainer does differently, when it is usually safe to start after birth, and what to ask them.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "body-mind",
    headline: "Exercise while pregnant and after birth: what's safe, and when to start",
    photo: { alt: "A pregnant woman in a tank top, side on", credit: "Jeferson Santu", source: "https://unsplash.com/photos/a-pregnant-woman-in-black-pants-and-a-tan-tank-top-qH3kUl3JUxc" },
    quick: [
      "NHS guidance: if you were active before pregnancy, you can usually keep going and adjust as you go.",
      "After birth, your GP or midwife gives the go-ahead, not a trainer.",
      "Leaking, heaviness or doming down the middle of your stomach? Mention it at your check.",
    ],
    callout: { at: 2, big: "6-8", text: "weeks after birth: when most people have their postnatal check, before structured exercise" },
    shop: "postnatal-return-plan",
    sections: [
      {
        heading: "What makes it different",
        body: [
          "Pregnancy changes your balance, joints, breathing and core. A pre and postnatal trainer adapts exercise around that: fewer movements lying flat on your back later in pregnancy, careful core work, and a lot of attention to the pelvic floor.",
          "After birth, the focus is on rebuilding. That usually means breathing and pelvic floor work first, then gradually adding strength training and, much later, running or jumping.",
        ],
      },
      {
        heading: "Exercising while pregnant",
        body: [
          "NHS guidance says that if you were active before pregnancy you can usually keep going, adjusting as you go, and that it is fine to start gentle exercise if you weren't. Tell your midwife or GP what you plan to do, and stop and get advice if you feel pain, dizziness, bleeding or anything that worries you.",
        ],
      },
      {
        heading: "When to start after birth",
        body: [
          "Most people wait until their postnatal check, around six to eight weeks after birth, before starting structured exercise. After a caesarean it is often longer. Gentle walking and pelvic floor exercises can usually start sooner. Your GP or midwife is the person to give you the go-ahead, not a trainer.",
          "If you notice leaking, heaviness, or a gap or doming down the middle of your stomach (abdominal separation), mention it at your check. A women's health physiotherapist can assess it, and a good trainer will work from their advice.",
        ],
      },
      {
        heading: "What to ask a trainer",
        body: [
          "Ask what pre and postnatal qualification they hold, how they screen you before the first session, and how they would progress you from the basics back to your usual training. Ask whether they can train you at home, or whether you can bring your baby.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/pre-post-natal", label: "Pre and postnatal trainers across the UK" },
      { href: "/specialisms/home-visits", label: "Trainers who come to your home" },
      { href: "/online/pre-post-natal", label: "Online pre and postnatal trainers" },
    ],
  },
  {
    slug: "online-vs-in-person-personal-training",
    title: "Online or in-person personal training?",
    summary: "How online coaching works, who it suits, and when training in person with someone local is the better choice.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "choosing",
    headline: "Online coach or someone in the room? The honest pros and cons",
    shop: "dumbbell-only-plan",
    photo: { alt: "A woman stretches on a mat at home while watching a laptop", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/woman-stretching-on-yoga-mat-watching-laptop-02_PUCjs7pw" },
    quick: [
      "Online coaching suits people who know the basics, train at odd hours or travel a lot.",
      "New, injured, pregnant or learning technical lifts? Someone in the room makes a real difference.",
      "Plenty of local trainers do both.",
    ],
    sections: [
      {
        heading: "How online coaching works",
        body: [
          "Online coaches usually write you a programme in an app, check in weekly, and review videos of your lifts. Some also run live video sessions. You train on your own, at your gym or at home, at times that suit you.",
        ],
      },
      {
        heading: "Who online suits",
        body: [
          "Online coaching works well if you already know your way around a gym, train at odd hours, travel a lot, or live somewhere without a specialist nearby. It usually costs less per month than weekly one-to-one sessions, because the coach's time is spread across more people.",
        ],
      },
      {
        heading: "When in person is better",
        body: [
          "If you are new to exercise, coming back from an injury, pregnant or recently postnatal, or learning technical lifts, having someone in the room makes a real difference. They can see and correct things a video misses, and having a booked session makes it harder to skip.",
        ],
      },
      {
        heading: "Doing both",
        body: [
          "Many people start with a few sessions in person to learn the basics, then move to online check-ins. Lots of local trainers offer both, so it is worth asking.",
        ],
      },
    ],
    related: [
      { href: "/online", label: "Online coaches across the UK" },
      { href: "/locations", label: "Trainers near you" },
      { href: "/online/strength", label: "Online strength coaches" }, { href: "/online/weight-loss", label: "Online trainers for weight loss" }, { href: "/online/pilates", label: "Online Pilates classes" },
    ],
  },
  {
    slug: "questions-to-ask-a-personal-trainer",
    title: "Questions to ask a personal trainer before your first session",
    summary: "Ten questions to ask when you contact a trainer, so you know what you are paying for before you book.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "choosing",
    headline: "Ten questions to ask a personal trainer before you hand over any money",
    photo: { alt: "A trainer and client go through a plan on a clipboard", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/trainer-and-client-discussing-workout-plan-in-gym-6ESp0qoio_I" },
    quick: [
      "Ask about qualifications, insurance and who they usually train.",
      "Ask where sessions happen and whether you need your own gym membership.",
      "A good trainer will have plenty of questions for you too.",
    ],
    sections: [
      {
        heading: "About them",
        body: [
          "What qualifications do you hold, and are you insured? Who do you usually train, and have you worked with people like me? How long have you been training clients?",
        ],
      },
      {
        heading: "About the sessions",
        body: [
          "Where do sessions happen: a gym, a studio, a park or my home? If it is a gym, do I need my own membership? How long is a session, and how many people are in it?",
        ],
      },
      {
        heading: "About the plan",
        body: [
          "What happens in the first session? How will we measure progress? Do you give me anything to do between sessions, and do you help with food or just training?",
        ],
      },
      {
        heading: "About the money",
        body: [
          "How much is a session, and is it cheaper in a block? What is the cancellation policy? Is there a minimum commitment? Prices vary a lot between towns and trainers, so it is normal to ask before you book anything.",
        ],
      },
      {
        heading: "A good sign",
        body: [
          "A good trainer will have questions for you too: about your health, injuries, goals and how much time you really have. If someone is keen to sign you up without asking anything, keep looking.",
        ],
      },
    ],
    related: [
      { href: "/articles/how-to-check-a-personal-trainer-is-qualified", label: "How to check a trainer is qualified" },
      { href: "/specialisms/confidence", label: "Trainers who work well with beginners" },
      { href: "/online", label: "Online personal trainers" },
    ],
  },
  {
    slug: "how-to-choose-a-postnatal-personal-trainer",
    title: "How to choose a postnatal personal trainer",
    summary: "The qualifications, questions and warning signs to look for when you pick a trainer to help you get back to exercise after having a baby.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "choosing",
    headline: "Choosing a postnatal trainer: the red flags to watch for",
    photo: { alt: "A woman and a small child exercising on mats in a living room", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/a-woman-and-a-child-doing-yoga-in-a-living-room-lnQF8Z32VHE" },
    quick: [
      "Have your six to eight week check before you book anyone.",
      "Look for a specific pre and postnatal qualification on top of their main one.",
      "Be wary of anyone promising to get your body back by a deadline.",
    ],
    shop: "postnatal-return-plan",
    sections: [
      {
        heading: "Start with your postnatal check",
        body: [
          "Before you book anyone, have your six to eight week check with your GP and mention any leaking, heaviness, pain or a gap down the middle of your stomach. A trainer is not the right person to clear you to exercise. Their job is to build on the go-ahead from your GP, midwife or a women's health physiotherapist.",
        ],
      },
      {
        heading: "The qualification to ask about",
        body: [
          "General personal training courses cover pregnancy only briefly. Look for a specific pre and postnatal exercise qualification, usually a Level 3 course from a recognised awarding body, taken on top of their main personal training qualification. Ask what it was called and roughly when they did it.",
          "Some trainers have also done extra courses on the pelvic floor, abdominal separation or return to running after birth. These are useful, but they don't replace a physiotherapist if you have symptoms.",
        ],
      },
      {
        heading: "What a good first session looks like",
        body: [
          "Expect plenty of questions: what kind of birth you had, how you are sleeping, whether you are feeding, and any symptoms you have noticed. A good trainer will usually start with breathing, pelvic floor and gentle strength work, then build up slowly over weeks and months.",
          "They should be happy to work around naps, feeds and cancelled sessions. Ask whether you can bring your baby, train at home, or join a buggy or small group class if that suits you better.",
        ],
      },
      {
        heading: "Signs to keep looking",
        body: [
          "Be wary of anyone promising to get your body back by a deadline, pushing very low calorie diets while you are recovering or feeding, or putting you straight back on running, jumping or heavy lifting without checking how your body is coping. If something leaks, aches or bulges during a session, a good trainer will stop, change the exercise and suggest you speak to a physiotherapist.",
        ],
      },
      {
        heading: "Questions to ask before you book",
        body: [
          "What pre and postnatal qualification do you hold? How do you check how my pelvic floor and stomach are coping? How would you progress me from the basics back to the training I used to do? Do you ever refer clients to a physiotherapist, and who do you work with locally?",
        ],
      },
    ],
    related: [
      { href: "/specialisms/pre-post-natal", label: "Pre and postnatal trainers across the UK" },
      { href: "/articles/pre-and-postnatal-personal-training", label: "Pre and postnatal training: what it is and when to start" },
      { href: "/online/pre-post-natal", label: "Online pre and postnatal trainers" },
    ],
  },
  {
    slug: "reformer-vs-mat-pilates",
    title: "Reformer or mat Pilates: which should you choose?",
    summary: "How reformer and mat Pilates differ, what each one is good for, and how to pick a class or instructor if you are new to Pilates.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "pilates-yoga",
    headline: "Reformer or mat Pilates? What those springs are really for",
    photo: { alt: "A leg extended on a Pilates reformer", credit: "Roxana Popovici", source: "https://unsplash.com/photos/woman-does-pilates-exercise-on-a-reformer-machine-aY5uOJ2o96g" },
    quick: [
      "Same method: mat uses your body weight, reformer uses springs and a sliding carriage.",
      "The springs can support you as well as add resistance.",
      "Mat classes are usually bigger, cheaper and easier to find.",
    ],
    callout: { at: 0, big: "1900s", text: "when Joseph Pilates developed the exercises both styles come from" },
    sections: [
      {
        heading: "Same method, different equipment",
        body: [
          "Both come from the exercises Joseph Pilates developed in the early 1900s. Mat Pilates uses your body weight on a mat, sometimes with small equipment such as bands, balls or rings. Reformer Pilates uses a sliding carriage with springs and straps, so the instructor can make an exercise lighter or heavier by changing the springs.",
        ],
      },
      {
        heading: "What reformer is good for",
        body: [
          "The springs can support you as well as add resistance, which helps people who find some mat exercises hard to control. It often feels more like a strength workout, and many people like the variety. Classes are usually smaller because of the number of machines, and they tend to cost more per session.",
        ],
      },
      {
        heading: "What mat is good for",
        body: [
          "Mat work can be done anywhere, including at home between classes. It can be harder than it looks, because nothing is helping you. Classes are often bigger and cheaper, and they are widely run in community halls and leisure centres, so they are easier to fit around the week.",
        ],
      },
      {
        heading: "Classical, contemporary and studio equipment",
        body: [
          "Classical studios teach Joseph Pilates' original order of exercises, often on several pieces of equipment such as the tower, Cadillac and Wunda Chair. Contemporary classes adapt the method using modern exercise science. Neither is better. It comes down to the teaching and how you feel after a few sessions.",
        ],
      },
      {
        heading: "If you are new, injured or pregnant",
        body: [
          "Many reformer studios ask beginners to do an introduction or a private session first, which is worth doing. If you have an injury, a long-term condition or are pregnant, tell the instructor before you start. Some studios work alongside physiotherapists, and one-to-one sessions are often a better place to begin than a busy class.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/pilates", label: "Pilates instructors across the UK" },
      { href: "/specialisms/flexibility", label: "Trainers for flexibility" },
      { href: "/specialisms/reformer-pilates", label: "Reformer Pilates studios by town" }, { href: "/online/pilates", label: "Online Pilates classes" },
    ],
  },
  {
    slug: "what-happens-in-a-personal-training-session",
    title: "What happens in a personal training session, and how long does it last?",
    summary: "What to expect from your first session with a personal trainer, what a normal session looks like, and what to wear and bring.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "training",
    headline: "Your first PT session: what really happens (it's gentler than you think)",
    photo: { alt: "A trainer watches a man do push-ups", credit: "Vitaly Gariev", source: "https://unsplash.com/photos/man-does-push-ups-with-woman-spotting-him-chXrzX3WjEw" },
    quick: [
      "You'll fill in a health form first, often called a PAR-Q.",
      "The first session is mostly talking and watching how you move.",
      "Stiff for a day or two is normal. Sharp pain, or pain in a joint, isn't.",
    ],
    callout: { at: 2, big: "45-60", text: "minutes: how long most personal training sessions last" },
    shop: "beginner-gym-plan",
    sections: [
      {
        heading: "Before the first session",
        body: [
          "Most trainers will send you a health questionnaire, often called a PAR-Q, asking about medical conditions, injuries and medication. Answer it honestly. If you have a heart condition, high blood pressure, are pregnant or have had recent surgery, the trainer may ask you to check with your GP before you start.",
        ],
      },
      {
        heading: "The first session",
        body: [
          "The first session is usually lighter than people expect. You will talk about your goals, your week and what has or hasn't worked before. Then the trainer will watch you move: squatting, lunging, pushing, pulling and balancing. Some will take measurements, but you can say no to anything you aren't comfortable with.",
        ],
      },
      {
        heading: "A normal session",
        body: [
          "Most sessions last 45 to 60 minutes. A typical session starts with a warm-up, moves on to the main strength or fitness work, and finishes with a cool-down or some stretching. The trainer should explain why each exercise is there and adjust it if something hurts or feels too easy.",
          "Over the weeks, a good trainer will keep a record of what you lifted or did, so they can make it a little harder as you get stronger.",
        ],
      },
      {
        heading: "What to wear and bring",
        body: [
          "Wear comfortable clothes you can move in and trainers with a flat, grippy sole. Bring a water bottle and a small towel. Eat something light an hour or two before if you can, and tell the trainer if you feel dizzy or unwell at any point.",
        ],
      },
      {
        heading: "Feeling sore afterwards",
        body: [
          "It is normal to feel stiff a day or two after your first few sessions, especially in your legs. That usually eases within a few days and gets less as your body adapts. Sharp pain, or pain in a joint that doesn't go away, is different, so mention it to your trainer.",
        ],
      },
    ],
    related: [
      { href: "/articles/questions-to-ask-a-personal-trainer", label: "Questions to ask before your first session" },
      { href: "/specialisms/confidence", label: "Trainers who work well with beginners" },
      { href: "/tools/sessions-per-week", label: "How many sessions a week?" },
    ],
  },
  {
    slug: "how-often-should-you-see-a-personal-trainer",
    title: "How often should you see a personal trainer?",
    summary: "How many sessions a week make sense for different goals and budgets, and how to keep progressing between sessions.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "training",
    headline: "Once a week, three times, or once a month? How often you really need a PT",
    photo: { alt: "A row of dumbbells on a gym rack", credit: "Samuel Girven", source: "https://unsplash.com/photos/gym-dumbbells-on-rack-VJ2s0c20qCo" },
    quick: [
      "Once a week works well if you also train on your own.",
      "Two or three a week suits beginners, injury comebacks and big dates.",
      "Already training regularly? A check-in every two to four weeks can be enough.",
    ],
    callout: { at: 0, big: "150", text: "minutes of moderate activity a week, plus strength on two days: the NHS guideline for adults" },
    shop: "dumbbell-only-plan",
    sections: [
      {
        heading: "What the guidelines say",
        body: [
          "NHS guidance for adults is at least 150 minutes of moderate activity a week, such as brisk walking, plus strength exercises on at least two days a week. A trainer doesn't have to supply all of that. Their sessions can be the backbone, with walking and some work on your own filling the rest.",
        ],
      },
      {
        heading: "Once a week",
        body: [
          "One session a week works well if you also train on your own. The trainer checks your technique, sets your plan for the week and makes things harder over time. It is the most common choice for people fitting training around work and family.",
        ],
      },
      {
        heading: "Twice or three times a week",
        body: [
          "Two or three sessions suit people who are brand new to exercise, coming back from an injury, or working towards a date such as a wedding, a race or an operation. You get more coaching and more accountability, though it costs more, so it is common to do this for a few months and then drop back.",
        ],
      },
      {
        heading: "Every few weeks",
        body: [
          "If you already train regularly, a session every two to four weeks can be enough to review your technique and update your programme. Online coaching, where a coach writes your plan and checks in each week, is another way to keep support going for less money.",
        ],
      },
      {
        heading: "Small group sessions",
        body: [
          "Small group personal training, usually with two to eight people, gives you a coach and a set time to turn up, at a lower price per session than one-to-one. It suits people who like company and don't need a fully individual plan.",
        ],
      },
    ],
    related: [
      { href: "/articles/online-vs-in-person-personal-training", label: "Online or in-person personal training?" },
      { href: "/specialisms/general-fitness", label: "Trainers for general fitness" },
      { href: "/tools/sessions-per-week", label: "How many sessions a week? Our quick tool" },
    ],
  },
  {
    slug: "personal-training-for-over-50s",
    title: "Personal training for over-50s: what to look for",
    summary: "Why strength and balance work matters more as you get older, what a good trainer for over-50s does, and the questions to ask.",
    updated: "2026-11-24",
    published: "2026-11-24",
    section: "body-mind",
    headline: "Strong at 50, 60 and beyond: what to look for in a trainer",
    shop: "beginner-gym-plan",
    photo: { alt: "An older man and a younger man high-five in a sports hall", credit: "Centre for Ageing Better", source: "https://unsplash.com/photos/two-men-giving-each-other-a-high-five-indoors-oFQHh4jBREc" },
    quick: [
      "From middle age, people slowly lose muscle and bone strength unless they work to keep it.",
      "A good trainer focuses on everyday strength: chairs, shopping, stairs.",
      "It's never too late to start.",
    ],
    callout: { at: 0, big: "2", text: "days a week of strength and balance work: what NHS guidance recommends for older adults" },
    sections: [
      {
        heading: "Why strength matters more with age",
        body: [
          "From middle age, people slowly lose muscle and bone strength unless they work to keep it. NHS guidance says older adults should do activities that build strength and improve balance and flexibility on at least two days a week, alongside regular moderate activity. It is never too late to start, and people often notice a difference within a few weeks.",
        ],
      },
      {
        heading: "What a good trainer does differently",
        body: [
          "A good trainer for older adults will start by asking about your health, medication, joints and any falls. They will build up gradually, include balance work, and focus on everyday strength: getting up from a chair, carrying shopping, climbing stairs and getting down to the floor and back up.",
          "Look for experience with conditions that become more common with age, such as arthritis, osteoporosis, high blood pressure or recovering from a joint replacement. Some trainers hold an extra qualification in exercise for older adults or exercise referral.",
        ],
      },
      {
        heading: "Where to train",
        body: [
          "A quiet private studio or home visits can feel more comfortable than a busy gym, especially at the start. Small group classes aimed at older adults are another good option, and some Pilates studios run seniors classes too.",
        ],
      },
      {
        heading: "Check with your GP if you need to",
        body: [
          "If you have a heart or lung condition, have had a fall, are recovering from surgery or have been told to be careful with exercise, speak to your GP first. They may be able to refer you to a local exercise referral scheme, and a trainer can work from their advice.",
        ],
      },
      {
        heading: "Questions to ask",
        body: [
          "Have you trained people my age before? How do you include balance work? What would you do differently because of my joints or condition? How will we know I am getting stronger?",
        ],
      },
    ],
    related: [
      { href: "/specialisms/older-adults", label: "Personal trainers for healthy ageing" },
      { href: "/specialisms/home-visits", label: "Trainers who come to your home" },
      { href: "/online/older-adults", label: "Online trainers for healthy ageing" },
    ],
  },
  {
    slug: "how-parkrun-changed-saturday-mornings",
    title: "Thirteen runners and a stopwatch: how parkrun changed Saturday mornings",
    summary: "It started with a handful of club runners in a London park. Why a free, timed 5k became part of so many people's week, and where a running coach fits in.",
    published: "2026-11-27",
    updated: "2026-11-27",
    section: "running",
    headline: "Thirteen runners and a stopwatch: how parkrun took over Saturday mornings",
    photo: { alt: "A parkrun finish sign by the water", credit: "C", source: "https://unsplash.com/photos/finish-line-sign-at-a-parkrun-event-ed45rw905E8" },
    quick: [
      "parkrun began with 13 runners in Bushy Park, London, on 2 October 2004.",
      "It's free, weekly and timed, and you're allowed to walk.",
      "Want to go faster or further? That's where a running coach comes in.",
    ],
    callout: { at: 1, big: "5k", text: "free and timed, every Saturday morning. Walkers welcome" },
    shop: "first-half-marathon-plan",
    sections: [
      {
        heading: "A time trial in Bushy Park",
        body: [
          "On 2 October 2004, thirteen runners lined up in Bushy Park, in south-west London, for a free, timed 5k. It was organised by Paul Sinton-Hewitt, a club runner who was injured at the time and wanted a way to keep seeing his running friends. It was called the Bushy Park Time Trial. Nobody there was trying to start a movement.",
          "Two decades on, parkrun is the event that people who would never call themselves runners talk about on a Friday night. It has spread to parks, beaches and country estates across the UK and well beyond, and the basic idea has barely changed.",
        ],
      },
      {
        heading: "What actually happens",
        body: [
          "parkrun is a 5k on a Saturday morning, every week, in the same place. It is free. You register once online and bring your barcode, and your time is emailed to you afterwards. There is no entry fee, no medal and no prize, and the people in high-vis jackets pointing the way are volunteers, many of them runners taking a week off.",
          "You don't have to run. Walking is welcome, and every event has a volunteer tail walker who finishes last, so nobody else has to. On Sunday mornings there is also junior parkrun, a 2k for children aged 4 to 14.",
        ],
      },
      {
        heading: "Why it works",
        body: [
          "Most fitness advice is about effort. parkrun quietly gets the other things right. It is at the same time every week, so it becomes a habit rather than a decision. It costs nothing, so there is no barrier on a skint month. And it is social without being a club: you can turn up alone, speak to nobody and still feel part of something.",
          "It also changes what counts as success. Your finish time is yours, and the only person you are compared with is last week's you. For people coming back to exercise after a long break, a baby or an illness, that matters more than any training plan.",
        ],
      },
      {
        heading: "When you want more than Saturday",
        body: [
          "Plenty of people are happy with one parkrun a week, and that is a perfectly good reason to get up on a Saturday. Others get curious: about getting under 30 minutes, running a 10k, or entering a half marathon.",
          "That is the point where a running coach earns their place. A good coach can look at how you run, spread your training so the miles go up without the niggles, and add the strength work that most runners skip. If something keeps hurting, they will also tell you when it is time to see a physio instead. Our running coaches are listed by town, and many coach online.",
        ],
      },
      {
        heading: "If you are thinking of trying it",
        body: [
          "Find your nearest event on the parkrun website, register, and print or save your barcode. Arrive ten minutes early for the first-timers' briefing, start near the back, and walk whenever you need to. If you have a heart condition, are pregnant or are recovering from an injury or illness, check with your GP first.",
        ],
      },
    ],
    related: [
      { href: "/christmas-parkruns", label: "Which parkruns are on Christmas Day and New Year's Day" },
      { href: "/specialisms/running", label: "Running coaches" },
      { href: "/online", label: "Online coaches" },
      { href: "/articles/starting-with-a-personal-trainer-in-january", label: "Starting with a trainer in January" },
      { href: "/new-years-day-parkruns", label: "New Year's Day parkruns near you" }, { href: "/tools/running-pace-calculator", label: "Running pace calculator" },
    ],
  },
  {
    slug: "training-through-a-british-winter",
    title: "Dark mornings, cold hands: keeping going through a British winter",
    summary: "Why routines slip between November and February, and the small, unglamorous changes that keep people training until the evenings get light again.",
    published: "2026-11-27",
    updated: "2026-11-27",
    section: "training",
    headline: "Dark mornings, cold hands: how to keep training until spring",
    photo: { alt: "Snow falling on a city park at night", credit: "Evan Wise", source: "https://unsplash.com/photos/a-woman-is-walking-through-the-snow-at-night-SBVWM7Ysmes" },
    quick: [
      "The winter slump is normal: you're reacting to cold, dark and tired.",
      "Make training easy to start, and lower the bar for what counts.",
      "Be seen, stick to lit routes and move indoors when it's icy.",
    ],
    callout: { at: 4, big: "10µg", text: "of vitamin D a day in autumn and winter: what the NHS advises everyone to consider" },
    shop: "dumbbell-only-plan",
    ads: { placement: "winter", at: 3 },
    sections: [
      {
        heading: "The slump is normal",
        body: [
          "Once the clocks go back at the end of October, the day shrinks at both ends. The run you did after work in September now happens in the dark, the morning session means scraping the car, and the sofa makes a very good argument. If your routine has wobbled, you are not lacking willpower. You are reacting sensibly to cold, dark and tired.",
          "The trick most trainers use with their clients is not to fight winter head on. It is to make training easier to start, and to lower the bar for what counts.",
        ],
      },
      {
        heading: "Make it easier to start",
        body: [
          "Lay your kit out the night before. Book sessions as fixed appointments rather than hoping you will feel like it. Move a session to lunchtime, when there is still daylight. Short, regular sessions beat long ones you keep cancelling.",
          "It helps to have somewhere to go that isn't outside. A trainer who comes to your home, or an online coach who sets you sessions you can do in the living room, takes the weather out of the decision.",
        ],
      },
      {
        heading: "Lower the bar for what counts",
        body: [
          "The UK Chief Medical Officers' guidelines suggest adults aim for around 150 minutes of moderate activity a week, such as brisk walking, plus muscle-strengthening activity on at least two days. That can be broken into small pieces. A 20-minute walk at lunch and two short strength sessions at home is a respectable winter week.",
          "Think of winter as a season for keeping what you have built, not for personal bests. Spring is much more pleasant if you arrive at it still in the habit.",
        ],
      },
      {
        heading: "If you train outside",
        body: [
          "Be seen: wear something bright or reflective and carry a light if you run or cycle in the dark. Stick to lit, familiar routes, and switch to an indoor session when paths are icy. Dress in layers you can take off, and spend a few extra minutes warming up, because cold muscles take longer to get going.",
          "Cold air can set off symptoms for some people with asthma, so if that is you, follow the advice from your GP or asthma nurse and carry your reliever inhaler.",
        ],
      },
      {
        heading: "Look after the basics",
        body: [
          "Winter training is easier when the rest of life is in decent shape. Sleep, a proper meal before an evening session and a warm drink afterwards all make it more likely you will go again. The NHS also advises that everyone consider taking a daily vitamin D supplement of 10 micrograms in autumn and winter, when there isn't enough sunlight for the body to make its own.",
        ],
      },
    ],
    related: [
      { href: "/specialisms/home-visits", label: "Trainers who come to your home" },
      { href: "/online", label: "Online coaches" },
      { href: "/specialisms/bootcamp", label: "Outdoor bootcamps" },
      { href: "/online/hiit", label: "Online HIIT you can do at home" },
    ],
  },
];

/** Drafts and scheduled pieces show on preview links (and locally) so ed can read them, never on the live site. */
const SHOW_DRAFTS = process.env.VERCEL_ENV !== "production";

/** Today's date in the UK as YYYY-MM-DD. Worked out on every call, so a scheduled piece appears on its day. */
const ukToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());

/** Ready to publish, but dated in the future: hidden on the live site until its `published` day. */
export const isScheduled = (a: Article) => a.status !== "draft" && a.published > ukToday();

const isLive = (a: Article) => a.status !== "draft" && !isScheduled(a);

/** Every article that can be shown right now, newest first (on previews, drafts and scheduled pieces too). */
export const articles = (): Article[] =>
  ALL_ARTICLES.filter((a) => SHOW_DRAFTS || isLive(a)).sort(
    (a, b) => b.published.localeCompare(a.published) || ALL_ARTICLES.indexOf(a) - ALL_ARTICLES.indexOf(b),
  );

/** Live articles that search engines should know about (no drafts or scheduled pieces, even on previews). */
export const publishedArticles = () => articles().filter(isLive);

/** Every page to build ahead of time: live and scheduled pieces (scheduled ones answer 404 until their day). */
export const buildableArticles = () => ALL_ARTICLES.filter((a) => SHOW_DRAFTS || a.status !== "draft");

/** Pieces written for trainers themselves (growing a PT business), kept out of the client-facing slots. */
export const isForTrainers = (a: Article) => a.section === "for-trainers";

/** Articles for people looking for a trainer: everything except the "For trainers" section. */
export const readerArticles = (): Article[] => articles().filter((a) => !isForTrainers(a));

export const articleBy = (slug: string) => articles().find((g) => g.slug === slug);

export const articlesIn = (section: SectionSlug) => articles().filter((a) => a.section === section);

export const dateLabel = (iso: string, short = false) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: short ? "short" : "long", year: "numeric", timeZone: "UTC" });

/** Specialisms (and "online" / "home-visits") each guide is most useful for. Drives "keep reading" panels. */
const ARTICLE_TOPICS: Record<string, string[]> = {
  "hyrox-for-beginners": ["functional", "crossfit", "endurance", "strength", "running", "hiit"],
  "menopause-and-exercise": ["female-personal-trainers", "older-adults", "strength"],
  "quitters-day-how-not-to-give-up": ["confidence", "general-fitness", "running", "bootcamp"],
  "building-muscle-on-weight-loss-jabs": ["weight-loss", "strength", "muscle-gain"],
  "how-much-does-a-personal-trainer-cost": ["confidence", "general-fitness", "bootcamp", "online", "home-visits"],
  "how-to-become-a-personal-trainer": [],
  "how-to-get-personal-training-clients": [],
  "personal-training-in-parks-licence-uk": [],
  "how-much-do-personal-trainers-earn-uk": [],
  "personal-trainer-business-names": [],
  "how-to-get-found-on-google-as-a-personal-trainer": [],
  "self-employed-personal-trainer-tax-uk": [],
  "your-first-pilates-class": ["pilates", "reformer-pilates", "confidence"],
  "new-year-fitness-resolutions-that-last": ["confidence", "general-fitness", "weight-loss", "running"],
  "physio-or-personal-trainer-training-around-an-injury": ["rehab", "older-adults", "sports-performance"],
  "how-much-protein-do-you-need": ["muscle-gain", "strength", "bodybuilding", "weight-loss"],
  "personal-training-for-beginners": ["confidence", "general-fitness", "strength"],
  "mobile-personal-trainer-home-visits": ["home-visits", "older-adults", "pre-post-natal", "rehab"],
  "staying-active-over-christmas": ["general-fitness", "running", "confidence"],
  "pilates-vs-yoga": ["pilates", "yoga", "reformer-pilates", "flexibility", "mobility"],
  "christmas-gifts-for-people-who-train": ["running", "pilates", "general-fitness", "confidence"],
  "how-to-find-a-personal-trainer": ["confidence", "general-fitness", "online", "home-visits"],
  "is-a-personal-trainer-worth-it": ["confidence", "general-fitness", "bootcamp", "online"],
  "couch-to-5k-what-your-first-5k-is-really-like": ["running", "endurance", "confidence"],
  "how-to-start-lifting-weights": ["strength", "muscle-gain", "powerlifting", "kettlebells"],
  "personal-training-for-weight-loss": ["weight-loss", "home-visits", "confidence"],
  "how-parkrun-changed-saturday-mornings": ["running", "endurance", "general-fitness"],
  "training-through-a-british-winter": ["home-visits", "online", "general-fitness"],
  "pilates-for-beginners": ["pilates", "confidence", "mobility", "flexibility"],
  "personal-trainer-pt-private-trainer-names": ["general-fitness", "home-visits", "bootcamp", "online"],
  "starting-with-a-personal-trainer-in-january": ["confidence", "general-fitness", "weight-loss"],
  "bootcamps-and-small-group-training": ["bootcamp", "hiit", "functional", "crossfit"],
  "how-to-check-a-personal-trainer-is-qualified": [],
  "pre-and-postnatal-personal-training": ["pre-post-natal"],
  "online-vs-in-person-personal-training": ["online"],
  "questions-to-ask-a-personal-trainer": ["confidence"],
  "how-to-choose-a-postnatal-personal-trainer": ["pre-post-natal"],
  "reformer-vs-mat-pilates": ["pilates", "yoga", "mobility", "flexibility"],
  "what-happens-in-a-personal-training-session": ["confidence", "strength", "general-fitness"],
  "how-often-should-you-see-a-personal-trainer": ["general-fitness", "muscle-gain", "weight-loss", "strength"],
  "personal-training-for-over-50s": ["older-adults", "rehab", "home-visits"],
};

export const articleTopics = (slug: string) => ARTICLE_TOPICS[slug] ?? [];

/** The articles that best fit a set of specialisms, best match first; general articles fill any gaps. */
export function articlesForTopics(topics: string[], n = 2, exclude?: string): Article[] {
  const fallback = ["questions-to-ask-a-personal-trainer", "how-to-check-a-personal-trainer-is-qualified", "what-happens-in-a-personal-training-session"];
  return readerArticles().filter((g) => g.slug !== exclude)
    .map((g, i) => ({ g, i, score: articleTopics(g.slug).filter((t) => topics.includes(t)).length * 10 - (fallback.includes(g.slug) ? 0 : 1) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, n)
    .map((x) => x.g);
}

/** The guide after this one, going round in a loop, so every guide ends with somewhere to go next. */
export function nextArticle(slug: string): Article {
  const me = ALL_ARTICLES.find((g) => g.slug === slug);
  // Stay with the same audience: trainers' pieces lead on to trainers' pieces, everything else to client pieces.
  const pool = articles().filter((g) => (isLive(g) || g.slug === slug) && (!me || isForTrainers(g) === isForTrainers(me)));
  const i = pool.findIndex((g) => g.slug === slug);
  return pool[(i + 1) % pool.length];
}

/** Rough reading time for a guide, in minutes. */
export function readingMinutes(g: Article): number {
  const words = [g.summary, ...g.sections.flatMap((s) => [s.heading, ...s.body])].join(" ").split(/\s+/).length;
  return Math.max(2, Math.round(words / 220));
}
