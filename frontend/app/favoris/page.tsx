"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { LiveSearchResponse } from "../../lib/types";

export default function FavoritesPage() {
  const [saved, setSaved] = useState<LiveSearchResponse[]>([]);
  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem("intelliwatch-saved-searches") ?? "[]") as LiveSearchResponse[]); } catch { setSaved([]); }
  }, []);
  function remove(item: LiveSearchResponse) {
    const next = saved.filter((entry) => entry.searched_at !== item.searched_at);
    setSaved(next); localStorage.setItem("intelliwatch-saved-searches", JSON.stringify(next));
  }
  return <div className="content-wrap route-page">
    <section className="page-intro"><div className="eyebrow"><span className="eyebrow-line" /> TA LISTE PERSONNELLE</div><h1>Les recherches à <span>garder.</span></h1><p>Enregistre une réponse de recherche pour retrouver ses pistes et ses sources dans ce navigateur.</p></section>
    {saved.length ? <div className="saved-search-list">{saved.map((item) => <article className="saved-search-card" key={item.searched_at}><div className="saved-search-heading"><div><span className="panel-kicker">{new Date(item.searched_at).toLocaleString("fr-FR")}</span><h2>{item.query}</h2></div><button className="secondary-button" type="button" onClick={() => remove(item)}>Retirer</button></div><p>{item.answer.slice(0, 700)}{item.answer.length > 700 ? "…" : ""}</p><div className="saved-citation-links">{item.citations.slice(0, 5).map((citation) => <a key={citation.url} href={citation.url} target="_blank" rel="noreferrer">{citation.title ?? citation.url} ↗</a>)}</div></article>)}</div> : <div className="empty-state favorite-empty"><div className="empty-icon">☆</div><h3>Aucune recherche enregistrée.</h3><p>Lance une recherche puis utilise « Enregistrer » pour garder la réponse et ses sources.</p><Link className="primary-link" href="/opportunites">Lancer une recherche <span>→</span></Link></div>}
    <p className="local-storage-note">Les recherches sont conservées dans ce navigateur uniquement; elles ne sont pas synchronisées.</p>
  </div>;
}
