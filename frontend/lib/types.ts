export type LiveCitation = {
  number: number;
  url: string;
  snippet: string;
  title?: string | null;
  favicon?: string | null;
};

export type LiveSearchResponse = {
  query: string;
  answer: string;
  citations: LiveCitation[];
  usage?: Record<string, unknown> | null;
  quota: {
    used_today: number;
    daily_limit: number;
    used_this_month: number;
    monthly_limit: number;
  };
  searched_at: string;
  ai_synthesized: boolean;
};

export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  category: string;
  location: string;
  start_date: string;
  end_date: string;
  source_name: string;
  source_url: string;
  source_note: string;
};

// Maintenu pour le composant de carte historique, hors du parcours de recherche live.
export type Opportunity = {
  id: string;
  title: string;
  organization: string;
  category: string;
  location: string;
  deadline: string;
  summary: string;
  is_demo: boolean;
  audience?: string | null;
  eligibility?: string | null;
  status_note?: string | null;
  fit_label?: string | null;
  source_name?: string | null;
  source_url?: string | null;
  checked_on?: string | null;
};
