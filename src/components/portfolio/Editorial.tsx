import Link from "next/link";
import { CopyEmail, PrintCv } from "./ContactButtons";
import { Filters } from "./Filters";
import { RetrievalEvidence } from "./RetrievalEvidence";
import { href, identity, labels, say, type Locale, type Text } from "@/lib/portfolio/locale";
import { kinds, resources, subjects } from "@/lib/portfolio/resources";
import { repository, studies } from "@/lib/portfolio/work";

const gh = identity.gitHub + "/";
const experiments = [
  { title: "Liquid Glass", url: "/lab/glass", text: ["Elastic glass navigation and an optical tuning playground.", "Упругая навигация и настройка оптики.", "Серпімді навигация және оптиканы баптау."] },
  { title: "PixelWhale", url: "/lab/pixel-whale", text: ["The original MIT-licensed DeepSeek Harness whale, with standalone playback.", "Кит из DeepSeek Harness под лицензией MIT с автономным воспроизведением.", "MIT лицензиясындағы DeepSeek Harness киті, тәуелсіз ойнату мүмкіндігімен."] },
  { title: "DOTS", url: "/lab/dots", text: ["A real-time halftone orca with a software depth buffer and procedural water.", "Косатка в растре с программным буфером глубины и процедурной водой.", "Бағдарламалық тереңдік буфері мен процедуралық суы бар нүктелік косатка."] },
  { title: "ORBIT", url: "/work/orbit", text: ["Replay a research project comparing learned navigation with a classical planner.", "Эксперимент по сравнению обучаемой навигации с классическим планировщиком.", "Үйретілетін навигацияны классикалық жоспарлаушымен салыстыратын тәжірибе."] },
  { title: "PROMETHEUS", url: "/work/prometheus", text: ["A numerical experiment in elasticity and material distribution.", "Численный эксперимент по упругости и распределению материала.", "Серпімділік пен материал таралуының сандық тәжірибесі."] },
] as const;

export function Lab({ locale }: { locale: Locale }) {
  return <ul className="line-list">{experiments.map((item) => <li key={item.title}>
    <Link className="project-line compact-line" href={item.url.startsWith("/lab/") ? item.url : href(locale, item.url)} prefetch={false}>
      <strong>{item.title}</strong><span>{say(item.text, locale)}</span>
    </Link>
  </li>)}</ul>;
}

export function Research({ locale }: { locale: Locale }) {
  const preprint = studies.find((study) => study.slug === "ksbc-rag")!;
  return <article className="reading">
    <header className="publication">
      <p className="eyebrow">{say(["Preprint · v0.1.1 · November 2026","Препринт · v0.1.1 · ноябрь 2026","Препринт · v0.1.1 · 2026 жылғы қараша"], locale)}</p>
      <h2 lang="en">{identity.publication}</h2>
      <p>{identity.name} · {say(["Independent research · Not peer-reviewed","Независимое исследование · Без рецензирования","Тәуелсіз зерттеу · Рецензияланбаған"], locale)}</p>
      <dl className="reading-facts">
        <div><dt>DOI</dt><dd><a href={identity.doi}>10.5281/zenodo.24648831</a></dd></div>
        <div><dt>ORCID</dt><dd><a href={identity.orcid}>0009-0007-1515-4773</a></dd></div>
        <div><dt>{say(["Code","Код","Код"], locale)}</dt><dd><a href={repository("KSBC-RAG")}>KSBC-RAG</a></dd></div>
      </dl>
    </header>
    <div className="prose-section"><h3>{say(["Research question","Исследовательский вопрос","Зерттеу сұрағы"], locale)}</h3><p>{say(preprint.blocks[0], locale)}</p><p>{say(preprint.blocks[2], locale)}</p></div>
    <div className="prose-section"><h3>{say(["Mathematics & evidence","Математика и эмпирика","Математика және тәжірибе"], locale)}</h3><p>{say(preprint.blocks[3], locale)}</p><RetrievalEvidence locale={locale} /></div>
    <div className="prose-section"><h3>{say(["Reproducibility","Воспроизводимость","Қайта өндіру"], locale)}</h3>
      <p>{say(["Use the repository’s tagged v0.1.1 instructions and archived inputs to regenerate the retrieval audit and run the worked three-chunk example. The proposed adaptive tutor and learning outcomes require independent evaluation.",
        "Инструкции для тега v0.1.1 и архивные данные позволяют воспроизвести проверку поиска и пример с тремя фрагментами. Адаптивному тьютору и результатам обучения нужна независимая оценка.",
        "v0.1.1 тегі мен архив дерегі іздеу есебін қайта жасауға және үш үзіндінің мысалын іске қосуға мүмкіндік береді. Бейімделетін тьютор мен оқу нәтижесі тәуелсіз бағалауды қажет етеді."], locale)}</p>
      <div className="inline-links"><a href={repository("KSBC-RAG") + "/releases/tag/v0.1.1"}>v0.1.1</a><Link href={href(locale,"/work/ksbc-rag")} prefetch={false}>{say(["Technical case study","Технический разбор","Техникалық талдау"], locale)}</Link></div>
    </div>
  </article>;
}

