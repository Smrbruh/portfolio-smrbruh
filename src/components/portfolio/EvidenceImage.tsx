"use client";

import Image from "next/image";
import { useRef } from "react";
import { say, type Locale } from "@/lib/portfolio/locale";

export function EvidenceImage({ src, alt, width, height, source, locale }: {
  src: string; alt: string; width: number; height: number; source: string; locale: Locale;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <figure className="evidence-image">
    <button type="button" onClick={() => dialog.current?.showModal()} aria-label={say(["Enlarge screenshot","Увеличить снимок","Скриншотты үлкейту"], locale)}>
      <Image src={src} width={width} height={height} alt={alt} sizes="(max-width: 740px) 100vw, 780px" />
      <span aria-hidden="true">+</span>
    </button>
    <figcaption><a href={source}>{say(["Repository image", "Изображение из репозитория", "Репозиторийдегі сурет"], locale)} <span aria-hidden="true">↗</span></a></figcaption>
    <dialog ref={dialog} aria-label={alt} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <form method="dialog"><button type="submit" autoFocus>{say(["Close","Закрыть","Жабу"], locale)} <span aria-hidden="true">×</span></button></form>
      <Image src={src} width={width} height={height} alt={alt} sizes="100vw" />
    </dialog>
  </figure>;
}
