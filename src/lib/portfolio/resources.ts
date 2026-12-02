import { identity, type Text } from "./locale";

export const subjects = {
  discrete: ["Discrete mathematics","Дискретная математика","Дискретті математика"],
  calculus: ["Calculus","Математический анализ","Математикалық талдау"],
  linear: ["Linear algebra","Линейная алгебра","Сызықтық алгебра"],
  probability: ["Probability & statistics","Вероятность и статистика","Ықтималдық және статистика"],
  electronics: ["Electronics","Электроника","Электроника"],
  psychology: ["Psychology","Психология","Психология"],
  politics: ["Political science","Политология","Саясаттану"],
  culture: ["Cultural studies","Культурология","Мәдениеттану"],
  databases: ["Databases & SQL","Базы данных и SQL","Дерекқор және SQL"],
  logic: ["Digital logic","Цифровая логика","Цифрлық логика"],
} as const;
export const kinds = {
  notes: ["Notes","Конспект","Конспект"],
  quiz: ["Quiz","Тест","Тест"],
  generator: ["Problem generator","Генератор задач","Есеп генераторы"],
  practice: ["Interactive practice","Интерактивная практика","Интерактивті жаттығу"],
} as const;

export type Resource = {
  subject: keyof typeof subjects;
  kind: keyof typeof kinds;
  title: Text;
  url: string;
  evidence?: string;
};
const gh = identity.gitHub + "/";
const tg = identity.telegram + "/";

export const resources: Resource[] = [
  { subject: "discrete", kind: "notes", title: ["Lecture notes & problems, weeks 1–10","Лекции и задачи, недели 1–10","Дәрістер мен есептер, 1–10 апта"], url: gh + "Discrete-Mathematics-Lecture-Notes-and-Problem-Solving-Weeks-1-10-" },
  { subject: "calculus", kind: "notes", title: ["Calculus I lecture notes","Конспект Calculus I","Calculus I дәріс конспектісі"], url: gh + "Calculus-1-Lecture-Notes" },
  { subject: "calculus", kind: "generator", title: ["Calculus I problem generator","Генератор задач Calculus I","Calculus I есеп генераторы"], url: "https://calculus-aitu.vercel.app/", evidence: gh + "calculus1-quiz" },
  { subject: "linear", kind: "generator", title: ["Linear algebra problem generator","Генератор задач по линейной алгебре","Сызықтық алгебра есеп генераторы"], url: "https://linear-algebra-final-quiz.vercel.app/", evidence: gh + "lineika-final-quiz" },
  { subject: "probability", kind: "notes", title: ["Community pre-semester guide","Вводный гид сообщества","Қауымдастықтың семестр алдындағы нұсқаулығы"], url: tg + "148" },
  { subject: "electronics", kind: "notes", title: ["Electronics exam preparation hub","Материалы к экзамену по электронике","Электроника емтиханына дайындық"], url: "https://electronica-final.vercel.app/", evidence: gh + "Electronics-Engineering-Prep-Hub" },
  { subject: "electronics", kind: "quiz", title: ["Randomized electronics quiz","Случайные вопросы по электронике","Электрониканың кездейсоқ сұрақтары"], url: "https://randomizer-of-quiz.vercel.app/", evidence: gh + "Randomizer-of-QUIZ" },
  { subject: "psychology", kind: "notes", title: ["Psychology final preparation","Подготовка к экзамену по психологии","Психология емтиханына дайындық"], url: "https://psycho-final.vercel.app/", evidence: gh + "psycho-final" },
  { subject: "psychology", kind: "quiz", title: ["Psychology quiz project","Тесты по психологии","Психология тесттері"], url: gh + "psycho-final-quiz" },
  { subject: "politics", kind: "notes", title: ["Political Science exam portal","Портал подготовки по политологии","Саясаттануға дайындық порталы"], url: "https://pol-sci-final.vercel.app/", evidence: gh + "Pol-Sci-Final" },
  { subject: "politics", kind: "quiz", title: ["Political Science quiz project","Тесты по политологии","Саясаттану тесттері"], url: gh + "Pol-Sci-Final-Quiz" },
  { subject: "culture", kind: "notes", title: ["Cultura study portal","Учебный портал Cultura","Cultura оқу порталы"], url: "https://cultura-final.vercel.app/", evidence: gh + "cultura-final" },
  { subject: "culture", kind: "quiz", title: ["Cultural studies quiz project","Тесты по культурологии","Мәдениеттану тесттері"], url: gh + "cultura-final-quiz" },
  { subject: "databases", kind: "notes", title: ["Database Systems Study Reader","Конспект по системам баз данных","Дерекқор жүйелері бойынша оқулық"], url: "https://dbms-final-mauve.vercel.app/", evidence: tg + "134" },
  { subject: "databases", kind: "practice", title: ["DBMS Quest: hands-on SQL","DBMS Quest: практика SQL","DBMS Quest: SQL жаттығулары"], url: "https://dbms-quest-study-2026.branchinggerbil8.chatgpt.site/", evidence: tg + "140" },
  { subject: "logic", kind: "practice", title: ["SIGNAL Digital Logic Lab","Лаборатория цифровой логики SIGNAL","SIGNAL цифрлық логика зертханасы"], url: "https://dld-final.vercel.app/", evidence: tg + "135" },
];
