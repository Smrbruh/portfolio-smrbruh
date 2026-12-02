import Link from "next/link";
import type { ReactNode } from "react";
import { href, identity, labels, say, type Locale } from "@/lib/portfolio/locale";

export function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <div className="site-shell" lang={locale}>
    <a href="#content" className="skip-link">{say(labels.skip, locale)}</a>
    <header className="masthead site-width">
      <Link href={href(locale)} className="wordmark" prefetch={false}>
        <span className="site-mark" aria-hidden="true" /> SMRBRUH
      </Link>
      <span className="masthead-place">{say(["Astana, Kazakhstan","Астана, Казахстан","Астана, Қазақстан"], locale)}</span>
    </header>
    {children}
    <footer className="site-footer site-width">
      <span>{identity.name} <span aria-hidden="true">/</span> SMRBRUH</span>
      <Link href={href(locale, "/contact")} prefetch={false}>{say(labels.contact, locale)}</Link>
    </footer>
  </div>;
}
