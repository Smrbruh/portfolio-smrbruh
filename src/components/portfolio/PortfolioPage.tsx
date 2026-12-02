import { About, Contact, Cv, Lab, Music, Notes, Now, Research, ResourcePage, Uses } from "./Editorial";
import { Home } from "./Home";
import { Shell } from "./Shell";
import { ProjectPage, WorkArchive } from "./WorkPages";
import { identity, labels, say, summaries, type Locale, type Section, type SitePath } from "@/lib/portfolio/locale";
import { studies } from "@/lib/portfolio/work";

const index = { work: WorkArchive, research: Research, resources: ResourcePage, lab: Lab, about: About, now: Now, music: Music, uses: Uses, notes: Notes, cv: Cv, contact: Contact };

export function PortfolioPage({ locale, path }: { locale: Locale; path: SitePath }) {
  if (path === "/") return <Shell locale={locale}><Home locale={locale} /></Shell>;
  const study = studies.find((entry) => path === "/work/" + entry.slug);
  if (study) return <Shell locale={locale}><ProjectPage study={study} locale={locale} /></Shell>;

  const section = path.slice(1) as Section;
  const Content = index[section];
  return <Shell locale={locale}>
    <main className={"site-width inner-page " + (section === "cv" ? "cv-page" : "")} id="content">
      <header className="page-heading">
        {section === "cv" && <p className="eyebrow">{say(labels.cv,locale)}</p>}
        <h1>{section === "cv" ? identity.name : say(labels[section], locale)}</h1>
        <p>{say(summaries[section], locale)}</p>
      </header>
      <Content locale={locale} />
    </main>
  </Shell>;
}