export function ResourcePage({ locale }: { locale: Locale }) {
  return <>
    <div className="community-intro">
      <h2>AITU Preparation to Exams</h2>
      <p>{say(["I founded this independent, student-led initiative to make revision material easier to find. It operates independently of Astana IT University.",
        "Я основал независимую студенческую инициативу, чтобы помочь находить материалы для подготовки. Она работает отдельно от Astana IT University.",
        "Дайындық материалын табуды жеңілдету үшін тәуелсіз студенттік бастаманы құрдым. Ол Astana IT University-ден бөлек жұмыс істейді."], locale)}</p>
      <p className="muted">{say(["December 2026 owner snapshot · 1,127 Telegram subscribers · up to 5,100 views on one post.",
        "Данные владельца за декабрь 2026 · 1 127 подписчиков в Telegram · до 5 100 просмотров одного поста.",
        "Иесінің 2026 жылғы желтоқсан дерегі · Telegram-да 1 127 жазылушы · бір жазбада 5 100-ге дейін қаралым."], locale)}</p>
      <a href={identity.telegram}>{say(["Telegram community","Сообщество в Telegram","Telegram қауымдастығы"], locale)}</a>
    </div>
    <Filters locale={locale} group
      options={Object.entries(subjects).map(([value, label]) => ({value,label:say(label,locale)}))}
      kindOptions={Object.entries(kinds).map(([value, label]) => ({value,label:say(label,locale)}))}
      items={resources.map((item) => ({
        id: item.url, category: item.subject, kind: item.kind,
        term: item.title.join(" ") + " " + subjects[item.subject].join(" ") + " " + kinds[item.kind].join(" "),
        content: <div className="resource-line">
          <a href={item.url}>{say(item.title, locale)}</a><small>{say(kinds[item.kind], locale)}</small>
          {item.evidence && <a className="evidence-link" href={item.evidence}>{say(["Source","Источник","Дереккөз"], locale)}</a>}
        </div>,
      }))}
    />
  </>;
}

const roles: { title: Text; description: Text }[] = [
  { title: ["Astana IT University","Astana IT University","Astana IT University"], description: ["Undergraduate studies in cybersecurity.","Бакалавриат по кибербезопасности.","Киберқауіпсіздік бакалавриаты."] },
  { title: ["Independent researcher","Независимый исследователь","Тәуелсіз зерттеуші"], description: ["Evidence selection, reproducible evaluation and applied experiments.","Отбор источников, воспроизводимая оценка и прикладные эксперименты.","Дәлел іріктеу, қайталанатын бағалау және қолданбалы тәжірибелер."] },
  { title: ["Software developer · DärisAI","Разработчик · DärisAI","Бағдарламашы · DärisAI"], description: ["Educational AI team project in development.","Командный проект образовательного ИИ в разработке.","Әзірленіп жатқан білімге арналған ЖИ командалық жобасы."] },
  { title: ["Founder · AITU Preparation to Exams","Основатель · AITU Preparation to Exams","Негізін қалаушы · AITU Preparation to Exams"], description: ["Independent student-led study resources and community.","Независимые студенческие материалы и сообщество.","Тәуелсіз студенттік оқу материалдары және қауымдастық."] },
  { title: ["Team leader · QURYLTAI","Руководитель команды · QURYLTAI","Топ жетекшісі · QURYLTAI"], description: ["AITU Volunteers Project Office.","Волонтёрский проектный офис AITU.","AITU еріктілерінің жобалық кеңсесі."] },
];
function Roles({ locale }: { locale: Locale }) {
  return <dl className="detail-list">{roles.map(({title, description}) => <div key={title[0]}><dt>{say(title,locale)}</dt><dd>{say(description,locale)}</dd></div>)}</dl>;
}

