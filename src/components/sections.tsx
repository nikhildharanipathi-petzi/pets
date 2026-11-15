import {
  Clock,
  Activity,
  Scale,
  UserX,
  HeartCrack,
  Check,
  PawPrint,
  Sparkles,
} from "lucide-react";
import {
  audience,
  futureServices,
  problems,
  safety,
  values,
} from "@/lib/site";
import { Reveal } from "./reveal";

const problemIcons = [Clock, Activity, Scale, UserX, HeartCrack];

function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p
      className={`text-xs font-semibold tracking-[0.18em] uppercase ${
        light ? "text-block-accent" : "text-highlight"
      }`}
    >
      {children}
    </p>
  );
}

function Heading({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={`mt-4 font-display text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-5xl ${className}`}
    >
      {children}
    </h2>
  );
}

export function Problem() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Reveal>
            <Eyebrow>The problem</Eyebrow>
            <Heading>
              Modern life moves fast.{" "}
              <span className="text-muted italic">Pets shouldn&apos;t miss out.</span>
            </Heading>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
              Long workdays, commutes and commitments make it hard to give pets
              the walks, activity and attention they depend on you for.
            </p>
          </Reveal>

          <ul className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
            {problems.map((p, i) => {
              const Icon = problemIcons[i];
              return (
                <li
                  key={p.title}
                  className={`bg-cream p-7 ${i === problems.length - 1 ? "sm:col-span-2" : ""}`}
                >
                  <Reveal delay={i * 0.05}>
                    <Icon className="size-5 text-accent" strokeWidth={2} />
                    <h3 className="mt-5 font-medium text-ink">{p.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.body}</p>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Safety() {
  return (
    <section id="safety" className="py-6 sm:py-10">
      <div className="mx-auto max-w-6xl px-3 sm:px-8">
        <div className="grain relative overflow-hidden rounded-[2.5rem] bg-block px-6 py-20 text-on-block sm:px-14 sm:py-24">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-40 -bottom-40 size-[520px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--block-accent)_28%,transparent),transparent)]"
          />
          <div className="relative grid gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <Eyebrow light>Our commitment to safety</Eyebrow>
              <Heading className="text-on-block">
                Pets are family.{" "}
                <span className="italic opacity-70">We treat them that way.</span>
              </Heading>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-on-block/75">
                Their safety is a responsibility we take seriously. Every walk
                follows processes built to give you complete confidence.
              </p>
            </Reveal>

            <ul className="grid content-center gap-3">
              {safety.map((item, i) => (
                <li key={item}>
                  <Reveal
                    delay={i * 0.05}
                    className="flex items-center gap-4 rounded-2xl border border-on-block/15 bg-on-block/[0.06] px-5 py-4"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-block-accent text-block">
                      <Check className="size-4" strokeWidth={2.75} />
                    </span>
                    <span className="text-on-block/95">{item}</span>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  return (
    <section id="services" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <Eyebrow>Services</Eyebrow>
          <Heading>Starting with a walk. Growing into everything your pet needs.</Heading>
        </Reveal>

        <div className="mt-14 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-accent-soft p-8 sm:p-10">
            <PawPrint
              aria-hidden
              className="absolute -right-8 -bottom-8 size-56 rotate-[-18deg] text-accent/25"
              strokeWidth={1.25}
            />
            <div className="relative">
              <span className="inline-flex rounded-full bg-ink px-3 py-1 text-xs font-medium text-cream">
                Available first
              </span>
              <h3 className="mt-6 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                Pet walking
              </h3>
              <p className="mt-4 max-w-md leading-relaxed text-ink/70">
                Keep your pet&apos;s daily walking routine on track. Dedicated
                walkers collect your pet, take them out for exercise and
                exploration, and return them safely.
              </p>
            </div>
            <a
              href="#early-access"
              className="relative mt-10 inline-flex w-fit items-center gap-2 font-medium text-ink underline decoration-accent decoration-2 underline-offset-4"
            >
              Be first in line →
            </a>
          </Reveal>

          <Reveal delay={0.1} className="rounded-3xl border border-line p-8 sm:p-10">
            <div className="flex items-center gap-2 text-sm font-medium text-muted">
              <Sparkles className="size-4 text-accent" />
              Coming next
            </div>
            <ul className="mt-6 divide-y divide-line">
              {futureServices.map((s) => (
                <li key={s} className="flex items-center justify-between py-3.5">
                  <span className="text-ink">{s}</span>
                  <span className="text-xs text-muted">Soon</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Audience() {
  return (
    <section className="border-y border-line py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xs">
            <Eyebrow>Made for</Eyebrow>
            <p className="mt-3 font-display text-2xl leading-snug font-medium text-ink">
              Pet parents who love hard and live busy.
            </p>
          </div>
          <ul className="flex max-w-2xl flex-wrap gap-2.5">
            {audience.map((a) => (
              <li
                key={a}
                className="rounded-full border border-line bg-cream px-4 py-2 text-sm text-ink transition hover:border-brand hover:bg-brand-soft"
              >
                {a}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <Eyebrow>About Petzi</Eyebrow>
          <p className="mt-6 font-display text-3xl leading-[1.25] font-normal tracking-tight text-ink sm:text-[2.6rem]">
            Being a responsible pet parent shouldn&apos;t mean choosing between
            your work and{" "}
            <span className="italic text-highlight">your pet&apos;s happiness.</span>
          </p>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted">
            Pets need more than food and shelter — they need exercise,
            attention and interaction. Petzi connects pet parents with
            dedicated care providers, so pets never miss out on the care they
            deserve.
          </p>
        </Reveal>

        <div className="mt-20 grid gap-4 md:grid-cols-2">
          <Reveal className="rounded-3xl bg-sand/70 p-8 sm:p-10">
            <Eyebrow>Vision</Eyebrow>
            <p className="mt-4 text-xl leading-relaxed text-ink">
              A trusted pet care platform that transforms how modern pet
              parents access everyday care — a world where every pet receives
              the attention, activity and care it deserves.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="rounded-3xl bg-sand/70 p-8 sm:p-10">
            <Eyebrow>Mission</Eyebrow>
            <p className="mt-4 text-xl leading-relaxed text-ink">
              Make quality pet care accessible and convenient by connecting pet
              parents with dependable providers — helping pets live healthier,
              happier, more active lives.
            </p>
          </Reveal>
        </div>

        <div className="mt-24">
          <Reveal>
            <Eyebrow>What we stand for</Eyebrow>
          </Reveal>
          <dl className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.05} className="border-t border-ink pt-5">
                <dt className="flex items-baseline gap-3 font-medium text-ink">
                  <span className="font-display text-sm text-muted tabular-nums">
                    0{i + 1}
                  </span>
                  {v.title}
                </dt>
                <dd className="mt-2 leading-relaxed text-muted">{v.body}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
