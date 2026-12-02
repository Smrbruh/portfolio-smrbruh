"use client";

import { useState, type ReactNode } from "react";
import { say, type Locale } from "@/lib/portfolio/locale";

export type FilterOption = { value: string; label: string };
export type CatalogRow = { id: string; term: string; category: string; kind?: string; content: ReactNode };

export function Filters({ items, options, locale, kindOptions, group = false }: {
  items: CatalogRow[];
  options: FilterOption[];
  locale: Locale;
  kindOptions?: FilterOption[];
  group?: boolean;
}) {
  const [category, setCategory] = useState("");
  const [kind, setKind] = useState("");
  const [query, setQuery] = useState("");
  const queryValue = query.toLocaleLowerCase(locale).trim();
  const visible = items.filter((item) => (!category || item.category === category) &&
    (!kind || item.kind === kind) && item.term.toLocaleLowerCase(locale).includes(queryValue));
  const any = say(["All", "Все", "Барлығы"], locale);
  const rows = (entries: CatalogRow[]) => <ul className="line-list">{entries.map((item) => <li key={item.id}>{item.content}</li>)}</ul>;

  return <>
    <div className="filters">
      <label>{say(["Search", "Поиск", "Іздеу"], locale)}
        <input value={query} onChange={(event) => setQuery(event.currentTarget.value)} type="search" />
      </label>
      <label>{group ? say(["Subject", "Предмет", "Пән"], locale) : say(["Category", "Категория", "Санат"], locale)}
        <select value={category} onChange={(event) => setCategory(event.currentTarget.value)}>
          <option value="">{any}</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      {kindOptions && <label>{say(["Format", "Формат", "Пішім"], locale)}
        <select value={kind} onChange={(event) => setKind(event.currentTarget.value)}>
          <option value="">{any}</option>{kindOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>}
    </div>
    <p className="sr-only" aria-live="polite">{visible.length} {say(["results","результатов","нәтиже"], locale)}</p>
    {visible.length === 0 ? <p className="empty-state">{say(["No matches. Try a different term or filter.", "Ничего не найдено. Измените запрос или фильтр.", "Нәтиже жоқ. Басқа сөз немесе сүзгі қолданып көріңіз."], locale)}</p> :
      group ? options.map(({value, label}) => {
        const groupItems = visible.filter((item) => item.category === value);
        return groupItems.length ? <section className="resource-group" key={value}><h2>{label}</h2>{rows(groupItems)}</section> : null;
      }) : rows(visible)}
  </>;
}