export function About({ locale }: { locale: Locale }) {
  return <div className="reading">
    <div className="prose-section"><h2>{say(["What I do","Чем я занимаюсь","Немен айналысамын"], locale)}</h2><Roles locale={locale} /></div>
    <div className="prose-section"><h2>{say(["Away from the keyboard","Вне работы за компьютером","Пернетақтадан тыс"], locale)}</h2>
      <p>{say(["I sing and play guitar, bass, drums and keys. I’m also interested in aerospace, autonomous systems and scientific computing.",
        "Я пою и играю на гитаре, басу, ударных и клавишных. Интересуюсь аэрокосмической отраслью, автономными системами и научными вычислениями.",
        "Ән айтамын, гитара, бас, барабан және пернелі аспаптарда ойнаймын. Аэроғарыш, автономды жүйелер және ғылыми есептеулер қызықтырады."], locale)}</p>
      <div className="inline-links"><Link href={href(locale,"/music")} prefetch={false}>{say(labels.music,locale)}</Link><Link href={href(locale,"/cv")} prefetch={false}>{say(labels.cv,locale)}</Link></div>
    </div>
  </div>;
}

const noteLinks = [
  ["QORGAU AI", ["Competition validation & benchmark protocol","Проверка и протокол тестирования","Тексеру және сынақ хаттамасы"], gh + "qorgau-ai/blob/main/docs/competition-validation.md"],
  ["ORBIT", ["Experiment methodology","Методика эксперимента","Тәжірибе әдістемесі"], gh + "ORBIT/blob/main/docs/experiments.md"],
  ["InkMath", ["Architecture notes","Заметки об архитектуре","Архитектура жазбалары"], gh + "InkMath/blob/main/docs/ARCHITECTURE.md"],
  ["KSBC-RAG", ["Preprint and reproducibility files","Препринт и материалы воспроизводимости","Препринт және қайта өндіру файлдары"], gh + "KSBC-RAG"],
] as const;

export function Notes({ locale }: { locale: Locale }) {
  return <ul className="line-list">{noteLinks.map(([project, text, url]) => <li key={url}>
    <a className="project-line compact-line" href={url}><strong>{project}</strong><span>{say(text,locale)}</span></a>
  </li>)}</ul>;
}

export function Uses({ locale }: { locale: Locale }) {
  const tools: [Text, string][] = [
    [["Local environment","Локальная среда","Жергілікті орта"], "Windows · PowerShell · Git"],
    [["Web and desktop","Веб и настольные приложения","Веб және үстелдік қолданбалар"], "TypeScript · React · Next.js · Tauri · Electron"],
    [["Experiments","Эксперименты","Тәжірибелер"], "Python · OpenCV · ONNX Runtime · SQLite"],
    [["Math and documents","Математика и документы","Математика және құжаттар"], "LaTeX · Tectonic · InkMath"],
    [["Low-power test machine","Тестовое устройство","Сынақ құрылғысы"], "Intel N100 · Intel UHD Graphics"],
  ];
  return <dl className="detail-list reading">{tools.map(([name, detail]) => <div key={name[0]}><dt>{say(name,locale)}</dt><dd>{detail}</dd></div>)}</dl>;
}

