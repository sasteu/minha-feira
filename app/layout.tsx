import './shopping.css';
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Minha Feira · Cardápio e preços em Cascavel",
  description: "Planeje suas refeições por pessoas, dias, preferências e orçamento com preços de mercados de Cascavel.",
  icons: {
    icon: "/favicon.svg?v=2",
    shortcut: "/favicon.svg?v=2",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
