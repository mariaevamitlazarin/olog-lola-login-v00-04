import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ologbon | Lola Login Prototype",
  description: "Protótipo de login desktop da Ologbon com a avatar Lola e vídeo de introdução.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
