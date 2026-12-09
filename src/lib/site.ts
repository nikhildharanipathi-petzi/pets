export const site = {
  name: "Petzi",
  tagline: "Keeping Tails Happy.",
  description:
    "Petzi is a pet care platform for busy pet parents. Request a walk and a verified Petzi walker picks up your pet, takes them out and brings them safely home.",
  // `||` not `??`: CI and Render pass unset variables as empty strings
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://petzi.info",
  email: "hello@petzi.info",
  // Google Apps Script web app (backend/early-access.gs) that writes sign-ups to the
  // "Website Responses" sheet. Public by design: it ships in the browser bundle anyway.
  formEndpoint:
    process.env.NEXT_PUBLIC_FORM_ENDPOINT ||
    "https://script.google.com/macros/s/AKfycbyJPVjYnC8w4nD1bY6vyFyYyBTwvBbZ7sfXroyh15fxaZLAdBjzHCHo_xfxv_qP_Pa_vw/exec",
};

const themes = ["ivory", "cocoa", "terracotta"] as const;
export type Theme = (typeof themes)[number];
export const theme: Theme = themes.includes(process.env.NEXT_PUBLIC_THEME as Theme)
  ? (process.env.NEXT_PUBLIC_THEME as Theme)
  : "ivory";

export const nav = [
  { label: "The story", href: "#top" },
  { label: "Safety", href: "#safety" },
  { label: "Services", href: "#services" },
  { label: "About", href: "#about" },
];

export const problems = [
  {
    title: "Lack of time",
    body: "Busy schedules make it difficult to take pets for regular walks.",
  },
  {
    title: "Limited activity",
    body: "Pets may not get the exercise and outdoor time they need.",
  },
  {
    title: "Work-life balance",
    body: "Professional commitments clash with your pet's daily routine.",
  },
  {
    title: "Unreliable help",
    body: "Finding dependable people for everyday pet care is hard.",
  },
  {
    title: "Guilt and worry",
    body: "Leaving your pet alone for long stretches never feels right.",
  },
];

export const safety = [
  "Careful walker selection and verification",
  "Clear communication with pet parents",
  "Parent authorisation before every pickup",
  "Responsible, patient pet handling",
  "Agreed walking schedules and instructions",
  "Safe pickup and drop-off procedures",
];

export const futureServices = [
  "Pet sitting & supervision",
  "Grooming",
  "Pet transportation",
  "Boarding",
  "Pet care assistance",
  "Everyday pet care",
];

export const audience = [
  "Working professionals",
  "Parents with demanding schedules",
  "Frequent travellers",
  "Families needing extra hands",
  "First-time pet parents",
  "Anyone who wants a happier pet",
];

export const values = [
  {
    title: "Pet first",
    body: "Every decision begins with the safety, comfort and well-being of pets.",
  },
  {
    title: "Trust & reliability",
    body: "Dependable relationships between pet parents and service providers.",
  },
  {
    title: "Convenience",
    body: "Everyday pet care that fits around your life, not the other way round.",
  },
  {
    title: "Responsibility",
    body: "Pet care takes patience, attention and responsible handling.",
  },
  {
    title: "Innovation",
    body: "Technology that makes pet care more accessible and efficient.",
  },
  {
    title: "Community",
    body: "A positive space where pet parents and care providers connect.",
  },
];
