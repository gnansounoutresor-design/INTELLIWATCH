"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { LiveSearchResponse } from "../../lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const categories = ["Toutes les catégories", "Emplois et stages", "Bourses et formations", "Hackathons et concours", "Événements et activités", "Publications et organisations"];

export default function OpportunitiesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [modelName, setModelName] = useState("qwen3:4b");
  const [result, setResult] = useState<LiveSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/search/status`)
      .then((response) => response.json())
      .then((data: { configured: boolean; ai_available: boolean; model: string }) => {
        setConfigured(data.configured);
        setAiAvailable(data.ai_available);
        setModelName(data.model);
      })
      .catch(() => setConfigured(false));
  }, []);

  async function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim().length < 3) { setError("Décris ta recherche avec au moins 3 caractères."); return; }
    setLoading(true); setError(""); setResult(null); setSaved(false);
    try {
      const response = await fetch(`${API_URL}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim(), category }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail ?? "La recherche a échoué.");
      setResult(data as LiveSearchResponse);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossible de joindre la recherche locale.");
    } finally { setLoading(false); }
  }

  function saveSearch() {
    if (!result) return;
    const current = JSON.parse(localStorage.getItem("intelliwatch-saved-searches") ?? "[]") as LiveSearchResponse[];
    const next = [result, ...current.filter((item) => item.searched_at !== result.searched_at)].slice(0, 30);
    localStorage.setItem("intelliwatch-saved-searches", JSON.stringify(next));
    setSaved(true);
  }

  return <div className="content-wrap route-page">
    <section className="page-intro">
      <div className="eyebrow"><span className="eyebrow-line" /> RECHERCHE WEB EN DIRECT</div>
      <h1>Explore le web, <span>à ta façon.</span></h1>
      <p>Chaque recherche interroge le web public en direct. Rien n’est affiché avant ta demande et les catégories orientent la recherche sans la restreindre à une liste existante.</p>
      <div className="intro-actions"><Link className="primary-link" href="/profil">Voir mon profil de veille <span>→</span></Link><span className="count-pill">Web public · international</span></div>
    </section>

    <section className="listing-panel live-search-panel" aria-labelledby="listing-title">
      <div className="listing-heading"><div><span className="panel-kicker">INTELLIWATCH RECHERCHE</span><h2 id="listing-title">Que veux-tu trouver ?</h2></div><span className="results-count">Aucun résultat préchargé</span></div>
      <form className="live-search-form" onSubmit={submitSearch}>
        <label htmlFor="live-query">Ta consigne de recherche</label>
        <textarea id="live-query" value={query} onChange={(event) => setQuery(event.target.value)} rows={4} maxLength={600} placeholder="Ex. Trouve des stages à distance en analyse de données accessibles à un étudiant béninois en L1, avec Python ou SQL, encore ouverts aux candidatures." />
        <div className="live-search-options">
          <label className="live-category-label">Orienter la recherche<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
          <div className="local-stack-status"><span className={configured ? "service-ready" : "service-offline"} />Recherche web : {configured ? "SearXNG prêt" : "SearXNG arrêté"}<br /><span className={aiAvailable ? "service-ready" : "service-optional"} />Synthèse IA : {aiAvailable ? `${modelName} prêt` : "Ollama optionnel, indisponible"}</div>
        </div>
        <div className="live-search-submit"><small>Le profil Data/IT et le Bénin sont pris en compte par défaut, sans exclure les autres sujets.</small><button className="primary-link" type="submit" disabled={loading}>{loading ? "Recherche en cours…" : "⌕  Lancer la recherche"}</button></div>
      </form>
      {configured === false && <div className="search-setup-note"><strong>SearXNG n’est pas encore démarré.</strong><p>Lance le moteur de recherche local avec Docker Compose en suivant le README. Aucun compte ni clé API n’est requis.</p></div>}
      {configured && !aiAvailable && <div className="search-setup-note optional-ai-note"><strong>La synthèse IA locale est en veille.</strong><p>La recherche renverra quand même les résultats et leurs liens. Démarre Ollama et installe le modèle {modelName} pour obtenir une synthèse IA.</p></div>}
      {error && <div className="search-error" role="alert"><strong>Recherche non terminée</strong><p>{error}</p></div>}
      {loading && <div className="loading-state"><span className="loading-spinner" /> Recherche sur le web public et vérification des sources…</div>}
      {result && <section className="live-result" aria-live="polite">
        <div className="live-result-top"><div><span className="panel-kicker">RÉSULTAT DU {new Date(result.searched_at).toLocaleString("fr-FR")}</span><h2>{result.query}</h2></div><button className={`secondary-button ${saved ? "saved" : ""}`} type="button" onClick={saveSearch}>{saved ? "✓ Enregistré" : "☆ Enregistrer"}</button></div>
        <article className="live-answer">{result.answer}</article>
        {result.citations.length > 0 && <div className="citation-list"><h3>Sources consultées</h3>{result.citations.map((citation) => <a key={`${citation.number}-${citation.url}`} className="citation-card" href={citation.url} target="_blank" rel="noreferrer"><span className="citation-number">{citation.number}</span><span><strong>{citation.title ?? citation.url}</strong><small>{citation.snippet}</small><em>{citation.url}</em></span><b>↗</b></a>)}</div>}
        <p className="search-usage-note">{result.ai_synthesized ? `Synthèse réalisée localement par ${modelName}.` : "Résultats affichés directement depuis SearXNG; la synthèse IA locale n’était pas disponible."} Les pages consultées sont publiques; vérifie les critères et échéances auprès des organismes.<br />Limites locales : {result.quota.used_today}/{result.quota.daily_limit} aujourd’hui · {result.quota.used_this_month}/{result.quota.monthly_limit} ce mois-ci.</p>
        {result.usage && <details className="provider-usage"><summary>Détails du modèle local</summary><pre>{JSON.stringify(result.usage, null, 2)}</pre></details>}
      </section>}
    </section>
  </div>;
}
