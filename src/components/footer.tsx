import { nav, site } from "@/lib/site";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="py-14">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            {site.tagline} Because your busy schedule shouldn&apos;t come at
            the cost of your pet&apos;s happiness.
          </p>
        </div>
        <div className="flex flex-col gap-6 text-sm md:items-end">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-muted">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="hover:text-ink">
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a href="/privacy/" className="hover:text-ink">
                Privacy
              </a>
            </li>
            <li>
              <a href="/terms/" className="hover:text-ink">
                Terms
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-ink">
                {site.email}
              </a>
            </li>
          </ul>
          <p className="text-muted/80">
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
