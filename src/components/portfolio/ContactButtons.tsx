"use client";

import { useState } from "react";
import { identity, say, type Locale } from "@/lib/portfolio/locale";

export function CopyEmail({ locale }: { locale: Locale }) {
  const [message, setMessage] = useState("");
  return <div className="copy-control">
    <button type="button" className="plain-button" onClick={async () => {
      try {
        await navigator.clipboard.writeText(identity.email);
        setMessage(say(["Email copied.","Адрес скопирован.","Мекенжай көшірілді."], locale));
      } catch {
        setMessage(say(["Select the email address and copy it manually.","Выделите адрес и скопируйте его вручную.","Мекенжайды таңдап, қолмен көшіріңіз."], locale));
      }
    }}>{say(["Copy email","Скопировать адрес","Мекенжайды көшіру"], locale)}</button>
    <span role="status">{message}</span>
  </div>;
}

export function PrintCv({ locale }: { locale: Locale }) {
  return <button type="button" className="plain-button print-button" onClick={() => window.print()}>{say(["Print / save as PDF","Печать / сохранить PDF","Басып шығару / PDF сақтау"], locale)}</button>;
}
