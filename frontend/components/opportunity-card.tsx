"use client";

import { useFavorites } from "../lib/use-favorites";
import type { Opportunity } from "../lib/types";

const categoryIcons: Record<string, string> = { Bourse: "✳", Formation: "▤", Hackathon: "⌘", Concours: "◇", Événement: "◷" };

export default function OpportunityCard({ item }: Readonly<{ item: Opportunity }>) {
  const { favoriteIds, toggleFavorite } = useFavorites();
  const saved = favoriteIds.includes(item.id);

  return (
    <article className={`opportunity-card ${item.is_demo ? "" : "verified-opportunity"}`}>
      <div className="card-topline">
        <span className="category-icon category-0" aria-hidden="true">{categoryIcons[item.category] ?? "✦"}</span>
        <span className={item.is_demo ? "demo-tag" : "verified-tag"}>{item.is_demo ? "EXEMPLE" : "SOURCE OFFICIELLE"}</span>
        {!item.is_demo && item.fit_label && <span className="fit-tag">{item.fit_label}</span>}
        <button className={`save-button ${saved ? "saved" : ""}`} type="button" onClick={() => toggleFavorite(item.id)} aria-label={saved ? `Retirer ${item.title} des favoris` : `Ajouter ${item.title} aux favoris`} aria-pressed={saved} title={saved ? "Retirer des favoris" : "Ajouter aux favoris"}>{saved ? "★" : "☆"}</button>
      </div>
      <div className="card-category">{item.category}<span>·</span>{item.location}</div>
      <h3>{item.title}</h3>
      <p className="card-organization">{item.organization}</p>
      <p className="card-summary">{item.summary}</p>
      {item.audience && <p className="opportunity-audience"><strong>Public :</strong> {item.audience}</p>}
      {item.eligibility && <p className="opportunity-eligibility"><strong>À vérifier :</strong> {item.eligibility}</p>}
      {item.status_note && <p className="opportunity-status-note">{item.status_note}</p>}
      <div className="card-footer">
        <span className="deadline-label"><span>◷</span> {item.deadline}</span>
        {item.source_url ? <a className="card-source" href={item.source_url} target="_blank" rel="noreferrer">{item.source_name ?? "Source officielle"} ↗</a> : <span className="card-arrow">↗</span>}
      </div>
      {item.checked_on && <div className="checked-date">Vérifié le {new Date(`${item.checked_on}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</div>}
    </article>
  );
}
