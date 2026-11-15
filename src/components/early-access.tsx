"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { site } from "@/lib/site";
import { Reveal } from "./reveal";

type Status = "idle" | "sending" | "done" | "error";

export function EarlyAccess() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    // No form backend configured yet — fall back to the user's mail client
    if (!site.formEndpoint) {
      const body = `Hi Petzi, please add me to early access.\n\nEmail: ${data.email}\nCity: ${data.city || "-"}`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
        "Petzi early access",
      )}&body=${encodeURIComponent(body)}`;
      return;
    }

    if (data.company) return setStatus("done"); // honeypot: bots fill hidden fields

    setStatus("sending");
    try {
      // text/plain keeps this a "simple" request, so the Apps Script backend needs no CORS preflight
      const res = await fetch(site.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          email: String(data.email).trim(),
          city: String(data.city ?? "").trim(),
          page: window.location.href,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? String(res.status));
      setStatus("done");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="early-access" className="px-3 pb-6 sm:px-8 sm:pb-10">
      <div className="grain relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-block px-6 py-20 text-center text-on-block sm:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-48 left-1/2 h-[480px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--block-accent)_30%,transparent),transparent)]"
        />
        <Reveal className="relative mx-auto max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-block-accent uppercase">
            The future of Petzi
          </p>
          <h2 className="mt-5 font-display text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-6xl">
            Technology shouldn&apos;t replace the bond.{" "}
            <span className="italic text-block-accent">It should nurture it.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-on-block/75">
            We&apos;re launching with pet walking. Join early access to be
            first to book when Petzi arrives in your city.
          </p>

          {status === "done" ? (
            <p className="mx-auto mt-10 inline-flex items-center gap-2 rounded-full bg-on-block/10 px-6 py-4 text-on-block">
              <Check className="size-5 text-block-accent" />
              You&apos;re on the list. We&apos;ll be in touch soon.
            </p>
          ) : (
            <form
              onSubmit={onSubmit}
              className="mx-auto mt-10 flex max-w-xl flex-col gap-2 rounded-[1.75rem] bg-on-block/[0.08] p-2 ring-1 ring-on-block/15 sm:flex-row sm:rounded-full"
            >
              <input
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                className="hidden"
              />
              <label className="sr-only" htmlFor="ea-email">
                Email
              </label>
              <input
                id="ea-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@email.com"
                className="min-w-0 flex-1 rounded-full bg-transparent px-5 py-3.5 text-on-block placeholder:text-on-block/50 focus:outline-none"
              />
              <label className="sr-only" htmlFor="ea-city">
                City
              </label>
              <input
                id="ea-city"
                name="city"
                type="text"
                autoComplete="address-level2"
                placeholder="City"
                className="min-w-0 rounded-full bg-transparent px-5 py-3.5 text-on-block placeholder:text-on-block/50 focus:outline-none sm:w-32 sm:border-l sm:border-on-block/15"
              />
              <button
                type="submit"
                disabled={status === "sending"}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-on-block px-6 py-3.5 font-medium text-block transition hover:bg-block-accent disabled:opacity-60"
              >
                {status === "sending" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <>
                    Get early access
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>
          )}
          {status === "error" && (
            <p className="mt-4 text-sm text-block-accent">
              Something went wrong. Please try again or email {site.email}.
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
