import { identity, type Text } from "./locale";

export const categories = {
  systems: ["Systems", "Системы", "Жүйелер"],
  research: ["Research", "Исследования", "Зерттеу"],
  tools: ["Tools", "Инструменты", "Құралдар"],
  education: ["Education", "Образование", "Білім"],
} as const;
export type Category = keyof typeof categories;
export type Evidence = { label: Text; url: string };
export type CaseStudy = {
  slug: string;
  name: string;
  category: Category;
  summary: Text;
  stack?: string[];
  blocks: readonly [problem: Text, contribution: Text, architecture: Text, results: Text, learning: Text];
  links: Evidence[];
  diagram?: Text[];
};

export const repository = (repo: string) => identity.gitHub + "/" + repo;
export const source = (repo: string): Evidence => ({
  label: ["Source repository", "Исходный код", "Бастапқы код"],
  url: repository(repo),
});
import { coreWork } from "./core-work";
import { otherWork } from "./other-work";

export const studies: CaseStudy[] = [...coreWork, ...otherWork];
export const featured = studies.slice(0, 3);
