import { identity } from "./locale";
import type { CaseStudy } from "./work";

const gh = identity.gitHub + "/";
const repo = (name: string) => ({ label: ["Source repository", "Исходный код", "Бастапқы код"] as const, url: gh + name });

export const coreWork: CaseStudy[] = [
  {
    slug: "qorgau-ai", name: "QORGAU AI", category: "systems",
    summary: ["Offline traffic vision with human review and verifiable evidence.", "Офлайн-анализ дорожного видео с ручной проверкой доказательств.", "Жол бейнесін офлайн талдау және оператор тексеретін дәлелдер."],
    stack: ["Python", "ONNX Runtime", "OpenCV", "FastAPI", "SQLite", "React"],
    blocks: [
      ["A vehicle in a marked zone may be passing through, queueing or stopped. I wanted a local tool that surfaces possible stopping events for an operator.", "Машина в зоне может проезжать, ждать в очереди или стоять. Цель — локальный инструмент для проверки возможных остановок оператором.", "Аймақтағы көлік өтіп, кезекте тұрып немесе тоқтап қалуы мүмкін. Мақсат — ықтимал тоқтауды операторға тексертетін жергілікті құрал."],
      ["I prepared a four-class UVH-26 subset, fine-tuned YOLOX-Nano in three GPU runs and exported compact ONNX profiles.", "Я подготовил четыре класса UVH-26, дообучил YOLOX-Nano в трёх запусках на GPU и экспортировал профили ONNX.", "UVH-26 деректерінің төрт санатын дайындап, YOLOX-Nano моделін GPU-да үш рет оқыттым және ONNX профильдерін экспорттадым."],
      ["A CPU worker runs detection, ByteTrack and zone/dwell evaluation. FastAPI, SQLite and local files support role-based operator review, SHA-256 evidence checks and chained audit records.", "На CPU работают детектор, ByteTrack и оценка времени в зоне. FastAPI, SQLite и локальные файлы поддерживают роли, ручную проверку, контроль SHA-256 и цепочку аудита.", "CPU детекция, ByteTrack және аймақтағы уақытты бағалайды. FastAPI, SQLite және жергілікті файлдар рөлдерге, оператор тексеруіне, SHA-256 бақылауына және аудит тізбегіне қызмет етеді."],
      ["Performance reached 16.42 FPS in a controlled Intel N100 pipeline benchmark. Separate Precision achieved 78.6% mAP@50 on the reused PyTorch validation split. Municipal accuracy and pilot deployment remain unvalidated.", "Performance показал 16,42 FPS на Intel N100. Отдельный Precision дал 78,6% mAP@50 на повторно использованной выборке PyTorch. Муниципальная точность и пилот не подтверждены.", "Performance Intel N100 сынағында 16,42 FPS көрсетті. Бөлек Precision қайта қолданылған PyTorch валидациясында 78,6% mAP@50 алды. Қалалық дәлдік пен пилот расталмады."],
      ["Detector accuracy and operator workflow need different evidence. I keep measurement profiles visible beside every reported number.", "Точность детектора и работа оператора требуют разных проверок. Рядом с результатами указываю профиль замера.", "Детектор дәлдігі мен оператор жұмысына бөлек тексеріс керек. Әр нәтиженің жанында өлшеу профилін көрсетемін."],
    ],
    diagram: [["Local video","Локальное видео","Жергілікті бейне"],["ONNX + ByteTrack","ONNX + ByteTrack","ONNX + ByteTrack"],["Zone / dwell","Зона / время","Аймақ / уақыт"],["Evidence → review","Доказательства → проверка","Дәлел → тексеріс"]],
    links: [repo("qorgau-ai"), { label: ["Validation protocol", "Протокол проверки", "Тексеру хаттамасы"], url: gh + "qorgau-ai/blob/main/docs/competition-validation.md" }, { label: ["N100 benchmark data", "Данные теста N100", "N100 сынақ деректері"], url: gh + "qorgau-ai/blob/main/reports/v2_4-edge-benchmark.json" }],
  },
  {
    slug: "ksbc-rag", name: "KSBC-RAG", category: "research",
    summary: ["Knowledge-state-aware evidence selection under a token budget.", "Отбор источников с учётом пробелов в знаниях и бюджета токенов.", "Білімдегі олқылық пен токен шегін ескеретін дәлел іріктеу."],
    stack: ["Python", "Retrieval evaluation", "Submodular optimization"],
    blocks: [
      ["A relevant passage can miss the exact concept a learner struggles with. The manuscript asks how likely knowledge gaps can guide token-budgeted retrieval.", "Релевантный фрагмент может пропустить трудное понятие. В рукописи рассматривается поиск с учётом вероятных пробелов и бюджета токенов.", "Сәйкес үзінді қиын ұғымды ашпауы мүмкін. Қолжазбада ықтимал білім олқылығын ескеретін, токенмен шектелген іздеу зерттеледі."],
      ["I authored the preprint, formalized the objective, built a worked example and assembled a script to recompute archived retrieval metrics.", "Я написал препринт, формализовал целевую функцию, подготовил пример и скрипт пересчёта метрик.", "Препринтті жаздым, мақсат функциясын тұжырымдадым, мысал мен архив метрикасын қайта есептеу скриптін дайындадым."],
      ["The proposal ranks concepts, retrieves permitted material and selects context within a budget. The score combines fixed relevance with diminishing-return coverage.", "Предложение ранжирует понятия, извлекает допустимые материалы и выбирает контекст по бюджету. Оценка сочетает релевантность и покрытие с убывающей отдачей.", "Ұсыныс ұғымдарды реттеп, рұқсат етілген материалды іздейді және шектеулі контексті таңдайды. Балл релеванттылық пен қайтарымы кемитін қамтуды біріктіреді."],
      ["Under fixed nonnegative scores the objective is normalized, monotone and submodular. A retrospective audit recomputed five configurations across 30 synthetic queries. The full adaptive architecture and learning gains remain untested. The preprint has no peer review.", "При фиксированных неотрицательных оценках цель нормирована, монотонна и субмодулярна. Пересчитаны пять конфигураций на 30 синтетических запросах. Адаптивная система и эффект обучения не проверялись. Препринт не рецензировался.", "Тұрақты теріс емес балдарда функция нормаланған, монотонды және субмодульді. 30 синтетикалық сұраудағы бес конфигурация қайта есептелді. Бейімделетін жүйе мен оқу тиімділігі тексерілмеген. Препринт рецензияланбаған."],
      ["A theorem, a constructed example and a retrospective benchmark answer different questions. The repository separates their evidence.", "Теорема, сконструированный пример и ретроспективный тест отвечают на разные вопросы. В репозитории их доказательства разделены.", "Теорема, құрастырылған мысал және қайта талдау әртүрлі сұрақтарға жауап береді. Репозиторийде олардың дәлелі бөлек."],
    ],
    links: [repo("KSBC-RAG"), { label: ["Versioned preprint", "Версия препринта", "Препринт нұсқасы"], url: identity.doi }],
  },
  {
    slug: "orbit", name: "ORBIT", category: "research",
    summary: ["A local robotics workstation for training and comparing PPO with A*.", "Локальная среда для обучения и сравнения PPO с A*.", "PPO-ны оқытуға және A* әдісімен салыстыруға арналған жергілікті орта."],
    stack: ["Python", "Tauri", "React", "PPO", "A*"],
    blocks: [
      ["A navigation policy is easy to demo and harder to judge fairly. ORBIT gives the learned policy a repeatable comparison with a classical planner.", "Навигационную политику легко показать и сложнее оценить. ORBIT позволяет воспроизводимо сравнить её с классическим планировщиком.", "Навигация саясатын көрсету оңай, әділ бағалау қиын. ORBIT оны классикалық жоспарлаушымен қайталанатын түрде салыстырады."],
      ["I built the workstation and ran the 131,072-step PPO experiment, retaining checkpoints and unsuccessful episode replays.", "Я собрал рабочую среду и провёл эксперимент PPO на 131 072 шага, сохранив чекпойнты и повторы неудач.", "Орта жасап, 131 072 қадамдық PPO тәжірибесін жүргіздім. Бақылау нүктелері мен сәтсіз эпизодтар сақталды."],
      ["Tauri starts a local Python process. The backend separates simulation, planning, training, evaluation and storage. The UI replays every evaluated episode.", "Tauri запускает локальный процесс Python. Симуляция, планирование, обучение, оценка и хранение разделены. Интерфейс воспроизводит эпизоды.", "Tauri жергілікті Python процесін іске қосады. Симуляция, жоспарлау, оқыту, бағалау және сақтау бөлінген. Интерфейс эпизодтарды ойнатады."],
      ["On 50 held-out simulations final PPO solved 42 and A* solved 50. A* had the full map while PPO used local measurements and target information. Physical robot performance remains untested.", "На 50 отложенных симуляциях PPO решил 42, A* — 50. A* получал всю карту, PPO — локальные измерения и цель. Физического теста не было.", "Бөлек 50 симуляцияда PPO 42, A* 50 тапсырманы шешті. A* толық картаны, PPO жергілікті өлшем мен нысан мәліметін алды. Физикалық сынақ болған жоқ."],
      ["The observation difference belongs beside the success counts. Failed replays explain more than a percentage alone.", "Разницу во входных наблюдениях важно показывать рядом с результатом. Повторы неудач дополняют процент успеха.", "Бақылау дерегінің айырмасын нәтижемен бірге көрсету керек. Сәтсіз қайталаулар табыс пайызын толықтырады."],
    ],
    diagram: [["Seeded environment","Среда с seed","Seed бар орта"],["Train PPO","Обучить PPO","PPO оқыту"],["Compare PPO / A*","Сравнить PPO / A*","PPO / A* салыстыру"],["Replay","Повтор","Қайталау"]],
    links: [repo("ORBIT"), { label: ["Experiment report", "Отчёт об эксперименте", "Тәжірибе есебі"], url: gh + "ORBIT/blob/main/reports/phase-1.md" }],
  },
];
