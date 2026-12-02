export const locales = ["en", "ru", "kk"] as const;
export type Locale = (typeof locales)[number];
export type Text = readonly [english: string, russian: string, kazakh: string];

export function say(text: Text, locale: Locale) {
  return text[locales.indexOf(locale)];
}

export const languageNames: Record<Locale, string> = { en: "English", ru: "Русский", kk: "Қазақша" };

export function href(locale: Locale, path = "/") {
  return locale === "en" ? path : "/" + locale + (path === "/" ? "" : path);
}

export const sections = ["work", "research", "resources", "lab", "about", "now", "music", "uses", "notes", "cv", "contact"] as const;
export type Section = (typeof sections)[number];
export type SitePath = "/" | `/${Section}` | `/work/${string}`;

export const labels: Record<Section | "home" | "menu" | "language" | "skip", Text> = {
  home: ["Home", "Главная", "Басты бет"],
  work: ["Work", "Проекты", "Жобалар"],
  research: ["Research", "Исследования", "Зерттеу"],
  resources: ["Resources", "Материалы", "Ресурстар"],
  lab: ["Lab", "Лаборатория", "Зертхана"],
  about: ["About", "Обо мне", "Мен туралы"],
  now: ["Now", "Сейчас", "Қазір"],
  music: ["Music", "Музыка", "Музыка"],
  uses: ["Uses", "Инструменты", "Құралдар"],
  notes: ["Notes", "Заметки", "Жазбалар"],
  cv: ["CV", "Резюме", "Түйіндеме"],
  contact: ["Contact", "Контакты", "Байланыс"],
  menu: ["Index", "Разделы", "Бөлімдер"],
  language: ["Language", "Язык", "Тіл"],
  skip: ["Skip to content", "Перейти к содержанию", "Мазмұнға өту"],
};

export const identity = {
  name: "Bakdaulet Sotsial",
  email: "251401@astanait.edu.kz",
  gitHub: "https://github.com/Smrbruh",
  linkedIn: "https://www.linkedin.com/in/bakdaulet-sotsial-06a16b377/",
  website: "https://smrbruh-site.vercel.app",
  telegram: "https://t.me/csexampre",
  doi: "https://doi.org/10.5281/zenodo.24648831",
  orcid: "https://orcid.org/0009-0007-1515-4773",
  publication: "Beyond Relevance: Knowledge-State-Aware Context Optimization for Signal-Driven Retrieval-Augmented Generation",
} as const;

export const summaries: Record<Section, Text> = {
  work: ["An archive of things I’ve built, with source, experiments and tradeoffs.", "Архив моих проектов с исходным кодом, экспериментами и инженерными компромиссами.", "Жасаған жобаларымның мұрағаты: бастапқы код, тәжірибелер және инженерлік шешімдер."],
  research: ["Independent work on retrieval and evidence selection, with the mathematics and experiments documented separately.", "Независимое исследование поиска и отбора источников. Математика и эксперименты описаны отдельно.", "Іздеу және дәлелдерді іріктеу бойынша тәуелсіз зерттеу. Математика мен тәжірибелер бөлек сипатталған."],
  resources: ["Open study material from AITU Preparation to Exams and related student projects.", "Открытые учебные материалы AITU Preparation to Exams и связанных студенческих проектов.", "AITU Preparation to Exams және оған қатысты студенттік жобалардың ашық оқу материалдары."],
  lab: ["A place for small experiments in rendering, simulation and the web.", "Место для небольших экспериментов с графикой, симуляцией и вебом.", "Графика, симуляция және веб бойынша шағын тәжірибелер."],
  about: ["I’m Bakdaulet Sotsial, a cybersecurity undergraduate, independent researcher, software developer and musician based in Kazakhstan.", "Я Бакдаулет Социал. Живу в Казахстане, изучаю кибербезопасность, пишу программы, занимаюсь независимыми исследованиями и музыкой.", "Мен Бақдәулет Социалмын. Қазақстанда тұрамын, киберқауіпсіздікті оқимын, бағдарламалар жазамын, тәуелсіз зерттеумен және музыкамен айналысамын."],
  now: ["What I’m spending time on as of December 2026.", "Чем я занимаюсь в декабре 2026 года.", "2026 жылдың желтоқсанында немен айналысып жүрмін."],
  music: ["Vocals, guitar, bass, drums and keys.", "Вокал, гитара, бас, ударные и клавишные.", "Вокал, гитара, бас-гитара, барабан және пернелі аспаптар."],
  uses: ["Tools and environments visible in the projects on this site.", "Инструменты и среды, которые используются в проектах на этом сайте.", "Осы сайттағы жобаларда қолданылатын құралдар мен орталар."],
  notes: ["Technical writing, experiment records and development notes from my projects.", "Технические тексты, отчёты об экспериментах и заметки из моих проектов.", "Жобаларымның техникалық мәтіндері, тәжірибе есептері және әзірлеу жазбалары."],
  cv: ["Cybersecurity undergraduate · Software developer · Independent researcher", "Студент по кибербезопасности · Разработчик · Независимый исследователь", "Киберқауіпсіздік студенті · Бағдарламашы · Тәуелсіз зерттеуші"],
  contact: ["I’m open to internships and engineering opportunities. Email is the most direct way to reach me.", "Открыт к стажировкам и инженерным позициям. Проще всего связаться со мной по почте.", "Тағылымдамалар мен инженерлік жұмысқа ашықпын. Маған электрондық пошта арқылы хабарласқан оңай."],
};
