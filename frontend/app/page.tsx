"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import type { NewsItem } from "../lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const weekDayNames = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function fromDateKey(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function shiftDate(value: string, days: number): string {
  const date = fromDateKey(value);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

function capitalizedMonth(date: Date): string {
  const value = date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  return value.charAt(0).toLocaleUpperCase("fr-FR") + value.slice(1);
}

function dateRangeContains(item: NewsItem, date: string): boolean {
  return item.start_date <= date && item.end_date >= date;
}

export default function Home() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState(false);
  const [today] = useState(() => toDateKey(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/news`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("API indisponible");
        return response.json() as Promise<NewsItem[]>;
      })
      .then(setNews)
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setNewsError(true);
      })
      .finally(() => setNewsLoading(false));
    return () => controller.abort();
  }, []);

  const selectedNews = useMemo(
    () => news.filter((item) => dateRangeContains(item, selectedDate)),
    [news, selectedDate],
  );
  const featuredNews = news.find((item) => dateRangeContains(item, today));
  const weekDays = useMemo(() => {
    const date = fromDateKey(selectedDate);
    const mondayOffset = (date.getDay() + 6) % 7;
    const monday = shiftDate(selectedDate, -mondayOffset);
    return weekDayNames.map((label, index) => {
      const key = shiftDate(monday, index);
      return { label, key, date: fromDateKey(key) };
    });
  }, [selectedDate]);
  const monthCells = useMemo(() => {
    const firstDay = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 0).getDate();
    return [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => toDateKey(new Date(monthCursor.getFullYear(), monthCursor.getMonth(), index + 1))),
    ];
  }, [monthCursor]);

  function changeMonth(amount: number) {
    const next = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + amount, 1);
    setMonthCursor(next);
    setSelectedDate(toDateKey(next));
  }

  return (
    <div className="content-wrap dashboard-view" id="accueil">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> VOTRE RADAR · {fromDateKey(today).toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).toLocaleUpperCase("fr-FR")}</div>
              <h1>Bonjour, bienvenue dans votre <span>radar.</span></h1>
              <p className="welcome-subtitle">Votre radar international pour progresser en data, informatique et développement web.</p>
            </div>
            <button className="report-button" type="button" title="La programmation des rapports sera ajoutée dans une prochaine étape"><span>↗</span> Rapport quotidien <b>· bientôt</b></button>
          </section>

          <section className="headline-card" aria-labelledby="headline-title">
            <div className="headline-copy">
              <div className="headline-label"><span className="headline-live-dot" /> À LA UNE <span className="headline-separator">/</span> BÉNIN</div>
              {featuredNews ? <>
                <div className="headline-meta">{featuredNews.category} <span>·</span> {featuredNews.location}</div>
                <h2 id="headline-title">{featuredNews.title}</h2>
                <p>{featuredNews.summary}</p>
                <div className="headline-period"><span>◷</span> Du 18 au 20 novembre 2026 <i>·</i> Information vérifiée le 18 novembre</div>
                <a className="headline-source" href={featuredNews.source_url} target="_blank" rel="noreferrer">Lire le programme officiel <span>↗</span></a>
              </> : newsLoading ? <div className="headline-loading">Chargement de l’information du jour…</div> : <>
                <h2 id="headline-title">{newsError ? "L’information du jour est momentanément indisponible." : "Aucune information locale pour cette édition."}</h2>
                <p>{newsError ? "Vérifiez que l’API locale est démarrée." : "La veille locale sera enrichie au fil des prochaines étapes."}</p>
              </>}
            </div>
            <div className="headline-visual" aria-hidden="true">
              <div className="visual-sun" /><div className="visual-ring ring-a" /><div className="visual-ring ring-b" />
              <div className="visual-building"><span /><span /><span /><span /><span /></div>
              <div className="visual-orbit-icon">✦</div><div className="visual-city-label">COTONOU · 06°22′N</div>
            </div>
            <div className="headline-source-note">SOURCE : {featuredNews?.source_name ?? "VEILLE INTELLIWATCH"}</div>
          </section>

          <section className="profile-radar" aria-labelledby="profile-radar-title">
            <div className="profile-radar-heading"><div><div className="eyebrow section-eyebrow">VOTRE PROFIL DE VEILLE</div><h2 id="profile-radar-title">Bachelor 1 · Digitalisation & sciences des données</h2></div><span className="profile-radar-region">INTERNATIONAL</span></div>
            <p>Priorité aux stages étudiants, projets pratiques, hackathons, formations et postes débutants en data ou informatique. Les annonces en anglais seront conservées avec une synthèse en français.</p>
            <div className="profile-skill-list"><span>SQL · en cours</span><span>R / RStudio · en cours</span><span>Python · en cours</span><span>Développement web avec IA</span><span>Anglais · apprentissage</span></div>
          </section>

          <section className="quick-links" aria-label="Accès rapide">
            <Link className="quick-link-card" href="/opportunites"><span className="quick-link-icon lavender">✧</span><span><strong>Explorer les opportunités</strong><small>Bourses, projets et formations</small></span><b>→</b></Link>
            <Link className="quick-link-card" href="/actualites"><span className="quick-link-icon peach">◷</span><span><strong>Ouvrir le calendrier</strong><small>Actualités par jour ou par mois</small></span><b>→</b></Link>
            <Link className="quick-link-card" href="/favoris"><span className="quick-link-icon mint">☆</span><span><strong>Retrouver mes favoris</strong><small>Les pistes enregistrées</small></span><b>→</b></Link>
          </section>

          <section className="news-navigation" aria-labelledby="news-navigation-title">
            <div className="section-heading news-section-heading"><div><div className="eyebrow section-eyebrow">VOTRE FIL D’ACTUALITÉ</div><h2 id="news-navigation-title">La semaine, puis le mois <span className="archive-caption">· naviguez par date</span></h2></div><span className="verified-count">{news.length} info sourcée</span></div>
            <div className="news-navigation-grid">
              <div className="week-panel">
                <div className="panel-heading"><div><span className="panel-kicker">VUE HEBDOMADAIRE</span><strong>Semaine du {weekDays[0].date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</strong></div><span className="panel-week-count">{weekDays.reduce((total, day) => total + news.filter((item) => dateRangeContains(item, day.key)).length, 0)} signal(s)</span></div>
                <div className="week-strip">{weekDays.map((day) => {
                  const count = news.filter((item) => dateRangeContains(item, day.key)).length;
                  return <button key={day.key} className={`week-day ${selectedDate === day.key ? "selected" : ""} ${today === day.key ? "is-today" : ""}`} type="button" onClick={() => setSelectedDate(day.key)} aria-pressed={selectedDate === day.key}>
                    <span className="week-day-name">{day.label}</span><strong>{day.date.getDate()}</strong><span className={`week-day-count ${count ? "has-news" : ""}`}>{count ? `${count} info` : "—"}</span>
                  </button>;
                })}</div>
                <div className="selected-day-feed">
                  <div className="feed-date"><span className="feed-date-mark" />{selectedDate === today ? "AUJOURD’HUI" : fromDateKey(selectedDate).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).toLocaleUpperCase("fr-FR")}</div>
                  {newsLoading ? <p className="feed-empty">Chargement du fil…</p> : selectedNews.length ? selectedNews.map((item) => <article className="feed-item" key={item.id}>
                    <span className="feed-item-time">ÉVÉNEMENT<br /><strong>18—20 NOV.</strong></span><div><h3>{item.title}</h3><p>{item.location} <span>·</span> {item.source_name}</p></div><a href={item.source_url} target="_blank" rel="noreferrer" aria-label={`Ouvrir la source : ${item.source_name}`}>↗</a>
                  </article>) : <p className="feed-empty">Aucune information sourcée pour cette date. Choisissez un autre jour.</p>}
                </div>
              </div>

              <div className="month-panel">
                <div className="panel-heading month-panel-heading"><div><span className="panel-kicker">ARCHIVES</span><strong>{capitalizedMonth(monthCursor)}</strong></div><div className="month-controls"><button type="button" onClick={() => changeMonth(-1)} aria-label="Mois précédent">‹</button><button type="button" onClick={() => changeMonth(1)} aria-label="Mois suivant">›</button></div></div>
                <div className="month-calendar" role="grid" aria-label={`Calendrier ${capitalizedMonth(monthCursor)}`}>
                  {weekDayNames.map((day) => <span className="calendar-weekday" key={day}>{day.slice(0, 1)}</span>)}
                  {monthCells.map((day, index) => day ? <button key={day} className={`calendar-day ${day === selectedDate ? "selected" : ""} ${day === today ? "today" : ""} ${news.some((item) => dateRangeContains(item, day)) ? "has-news" : ""}`} type="button" onClick={() => setSelectedDate(day)} aria-label={`${fromDateKey(day).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}${news.some((item) => dateRangeContains(item, day)) ? ", information disponible" : ", aucune information"}`} aria-pressed={day === selectedDate}>{fromDateKey(day).getDate()}{news.some((item) => dateRangeContains(item, day)) && <i />}</button> : <span key={`blank-${index}`} className="calendar-blank" />)}
                </div>
                <div className="calendar-legend"><span><i className="legend-today" /> Aujourd’hui</span><span><i className="legend-news" /> Info disponible</span></div>
                <p className="archive-note">Les jours sans marqueur n’ont pas encore d’information collectée.</p>
              </div>
            </div>
          </section>

          <section className="stats-grid" aria-label="Résumé de la veille">
            <article className="stat-card"><div className="stat-top"><span>Recherche internet</span><span className="stat-icon lavender">✧</span></div><strong>LIVE</strong><small>Recherche à la demande</small></article>
            <article className="stat-card"><div className="stat-top"><span>Résultats préchargés</span><span className="stat-icon peach">⌘</span></div><strong>NON</strong><small>Chaque recherche part du web</small></article>
            <article className="stat-card"><div className="stat-top"><span>Fiches sourcées</span><span className="stat-icon mint">◎</span></div><strong>01</strong><small>Programme officiel · Bénin</small></article>
            <article className="status-card"><div className="status-heading"><span className="status-dot" /> API locale</div><strong>{newsError ? "Hors ligne" : newsLoading ? "Connexion…" : "Connectée"}</strong><small>{newsError ? "Démarrez le backend FastAPI" : "Votre veille locale est prête"}</small><span className="status-wave">⌁</span></article>
          </section>

          <footer className="page-footer"><span>INTELLIWATCH <b>·</b> Votre veille personnelle</span><span>Une première base locale, en construction.</span></footer>
    </div>
  );
}