export function Now({ locale }: { locale: Locale }) {
  return <div className="reading">
    <div className="prose-section"><h2>{say(["University & community","Университет и сообщество","Университет және қауымдастық"],locale)}</h2><p>{say(["I’m studying cybersecurity and building revision material with the AITU Preparation to Exams community.","Изучаю кибербезопасность и готовлю учебные материалы вместе с AITU Preparation to Exams.","Киберқауіпсіздікті оқып, AITU Preparation to Exams қауымдастығымен оқу материалын дайындап жүрмін."],locale)}</p></div>
    <div className="prose-section"><h2>{say(["Engineering & research","Разработка и исследования","Инженерия және зерттеу"],locale)}</h2><p>{say(["I’m contributing to DärisAI as a developer and keeping the public experiment records for QORGAU, ORBIT and KSBC-RAG traceable.","Работаю разработчиком в DärisAI и веду открытые записи экспериментов QORGAU, ORBIT и KSBC-RAG.","DärisAI-де бағдарламашы болып, QORGAU, ORBIT және KSBC-RAG ашық тәжірибе жазбаларын реттеп жүрмін."],locale)}</p><Link href={href(locale,"/work")} prefetch={false}>{say(labels.work,locale)}</Link></div>
  </div>;
}

export function Music({ locale }: { locale: Locale }) {
  return <div className="reading">
    <div className="prose-section"><h2>{say(["What I play","На чём я играю","Не ойнаймын"], locale)}</h2>
    <p>{say(["I sing and play guitar, bass, drums and keys. Music is part of my life away from engineering, and I’m happy to talk about playing together.",
      "Я пою и играю на гитаре, басу, ударных и клавишных. Музыка — часть моей жизни вне инженерии. Буду рад обсудить совместную игру.",
      "Ән айтамын, гитара, бас, барабан және пернелі аспаптарда ойнаймын. Музыка — инженериядан бөлек өмірімнің бір бөлігі. Бірге ойнауды талқылауға дайынмын."], locale)}</p>
    <Link href={href(locale,"/contact")} prefetch={false}>{say(labels.contact,locale)}</Link></div>
  </div>;
}

export function Cv({ locale }: { locale: Locale }) {
  return <div className="reading resume">
    <div className="resume-contact inline-links"><a href={"mailto:"+identity.email}>{identity.email}</a><a href={identity.gitHub}>GitHub</a><a href={identity.linkedIn}>LinkedIn</a><a href={identity.website}>{say(["Website","Сайт","Сайт"],locale)}</a></div>
    <PrintCv locale={locale} />
    <div className="prose-section"><h2>{say(["Education & roles","Образование и роли","Білім және рөлдер"],locale)}</h2><Roles locale={locale} /></div>
    <div className="prose-section"><h2>{say(["Selected projects","Избранные проекты","Таңдаулы жобалар"],locale)}</h2><ul className="resume-work">
      {studies.slice(0,3).map((study) => <li key={study.slug}><Link href={href(locale,"/work/"+study.slug)} prefetch={false}>{study.name}</Link><p>{say(study.summary,locale)}</p></li>)}
    </ul></div>
    <div className="prose-section"><h2>{say(labels.research,locale)}</h2><p lang="en">{identity.publication}</p><p>{say(["Preprint · November 2026","Препринт · ноябрь 2026","Препринт · 2026 жылғы қараша"],locale)} · <a href={identity.doi}>10.5281/zenodo.24648831</a></p></div>
  </div>;
}

export function Contact({ locale }: { locale: Locale }) {
  return <div className="reading contact-page">
    <a className="email-address" href={"mailto:"+identity.email}>{identity.email}</a>
    <CopyEmail locale={locale} />
    <div className="inline-links"><a href={identity.gitHub}>GitHub</a><a href={identity.linkedIn}>LinkedIn</a><a href={identity.orcid}>ORCID</a><Link href={href(locale,"/cv")} prefetch={false}>{say(labels.cv,locale)}</Link></div>
  </div>;
}
