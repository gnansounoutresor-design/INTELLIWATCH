import Link from "next/link";

const skills = [
  { name: "SQL", status: "En cours d’apprentissage", icon: "▦" },
  { name: "R et RStudio", status: "En cours d’apprentissage", icon: "◌" },
  { name: "Python", status: "En cours d’apprentissage", icon: "⌘" },
  { name: "Développement web avec IA", status: "En cours de pratique", icon: "〈/〉" },
  { name: "Anglais", status: "En apprentissage", icon: "A" },
];

export default function ProfilePage() {
  return <div className="content-wrap route-page">
    <section className="page-intro">
      <div className="eyebrow"><span className="eyebrow-line" /> TON POINT DE DÉPART</div>
      <h1>Un radar adapté à <span>ton parcours.</span></h1>
      <p>Le profil sert à prioriser les pistes de veille, pas à fermer des portes. Tu pourras l’affiner au fil de tes études et de tes projets.</p>
    </section>

    <section className="profile-summary-card">
      <div className="profile-avatar-large">D</div>
      <div><span className="panel-kicker">FORMATION ACTUELLE</span><h2>1re année de Bachelor</h2><p>Digitalisation et sciences des données</p></div>
      <span className="profile-radar-region">BÉNIN · OUVERT À L’INTERNATIONAL</span>
    </section>

    <section className="listing-panel profile-skills-panel">
      <div className="listing-heading"><div><span className="panel-kicker">COMPÉTENCES</span><h2>Ce que tu développes</h2></div><span className="results-count">5 domaines</span></div>
      <div className="profile-skills-grid">{skills.map((skill) => <article className="profile-skill-card" key={skill.name}><span className="profile-skill-icon">{skill.icon}</span><div><h3>{skill.name}</h3><p>{skill.status}</p></div><span className="skill-state-dot" /></article>)}</div>
    </section>

    <section className="profile-preferences-grid">
      <article className="preference-card"><span className="panel-kicker">OPPORTUNITÉS À PRIVILÉGIER</span><h2>Apprendre en faisant</h2><p>Stages étudiants, projets pratiques, hackathons, concours, formations et postes débutants en Data/IT.</p></article>
      <article className="preference-card"><span className="panel-kicker">LANGUES & MOBILITÉ</span><h2>International, à ton rythme</h2><p>Les annonces en anglais t’intéressent. Le français reste la langue de navigation; les résumés et explications anglaises pourront t’aider à progresser.</p></article>
    </section>

    <div className="profile-next-step"><div><strong>Ta recherche évoluera avec tes compétences.</strong><span>Ajoute plus tard tes projets, tes domaines préférés et les pays qui t’intéressent.</span></div><Link className="primary-link" href="/opportunites">Voir les opportunités <span>→</span></Link></div>
  </div>;
}
