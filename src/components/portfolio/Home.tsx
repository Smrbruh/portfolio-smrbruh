import Link from "next/link";
import { HomeAtmosphere } from "./HomeAtmosphere";
import { href, identity, labels, say, type Locale } from "@/lib/portfolio/locale";
import { categories, featured } from "@/lib/portfolio/work";

export function Home({ locale }: { locale: Locale }) {
  return <main id="content">
    <section className="intro-scene" aria-labelledby="intro-title">
      <HomeAtmosphere locale={locale} />
      <div className="intro-mask" aria-hidden="true" />
      <div className="intro-layout site-width">
        <div className="intro-copy">
          <p className="eyebrow intro-name">{identity.name}</p>
          <h1 id="intro-title">
            {locale === "en" ? <>hey, i’m<br />bakdaulet<span>.</span></> : locale === "ru" ? <>привет, я<br />бакдаулет<span>.</span></> : <>сәлем, мен<br />бақдәулетпін<span>.</span></>}
          </h1>
          <p className="intro-lead">{say([
            "I study cybersecurity at Astana IT University, build software, do independent research, and play music.",
            "Изучаю кибербезопасность в Astana IT University, пишу программы, занимаюсь независимыми исследованиями и музыкой.",
            "Astana IT University-де киберқауіпсіздікті оқимын, бағдарламалар жазамын, тәуелсіз зерттеумен және музыкамен айналысамын.",
          ], locale)}</p>
          <p className="intro-availability"><span aria-hidden="true" />{say(["Open to internships & engineering roles","Открыт к стажировкам и инженерным позициям","Тағылымдамалар мен инженерлік жұмысқа ашықпын"], locale)}</p>
          <div className="inline-links intro-links">
            <a href={identity.gitHub}>GitHub</a>
            <a href={identity.linkedIn}>LinkedIn</a>
            <a href={"mailto:" + identity.email}>{say(["Email","Почта","Пошта"], locale)}</a>
            <Link href={href(locale, "/cv")} prefetch={false}>{say(labels.cv, locale)}</Link>
          </div>
        </div>
      </div>
      <div className="scene-rule site-width" aria-hidden="true" />
    </section>
    <section className="site-width home-work" aria-labelledby="selected-title">
      <div className="section-head">
        <h2 id="selected-title">{say(["Selected work","Избранные проекты","Таңдаулы жобалар"], locale)}</h2>
        <Link href={href(locale, "/work")} prefetch={false}>{say(["Work archive","Архив проектов","Жоба мұрағаты"], locale)}</Link>
      </div>
      <ul className="line-list home-projects">
        {featured.map((study) => <li key={study.slug}>
          <Link className="project-line" href={href(locale, "/work/" + study.slug)} prefetch={false}>
            <strong>{study.name}</strong>
            <span>{say(study.summary, locale)}</span>
            <small>{say(categories[study.category], locale)}</small>
          </Link>
        </li>)}
      </ul>
    </section>
    <section className="site-width home-elsewhere">
      <div>
        <h2>{say(["Elsewhere on the site","Другие разделы","Сайттың басқа бөлімдері"], locale)}</h2>
        <p>{say(["My study materials, experiments and what I’m working on now.","Учебные материалы, эксперименты и то, над чем я сейчас работаю.","Оқу материалдарым, тәжірибелерім және қазір істеп жүрген жұмыстарым."], locale)}</p>
      </div>
      <div className="inline-links">
        {(["resources","lab","now","music"] as const).map((section) => <Link href={href(locale, "/" + section)} key={section} prefetch={false}>{say(labels[section], locale)}</Link>)}
      </div>
    </section>
  </main>;
}
