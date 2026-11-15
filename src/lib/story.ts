// Shared scroll state for the story: the DOM driver writes it, the 3D scene reads it.
export const story = { progress: 0 };

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// 0 → 1 → 0 across [a, b], with soft shoulders
export const bump = (a: number, b: number, x: number) => {
  const e = (b - a) * 0.25;
  return smooth(a, a + e, x) * (1 - smooth(b - e, b, x));
};

// Scroll positions (0–1) where the walk itself starts and ends
export const WALK_START = 0.62;
export const WALK_END = 0.88;
export const walkAmount = (p: number) =>
  smooth(WALK_START, WALK_END, p);

export type Chapter = {
  from: number;
  to: number;
  eyebrow: string;
  title: string;
  body: string;
  chip?: string;
};

// Chapters after the hero. Steps 1–5 are Petzi's "How it works".
export const chapters: Chapter[] = [
  {
    from: 0.13,
    to: 0.25,
    eyebrow: "Meanwhile, at home",
    title: "Your day is full. Bruno's is waiting.",
    body: "Long workdays, commutes and commitments leave little time for walks. But pets need exercise, attention and company every single day.",
  },
  {
    from: 0.27,
    to: 0.37,
    eyebrow: "Step 1 · Request a walk",
    title: "One request, and help is on the way.",
    body: "Whenever your schedule gets in the way, request a walk for your pet through Petzi.",
    chip: "Walk requested · Today, 5:00 pm",
  },
  {
    from: 0.39,
    to: 0.49,
    eyebrow: "Step 2 · Walker assigned",
    title: "A dedicated Petzi walker heads over.",
    body: "A designated walker is assigned to your request, chosen and verified with care.",
    chip: "Your walker is on the way",
  },
  {
    from: 0.51,
    to: 0.61,
    eyebrow: "Step 3 · Pet pickup",
    title: "Picked up, only with your permission.",
    body: "Your walker comes to your door and collects your pet once you have authorised it.",
    chip: "Pickup authorised by you",
  },
  {
    from: 0.64,
    to: 0.85,
    eyebrow: "Step 4 · The walk begins",
    title: "Fresh air, exercise and a little exploring.",
    body: "A proper walk at your pet's pace, on the schedule and instructions you agreed.",
  },
  {
    from: 0.88,
    to: 2,
    eyebrow: "Step 5 · Safe return",
    title: "Home again. Happy, and a little tired.",
    body: "After the walk, your pet is brought safely back to you. That's Petzi.",
  },
];
