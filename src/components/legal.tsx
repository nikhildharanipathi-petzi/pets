import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";
import { Footer } from "./footer";
import { Logo } from "./logo";

/** The date these pages were last changed. Update it whenever their wording changes. */
export const LEGAL_UPDATED = "20 December 2026";

/** One plain reading page: the logo, a title, when it was last updated, then the sections. */
export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" aria-label={`${site.name} home`}>
          <Logo />
        </Link>
        <Link href="/" className="text-sm text-muted hover:text-ink">
          Back to home
        </Link>
      </header>
      <main className="flex-1">
        <article className="mx-auto max-w-3xl px-5 pb-20 pt-6 sm:px-8">
          <h1 className="font-display text-4xl leading-tight text-ink sm:text-5xl">{title}</h1>
          <p className="mt-3 text-sm text-muted">Last updated {LEGAL_UPDATED}</p>
          <p className="mt-6 text-lg leading-relaxed text-ink">{intro}</p>
          <div className="mt-10 space-y-10">{children}</div>
        </article>
      </main>
      <Footer />
    </>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl text-ink">{title}</h2>
      <div className="mt-3 space-y-3 text-base leading-relaxed text-muted [&_a]:text-ink [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink">{children}</div>
    </section>
  );
}
