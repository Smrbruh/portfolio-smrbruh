import Link from "next/link";
import { EvidenceImage } from "./EvidenceImage";
import { Filters } from "./Filters";
import { href, identity, labels, say, type Locale, type Text } from "@/lib/portfolio/locale";
import { categories, studies, type CaseStudy } from "@/lib/portfolio/work";
import { repositoryMedia } from "@/lib/project-media";

const headings: Text[] = [
  ["Problem & motivation","Задача и мотивация","Мәселе және уәж"],
  ["My contribution","Мой вклад","Менің үлесім"],
  ["Architecture & implementation","Архитектура и реализация","Архитектура және іске асыру"],
  ["Results & limitations","Результаты и ограничения","Нәтижелер және шектеулер"],
  ["What I learned","Что я понял","Не үйрендім"],
];

const media = {
  "qorgau-ai": [1440, 900, ["QORGAU AI event review and evidence revisions","Проверка события и версий доказательств в QORGAU AI","QORGAU AI оқиғасын және дәлел нұсқаларын тексеру"]],
  inkmath: [1440, 960, ["InkMath workspace with a probability notebook","Рабочая область InkMath с конспектом по вероятности","Ықтималдық дәптері бар InkMath жұмыс ортасы"]],
  prometheus: [2160, 1206, ["Six simulated candidate material distributions","Шесть смоделированных распределений материала","Материал таралуының алты сандық нұсқасы"]],
  qadam: [699, 654, ["Qadam walking preferences and map of Astana","Настройки прогулки и карта Астаны в Qadam","Qadam серуен қалауы мен Астана картасы"]],
} satisfies Record<string, [number, number, Text]>;

export function WorkArchive({ locale }: { locale: Locale }) {
  return <Filters locale={locale} options={Object.entries(categories).map(([value, label]) => ({ value, label: say(label, locale) }))}
    items={studies.map((study) => {
      const summary = say(study.summary, locale);
      const category = say(categories[study.category], locale);
      return {
        id: study.slug, category: study.category, term: study.name + " " + summary + " " + category + " " + (study.stack ?? []).join(" "),
        content: <Link className="project-line" href={href(locale, "/work/" + study.slug)} prefetch={false}>
          <strong>{study.name}</strong><span>{summary}</span><small>{category}</small>
        </Link>,
      };
    })} />;
}

export function ProjectPage({ study, locale }: { study: CaseStudy; locale: Locale }) {
  const entry = media[study.slug as keyof typeof media];
  const asset = repositoryMedia[study.slug];
  const title = study.slug === "ksbc-rag" ? identity.publication : undefined;
  return <main className="site-width inner-page case-page" id="content">
    <Link className="back-link" href={href(locale, "/work")} prefetch={false}>{say(labels.work, locale)}</Link>
    <header className="page-heading">
      <p className="eyebrow">{say(categories[study.category], locale)}</p>
      <h1>{study.name}</h1>
      {title && <p className="case-title" lang="en">{title}</p>}
      <p>{say(study.summary, locale)}</p>
    </header>
    <div className="case-layout">
      <article>
        {asset && entry && <EvidenceImage src={asset.src} source={asset.source} width={entry[0]} height={entry[1]} alt={say(entry[2], locale)} locale={locale} />}
        {study.blocks.map((text, index) => <section className="prose-section" key={headings[index][0]}>
          <h2>{say(headings[index], locale)}</h2><p>{say(text, locale)}</p>
          {index === 2 && study.diagram && <ol className="flow-diagram" aria-label={say(["Architecture flow","Схема архитектуры","Архитектура сұлбасы"], locale)}>
            {study.diagram.map((stage) => <li key={stage[0]}>{say(stage, locale)}</li>)}
          </ol>}
          {index === 2 && study.slug === "orbit" && <div className="code-figure"><code>python -m orbit.cli train --config configs/navigation.json</code></div>}
        </section>)}
      </article>
      {(study.links.length > 0 || !!study.stack?.length) && <aside className="case-aside">
        {study.stack && !!study.stack.length && <><h2>{say(["Stack","Технологии","Технологиялар"], locale)}</h2><p>{study.stack.join(" · ")}</p></>}
        {!!study.links.length && <><h2>{say(["Source & evidence","Код и материалы","Код пен дәлел"], locale)}</h2><ul>
          {study.links.map((link) => <li key={link.url}><a href={link.url}>{say(link.label, locale)}</a></li>)}
          {study.slug === "ksbc-rag" && <li><Link href={href(locale, "/research")} prefetch={false}>{say(labels.research, locale)}</Link></li>}
        </ul></>}
      </aside>}
    </div>
  </main>;
}
