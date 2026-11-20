"use client";

import { useEffect, useMemo, useState } from "react";
import type { NewsItem } from "../../lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const weekdays = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const fromKey = (key: string) => { const [year, month, day] = key.split("-").map(Number); return new Date(year, month - 1, day); };
const shift = (key: string, days: number) => { const date = fromKey(key); date.setDate(date.getDate() + days); return dateKey(date); };
const monthTitle = (date: Date) => date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

export default function NewsPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [today] = useState(() => dateKey(new Date()));
  const [selected, setSelected] = useState(() => dateKey(new Date()));
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1); });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/news`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("API indisponible"); return response.json() as Promise<NewsItem[]>; })
      .then(setItems)
      .catch((reason: unknown) => { if (reason instanceof Error && reason.name === "AbortError") return; setError(true); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const week = useMemo(() => {
    const mondayOffset = (fromKey(selected).getDay() + 6) % 7;
    const monday = shift(selected, -mondayOffset);
    return weekdays.map((label, index) => ({ label, key: shift(monday, index), date: fromKey(shift(monday, index)) }));
  }, [selected]);
  const calendar = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const blanks = (first.getDay() + 6) % 7;
    const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array.from({ length: blanks }, () => null), ...Array.from({ length }, (_, index) => dateKey(new Date(month.getFullYear(), month.getMonth(), index + 1)))];
  }, [month]);
  const selectedItems = items.filter((item) => item.start_date <= selected && item.end_date >= selected);

  function shiftMonth(amount: number) {
    const next = new Date(month.getFullYear(), month.getMonth() + amount, 1);
    setMonth(next);
    setSelected(dateKey(next));
  }

  return <div className="content-wrap route-page">
    <section className="page-intro">
      <div className="eyebrow"><span className="eyebrow-line" /> ACTUALITÉS & ACTIVITÉS</div>
      <h1>Garde le fil, <span>sans te perdre.</span></h1>
      <p>Parcours les informations par jour, semaine ou mois. Les événements sont reliés à leur source.</p>
    </section>

    <section className="listing-panel news-page-panel">
      <div className="listing-heading"><div><span className="panel-kicker">FIL D’ACTUALITÉ</span><h2>La semaine</h2></div><span className="results-count">{items.length} source{items.length > 1 ? "s" : ""}</span></div>
      <div className="week-strip news-week-strip">{week.map((day) => {
        const count = items.filter((item) => item.start_date <= day.key && item.end_date >= day.key).length;
        return <button type="button" key={day.key} className={`week-day ${selected === day.key ? "selected" : ""} ${today === day.key ? "is-today" : ""}`} onClick={() => setSelected(day.key)} aria-pressed={selected === day.key}>
          <span className="week-day-name">{day.label}</span><strong>{day.date.getDate()}</strong><span className={`week-day-count ${count ? "has-news" : ""}`}>{count ? `${count} info` : "—"}</span>
        </button>;
      })}</div>

      <div className="news-date-result"><div className="feed-date"><span className="feed-date-mark" />{selected === today ? "AUJOURD’HUI" : fromKey(selected).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).toLocaleUpperCase("fr-FR")}</div>
        {loading ? <div className="loading-state"><span className="loading-spinner" /> Chargement du fil…</div> : error ? <div className="empty-state"><h3>Les actualités ne sont pas disponibles.</h3><p>Vérifie que l’API locale est démarrée.</p></div> : selectedItems.length ? <div className="news-card-grid">{selectedItems.map((item) => <article className="news-card" key={item.id}>
          <div className="news-card-top"><span className="news-card-category">{item.category}</span><span className="news-card-place">{item.location}</span></div>
          <h3>{item.title}</h3><p>{item.summary}</p>
          <div className="news-card-source"><span>{item.source_name}<small>{item.source_note}</small></span><a href={item.source_url} target="_blank" rel="noreferrer" aria-label={`Lire la source ${item.source_name}`}>Lire la source ↗</a></div>
        </article>)}</div> : <div className="empty-state"><div className="empty-icon">◷</div><h3>Rien de publié pour cette date.</h3><p>Choisis un autre jour ou consulte le calendrier du mois.</p></div>}
      </div>
    </section>

    <section className="listing-panel archive-panel">
      <div className="listing-heading"><div><span className="panel-kicker">NAVIGATION PAR DATE</span><h2>{monthTitle(month)}</h2></div><div className="month-controls"><button type="button" onClick={() => shiftMonth(-1)} aria-label="Mois précédent">‹</button><button type="button" onClick={() => shiftMonth(1)} aria-label="Mois suivant">›</button></div></div>
      <div className="archive-calendar" role="grid" aria-label={`Calendrier ${monthTitle(month)}`}>
        {weekdays.map((day) => <span className="calendar-weekday" key={day}>{day.slice(0, 1)}</span>)}
        {calendar.map((day, index) => day ? <button key={day} type="button" className={`calendar-day ${day === selected ? "selected" : ""} ${day === today ? "today" : ""} ${items.some((item) => item.start_date <= day && item.end_date >= day) ? "has-news" : ""}`} onClick={() => setSelected(day)} aria-pressed={day === selected} aria-label={fromKey(day).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}>{fromKey(day).getDate()}{items.some((item) => item.start_date <= day && item.end_date >= day) && <i />}</button> : <span key={`blank-${index}`} className="calendar-blank" />)}
      </div>
      <div className="calendar-legend"><span><i className="legend-today" /> Aujourd’hui</span><span><i className="legend-news" /> Information disponible</span></div>
    </section>
  </div>;
}
