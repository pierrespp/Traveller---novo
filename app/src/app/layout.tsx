import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Traveller MgT2e - Criação de Personagem",
  description: "Sistema de Fichas Digitais para Mongoose Traveller 2ª Edição",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} ${jetbrainsMono.variable}`}>
        <div className="app-container">
          <header className="header">
            <h1>Traveller <span style={{ color: "var(--accent)" }}>MgT2e</span></h1>
            <nav>
              <a href="/">Início</a>
            </nav>
          </header>
          <main style={{ flex: 1 }}>
            {children}
          </main>
          <footer style={{ marginTop: "2rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.875rem", borderTop: "1px solid var(--border-color)", paddingTop: "1rem" }}>
            <p>Terminal de Criação de Viajantes // Imperial Data Network</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
