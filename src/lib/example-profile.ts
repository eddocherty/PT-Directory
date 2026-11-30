// The example paid profile at /example, for ed to text to trainers he calls: "this is what your page could look like".
// Ollie Marsh is NOT a real trainer. Nothing here is in the database, so it never shows in search, town pages,
// counts or the sitemap, and the page is noindexed. The enquiry form on it sends nothing.
// Photos: one free-licence Unsplash shoot by Vitaly Gariev (credited on the page). The models are not LocalPT trainers.
import type { PaidProfile } from "./paid";
import type { Trainer } from "./trainers";

export const EXAMPLE_PATH = "/example";
export const EXAMPLE_TOWN = "bristol";

export const EXAMPLE_PHOTO_CREDIT = {
  name: "Vitaly Gariev",
  profile: "https://unsplash.com/@silverkblack",
};

// Behind the "Your video plays here" placeholder.
export const EXAMPLE_VIDEO_POSTER = "/example/tablet-plan.jpg";
export const EXAMPLE_VIDEO_POSTER_SOURCE = "https://unsplash.com/photos/couple-looking-at-tablet-in-a-gym-pqtmyYDnzkg";

// First photo is the hero portrait; the rest make the gallery.
export const EXAMPLE_PHOTOS: { src: string; source: string }[] = [
  { src: "/example/portrait.jpg", source: "https://unsplash.com/photos/man-teaching-woman-weightlifting-in-gym-KcEoH5nbdOU" },
  { src: "/example/deadlift.jpg", source: "https://unsplash.com/photos/woman-lifting-weights-with-trainer-watching-rD0poLlu57M" },
  { src: "/example/battle-ropes.jpg", source: "https://unsplash.com/photos/man-and-woman-exercising-with-battle-ropes-Y3LhJWNjv0M" },
  { src: "/example/box-jump.jpg", source: "https://unsplash.com/photos/woman-jumping-onto-box-with-trainer-watching-PvZFyN9eHNg" },
  { src: "/example/floor-coaching.jpg", source: "https://unsplash.com/photos/trainer-watches-woman-exercise-on-gym-floor-sDzSyrJyLv4" },
  { src: "/example/tyre.jpg", source: "https://unsplash.com/photos/man-and-woman-exercising-with-large-tire-DrJzpwC_Tg0" },
];

export const EXAMPLE_TRAINER: Trainer = {
  id: "example",
  slug: "example",
  name: "Ollie Marsh",
  business_name: "Ollie Marsh Coaching",
  headline: "Strength coaching for busy people who want to feel fit, strong and confident again.",
  city: "Bristol",
  region: "Bristol",
  postcode_district: null,
  in_person: true,
  online: true,
  home_visits: true,
  price_from: null,
  price_to: null,
  gender: null,
  image_url: null,
  is_sample: true,
  claimed: true,
  styles: ["strength", "functional", "kettlebells", "mobility"],
  goals: ["general-fitness", "muscle-gain", "confidence", "sports-performance"],
  sports: ["running", "rugby", "hyrox"],
  free_consultation: false,
  rating_avg: null,
  review_count: 0,
  distance_miles: null,
  bio: null,
  qualifications: [
    "Level 3 Diploma in Personal Training",
    "Level 2 Certificate in Gym Instruction",
    "Kettlebell instructor qualification",
    "Emergency First Aid at Work",
  ],
  years_experience: 9,
  website: null,
  email: null,
  phone: null,
  instagram: null,
  source: "example",
  source_url: null,
  source_licence: null,
  last_verified_at: null,
  photos: [],
  reviews: [],
  is_paid: true,
  status: "example",
};

export const EXAMPLE_PAID: PaidProfile = {
  trainer_id: "example",
  about:
    "I help people who have fallen out of love with the gym get strong, move well and actually enjoy training again.\n\n" +
    "I started coaching in 2017 after years of playing rugby and picking up more injuries than I’d like to admit. Learning how to train properly, rather than just harder, changed everything for me, and that’s what I bring to every session.\n\n" +
    "Most of my clients are busy people: parents, shift workers, people with desk jobs and stiff backs. Some want to lose a bit of weight, some want their first proper pull-up, some just want to keep up with their kids. Whatever it is, we start where you are, not where you think you should be.\n\n" +
    "Sessions are friendly, focused and never about shouting. You’ll always know why we’re doing what we’re doing.",
  gallery: EXAMPLE_PHOTOS.map((p) => p.src),
  videos: [],
  prices: [
    { label: "1-to-1 session, 60 minutes", price: "£45", note: "Block of 10 for £400" },
    { label: "Train with a friend, 60 minutes", price: "£30", note: "Per person" },
    { label: "Online coaching, monthly", price: "£80", note: "Your own programme in an app, weekly check-ins and video form checks" },
  ],
  prices_updated_at: "2026-11-30",
  workouts: [
    {
      title: "20-minute kettlebell starter",
      body: "Warm-up:\n2 mins easy marching and arm circles\n10 bodyweight squats\nThen 3 rounds:\n10 kettlebell deadlifts\n8 goblet squats\n8 each side single-arm rows\n20 secs plank\nRest 60 seconds between rounds.\nFinish:\n2 mins stretch hips and hamstrings",
      link: "",
    },
  ],
  sections: [
    {
      heading: "Your first session",
      body: "We start with a chat about your goals, your week and any old injuries. Then a gentle movement check, so I can see how you squat, hinge and push, and we finish with a short workout so you know what training with me feels like.\n\nYou leave with a simple plan for the next four weeks.",
    },
  ],
  reviews: [
    {
      author: "Example client, Bishopston",
      body: "I hadn’t set foot in a gym for ten years. Ollie made it feel normal from day one, and six months on I’m deadlifting my own bodyweight.",
      rating: 5,
      source: "Example review",
      date: "2026-10-12",
    },
    {
      author: "Example client, Clifton",
      body: "My back pain from sitting at a desk all day has more or less gone. Sessions are hard but always fun.",
      rating: 5,
      source: "Example review",
      date: "2026-09-03",
    },
    {
      author: "Example client, online",
      body: "The online plan fits round my shifts. Weekly check-ins keep me honest.",
      rating: 5,
      source: "Example review",
      date: "2026-08-21",
    },
    {
      author: "Example client, Redland",
      body: "Trained with a friend for my first HYROX. Ollie got us both over the line smiling.",
      rating: 5,
      source: "Example review",
      date: "2026-06-30",
    },
  ],
  taking_clients: "yes",
  taking_clients_updated_at: "2026-11-30",
  enquiry_email: null,
  whatsapp: null,
  updated_at: "2026-11-30",
};
