import { identity, type Text } from "./locale";
import type { CaseStudy, Category } from "./work";

function item(slug: string, name: string, repo: string, category: Category, stack: string[], summary: Text, blocks: CaseStudy["blocks"]): CaseStudy {
  return { slug, name, category, stack, summary, blocks, links: repo ? [{ label: ["Source repository","Исходный код","Бастапқы код"], url: identity.gitHub + "/" + repo }] : [] };
}

export const otherWork: CaseStudy[] = [
  item("inkmath","InkMath","InkMath","tools",["Electron","Tectonic","PDF.js","KaTeX"],
    ["A Windows notebook for LaTeX, freehand work and PDF annotation.","Блокнот Windows для LaTeX, рукописных заметок и PDF.","LaTeX, қолжазба және PDF белгілеуі бар Windows дәптері."],[
    ["I wanted equations, scratch work and reference PDFs in one workspace.","Хотелось собрать формулы, черновики и PDF в одной среде.","Формулаларды, нобайларды және PDF-ті бір ортаға жинағым келді."],
    ["I built the notebook and documented the local library, compiler and portable package.","Я собрал блокнот и описал локальную библиотеку, компилятор и переносимую сборку.","Дәптерді жасап, кітапхана, компилятор және тасымалданатын жинақты құжаттадым."],
    ["Electron combines local autosave, PDF tools and a pinned Tectonic compiler.","Electron объединяет автосохранение, PDF и закреплённую версию Tectonic.","Electron автосақтау, PDF құралдары және бекітілген Tectonic нұсқасын біріктіреді."],
    ["The Windows build exports PDF. Tectonic can fetch TeX resources as needed. Notes stay local.","Сборка Windows экспортирует PDF. Tectonic при необходимости скачивает TeX. Заметки хранятся локально.","Windows жинағы PDF шығарады. Tectonic керек кезде TeX жүктейді. Жазбалар жергілікті сақталады."],
    ["Local-first software still needs clear backup instructions and precise network documentation.","Локальному приложению всё равно нужны инструкции по резервному копированию и описание сетевых зависимостей.","Жергілікті қолданбаға сақтық көшірме мен желілік тәуелділік нұсқаулығы керек."],
  ]),
  item("1c2api","1C2API","1c2api","tools",["Python","1C EDT","OpenAPI","Postman","Redoc"],
    ["Converts 1C EDT metadata into readable integration artifacts.","Преобразует метаданные 1С EDT в материалы для интеграции.","1C EDT метадеректерін оқылатын интеграция файлдарына айналдырады."],[
    ["Integrators need an inspectable contract and examples from an EDT metadata export.","Для интеграции нужны понятные контракты и примеры на основе EDT.","Интеграция үшін EDT экспортына негізделген оқылатын келісім мен мысал керек."],
    ["I wrote the export tooling and included a public example fixture.","Я написал инструмент экспорта и подготовил открытый пример.","Экспорт құралын жазып, ашық сынақ үлгісін қостым."],
    ["A Python parser builds a shared model for OpenAPI, Postman, Markdown and Redoc.","Парсер Python строит общую модель для OpenAPI, Postman, Markdown и Redoc.","Python парсері OpenAPI, Postman, Markdown және Redoc үшін ортақ модель жасайды."],
    ["The v0.1 examples generate artifacts from metadata. Runtime behavior requires separate verification.","Примеры v0.1 генерируют файлы. Поведение API нужно проверять отдельно.","v0.1 мысалдары файл жасайды. API жұмысын бөлек тексеру керек."],
    ["A shared model keeps parsing and presentation independent.","Общая модель разделяет парсинг и представление.","Ортақ модель талдау мен көрсетілімді ажыратады."],
  ]),
  item("prometheus","PROMETHEUS","PROMETHEUS","research",["Python","Finite elements","SIMP / OC"],
    ["A reproducible baseline for plane-stress elasticity and topology optimization.","Воспроизводимая модель плоского напряжения и топологической оптимизации.","Жазық кернеу мен топологиялық оңтайландырудың қайталанатын моделі."],[
    ["I wanted to see how load direction alters material distributions.","Хотелось увидеть, как направление нагрузки меняет распределение материала.","Жүктеме бағыты материалдың таралуын қалай өзгертетінін көргім келді."],
    ["I prepared the baseline and published inputs, figures and reproduction steps.","Я подготовил модель и опубликовал данные, графики и шаги воспроизведения.","Модельді дайындап, деректер, суреттер және қайта жасау қадамдарын жарияладым."],
    ["Python implements Q4 finite elements, density filtering and SIMP/OC updates.","Python реализует конечные элементы Q4, фильтрацию плотности и обновления SIMP/OC.","Python Q4 ақырлы элементтерін, тығыздық сүзгісін және SIMP/OC жаңартуын қолданады."],
    ["The fields come from synthetic loads, fixtures and materials. Verification applies to that numerical model.","Поля получены на синтетических нагрузках, закреплениях и материалах. Проверка относится к численной модели.","Өрістер синтетикалық жүктеме, бекіту және материалға негізделген. Тексеріс сандық модельге қатысты."],
    ["Load and support assumptions belong beside the final candidate geometry.","Условия нагрузки и закрепления следует показывать рядом с итоговой геометрией.","Жүктеме мен тірек шарттарын соңғы геометриямен бірге көрсету керек."],
  ]),
  item("qadam","Qadam","wafam","systems",["Places","Routing","Gemini (optional)"],
    ["A walking-route prototype built around Astana.","Прототип пеших маршрутов по Астане.","Астанаға арналған жаяу бағыт прототипі."],[
    ["I wanted a place suggestion to turn into a practical walk.","Хотелось превращать рекомендации мест в удобный маршрут.","Орын ұсынысын ыңғайлы жаяу бағытқа айналдырғым келді."],
    ["I worked on the flow joining preferences, place selection and map results.","Я работал над связкой предпочтений, выбора мест и карты.","Қалау, орын таңдау және карта нәтижесін біріктіретін ағыммен жұмыс істедім."],
    ["The system ranks places, builds a route and can use Gemini for suggestions.","Система ранжирует места, строит маршрут и может дополнять его через Gemini.","Жүйе орындарды реттейді, бағыт құрады және Gemini арқылы ұсыныс бере алады."],
    ["The public demo assets show the prototype. Route quality depends on the data and providers.","Демонстрационные материалы показывают прототип. Качество зависит от данных и провайдеров.","Демо материалдар прототипті көрсетеді. Бағыт сапасы дерек пен провайдерге байланысты."],
    ["The basic route should be useful even when an optional model is unavailable.","Базовый маршрут должен оставаться полезным без дополнительной модели.","Негізгі бағыт қосымша модельсіз де пайдалы болуы керек."],
  ]),
  item("komek-kids","Komek Kids","komek-kids","education",["Next.js","TypeScript","Supabase (optional)"],
    ["An educational video prototype with an adjustable comfort mode.","Учебный видеопрототип с настраиваемым режимом комфорта.","Жайлылық режимі реттелетін бейнесабақ прототипі."],[
    ["The interface should leave a learner room to focus on the video.","Интерфейс должен позволять сосредоточиться на видео.","Интерфейс оқушының назарын бейнеде ұстауға мүмкіндік беруі керек."],
    ["I worked on the public prototype and presentation settings.","Я работал над открытым прототипом и настройками отображения.","Ашық прототиппен және көрініс параметрлерімен жұмыс істедім."],
    ["Next.js organizes lessons. Comfort Mode changes presentation and optional Supabase supports backend features.","Next.js организует уроки. Режим комфорта меняет подачу, Supabase опционален.","Next.js сабақтарды реттейді. Жайлылық режимі көріністі өзгертеді, Supabase қосымша."],
    ["The repo documents language support and a parent report. Clinical effectiveness and formal accessibility certification remain unverified.","Описаны языки и отчёт для родителей. Клиническая эффективность и сертификация не подтверждены.","Тілдер мен ата-ана есебі сипатталған. Клиникалық тиімділік пен ресми сертификат расталмаған."],
    ["People should be able to change presentation during the lesson.","Настройки подачи нужны прямо во время урока.","Көріністі сабақ үстінде өзгерту мүмкіндігі қажет."],
  ]),
  item("darisai","DärisAI","","education",[],
    ["Educational AI team project in development. I contribute as a software developer.","Командный проект образовательного ИИ в разработке. Моя роль — разработчик.","Әзірленіп жатқан білімге арналған ЖИ жобасы. Командада бағдарламашымын."],[
    ["The team is exploring applications of AI in education.","Команда исследует применение ИИ в образовании.","Команда білімде ЖИ қолдануды зерттеп жүр."],
    ["My role is software development.","Моя роль — разработка ПО.","Менің рөлім — бағдарлама әзірлеу."],
    ["Technical documentation is internal to the team.","Техническая документация внутренняя.","Техникалық құжаттама командаға арналған."],
    ["In development. Public results and release details are pending.","В разработке. Публичных результатов и релиза пока нет.","Әзірленуде. Ашық нәтижелер мен шығарылым әзірге жоқ."],
    ["I record public claims once the team can share evidence for them.","Публичные выводы фиксирую, когда команда может их подтвердить.","Команда дәлел ұсына алғанда ғана ашық қорытынды жазамын."],
  ]),
];
