import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import AppShell from "../components/app-shell";

export const metadata: Metadata = {
  title: "INTELLIWATCH — Votre veille",
  description: "Repérez et suivez les opportunités qui font avancer vos projets.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr">
      <body><AppShell>{children}</AppShell></body>
    </html>
  );
}
