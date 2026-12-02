import { say, type Locale, type Text } from "@/lib/portfolio/locale";
import { repository } from "@/lib/portfolio/work";

const rows = [
  ["Dense only","21/30","0.4222","0.5722"],
  ["BM25 + expansion","24/30","0.5078","0.7222"],
  ["Hybrid RRF, no expansion","20/30","0.4361","0.5250"],
  ["Hybrid RRF","26/30","0.5217","0.6222"],
  ["Temporal hybrid RRF","26/30","0.4939","0.7000"],
] as const;
const labels: Text[] = [
  ["Archived baseline","Архивная конфигурация","Мұрағат конфигурациясы"],
  ["Hits at 4","Попадания в 4","Үздік 4-тегі табу"],
];

export function RetrievalEvidence({ locale }: { locale: Locale }) {
  return <>
    <div className="table-scroll">
      <table className="metrics-table">
        <caption>{say(["Archived retrieval metrics, 30 synthetic queries","Архивные метрики поиска, 30 синтетических запросов","Мұрағаттағы іздеу метрикасы, 30 синтетикалық сұрау"],locale)}</caption>
        <thead><tr>{labels.map(label => <th key={label[0]} scope="col">{say(label,locale)}</th>)}<th scope="col">Recall@4</th><th scope="col">MRR@4</th></tr></thead>
        <tbody>{rows.map(([name, ...metrics]) => <tr key={name}><th scope="row" lang="en">{name}</th>{metrics.map(metric => <td key={metric}>{metric}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p>{say([
      "Temporal fusion tied Hybrid RRF on hits while raising first-hit rank (MRR) and lowering mean recall. The inputs came from one segmented Russian lecture. RU/EN examples were tuning data, and the ten Kazakh examples were held out.",
      "Временное объединение совпало с Hybrid RRF по попаданиям, улучшило ранг первого попадания (MRR) и снизило среднюю полноту. Данные получены из одной русскоязычной лекции. Примеры RU/EN служили для настройки, десять примеров KK были отложены.",
      "Уақыттық біріктіру Hybrid RRF-пен табу саны бойынша тең болды, алғашқы табу рангі (MRR) өсті, орташа толықтық азайды. Дерек бір орысша дәрістен алынды. RU/EN мысалдары баптауға, он KK мысалы бөлек сынаққа қолданылды.",
    ],locale)} <a href={repository("KSBC-RAG") + "/blob/main/results/metrics.json"}>{say(["Raw metrics","Исходные метрики","Бастапқы метрика"],locale)}</a></p>
  </>;
}
