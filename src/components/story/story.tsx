"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronsDown } from "lucide-react";
import { chapters, clamp01, smooth, story, walkAmount } from "@/lib/story";

const Scene = dynamic(() => import("./scene"), { ssr: false });

const HERO_END = 0.11;
const FADE = 0.025;

// A tall section with a pinned viewport: scrolling scrubs the 3D scene and
// cross-fades the chapter copy. All copy is real DOM, so it reads without WebGL.
export function Story() {
  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const distRef = useRef<HTMLSpanElement>(null);
  const minsRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const els = Array.from(section.querySelectorAll<HTMLElement>("[data-from]"));
    let raf = 0;
    let last = -1;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const rect = section.getBoundingClientRect();
      const p = clamp01(-rect.top / (rect.height - window.innerHeight));
      if (p === last) return;
      last = p;
      story.progress = p;

      for (const el of els) {
        const from = Number(el.dataset.from);
        const to = Number(el.dataset.to);
        const fadeIn = smooth(from, from + FADE, p);
        const fadeOut = smooth(to - FADE, to, p);
        const o = fadeIn * (1 - fadeOut);
        el.style.opacity = String(o);
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
        el.style.pointerEvents = o > 0.6 ? "auto" : "none";
        if (!el.dataset.still)
          el.style.transform = `translate3d(0, ${(1 - fadeIn) * 28 - fadeOut * 28}px, 0)`;
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      const w = walkAmount(p);
      if (distRef.current) distRef.current.textContent = (w * 1.8).toFixed(1);
      if (minsRef.current) minsRef.current.textContent = String(Math.round(w * 24));
    };
    tick();

    // stop rendering the scene once the story has scrolled away
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    io.observe(section);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} id="top" className="story relative h-[760vh]">
      <div className="story-pin sticky top-0 h-svh overflow-hidden bg-[linear-gradient(#fdf8f2,#fbeadb)]">
        <div className="absolute inset-0" aria-hidden>
          <Scene active={active} />
        </div>

        {/* soft ivory wash behind the hero copy */}
        <div
          data-from={-1}
          data-to={HERO_END}
          data-still
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,var(--cream)_40%,transparent_70%)] lg:bg-[linear-gradient(to_right,var(--cream)_40%,transparent_68%)]"
        />

        <div className="pointer-events-none absolute inset-0">
          <div className="relative mx-auto h-full max-w-6xl px-5 sm:px-8">
            {/* hero */}
            <div
              data-from={-1}
              data-to={HERO_END}
              className="story-chapter absolute inset-x-5 top-24 sm:inset-x-8 lg:top-1/2 lg:-mt-56 lg:max-w-xl"
            >
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card/70 px-3.5 py-1.5 text-xs font-medium tracking-wide text-muted">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-accent" />
                </span>
                Pet walking · Launching soon
              </p>
              <h1 className="mt-6 font-display text-[3.4rem] leading-[0.95] tracking-[-0.03em] text-ink sm:text-7xl lg:text-[5.5rem]">
                Keeping tails <span className="text-highlight italic">happy.</span>
              </h1>
              <p className="mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg">
                Because your busy schedule shouldn&apos;t come at the cost of
                your pet&apos;s happiness. This is Bruno. Scroll to follow his
                walk.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a
                  href="#early-access"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 font-medium text-cream transition hover:bg-accent hover:text-on-accent"
                >
                  Get early access
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </a>
                <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                  <ChevronsDown className="size-4 animate-bounce text-accent" />
                  Scroll the story
                </span>
              </div>
            </div>

            {chapters.map((c, i) => {
              const isWalk = i === 4;
              const isLast = i === chapters.length - 1;
              return (
                <div
                  key={c.eyebrow}
                  data-from={c.from}
                  data-to={c.to}
                  style={{ opacity: 0, visibility: "hidden" }}
                  className="story-chapter absolute inset-x-4 top-20 sm:inset-x-8 sm:max-w-md lg:top-1/2 lg:-translate-y-1/2"
                >
                  <div className="rounded-3xl border border-line/70 bg-card/85 p-5 shadow-[0_24px_60px_-28px_var(--shadow)] backdrop-blur-xl sm:p-8">
                    <p className="text-[11px] font-semibold tracking-[0.18em] text-highlight uppercase">
                      {c.eyebrow}
                    </p>
                    <h2 className="mt-3 font-display text-[1.75rem] leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl">
                      {c.title}
                    </h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
                      {c.body}
                    </p>

                    {c.chip && (
                      <p className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-brand-soft py-1.5 pr-4 pl-1.5 text-sm font-medium text-ink">
                        <span className="grid size-6 place-items-center rounded-full bg-accent text-on-accent">
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                        {c.chip}
                      </p>
                    )}

                    {isWalk && (
                      <div className="mt-5 flex items-center gap-5 rounded-2xl bg-brand-soft px-4 py-3 text-sm text-muted">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-2.5 py-1 text-xs font-medium text-on-brand">
                          <span className="size-1.5 animate-pulse rounded-full bg-on-brand" />
                          Live
                        </span>
                        <span>
                          <span ref={minsRef} className="font-medium text-ink tabular-nums">
                            0
                          </span>{" "}
                          min
                        </span>
                        <span>
                          <span ref={distRef} className="font-medium text-ink tabular-nums">
                            0.0
                          </span>{" "}
                          km
                        </span>
                      </div>
                    )}

                    {isLast && (
                      <a
                        href="#early-access"
                        className="group mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 font-medium text-cream transition hover:bg-accent hover:text-on-accent"
                      >
                        Get early access
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* story progress */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-ink/10" aria-hidden>
          <div ref={barRef} className="h-full origin-left scale-x-0 bg-accent" />
        </div>
      </div>
    </section>
  );
}
