"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navigation = [
  { href: "/", label: "Accueil", short: "Accueil", icon: "⌂" },
  { href: "/opportunites", label: "Opportunités", short: "Offres", icon: "✧" },
  { href: "/actualites", label: "Actualités", short: "Fil", icon: "◷" },
  { href: "/favoris", label: "Mes favoris", short: "Favoris", icon: "☆" },
  { href: "/profil", label: "Mon profil", short: "Profil", icon: "◎" },
];

export default function AppShell({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const current = navigation.find((item) => item.href === pathname) ?? navigation[0];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="INTELLIWATCH, accueil">
          <span className="brand-mark">i<span>·</span></span>
          <span className="brand-name">intelli<span>watch</span></span>
        </Link>
        <div className="workspace-label">VOTRE ESPACE DE VEILLE</div>
        <nav className="side-nav" aria-label="Navigation principale">
          {navigation.map((item) => {
            const active = pathname === item.href;
            return (
              <Link className={`nav-link ${active ? "active" : ""}`} href={item.href} key={item.href} aria-current={active ? "page" : undefined}>
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {active && <span className="nav-active-mark" aria-hidden="true">•</span>}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note-icon">✦</div>
          <p>Les bonnes pistes, au bon moment.</p>
          <span>Votre radar Data & IT à l’international.</span>
        </div>
        <Link className="profile-row" href="/profil">
          <div className="avatar">D</div>
          <div><strong>Mon espace</strong><span>Bachelor · Data & digital</span></div>
          <span className="profile-dots" aria-hidden="true">↗</span>
        </Link>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Mon espace <span>/</span> <strong>{current.label}</strong></div>
          <div className="topbar-right"><span className="demo-pill"><span /> RADAR PERSONNEL</span><span className="topbar-date">Data · Informatique · International</span></div>
        </header>
        <div className="route-content">{children}</div>
        <nav className="mobile-nav" aria-label="Navigation mobile">
          {navigation.map((item) => {
            const active = pathname === item.href;
            return <Link className={`mobile-nav-link ${active ? "active" : ""}`} href={item.href} key={item.href} aria-current={active ? "page" : undefined}>
              <span aria-hidden="true">{item.icon}</span><small>{item.short}</small>
            </Link>;
          })}
        </nav>
      </main>
    </div>
  );
}
