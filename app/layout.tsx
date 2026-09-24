import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NEXO | Rede Rubens",
    template: "%s | NEXO | Rede Rubens",
  },
  description: "Sistema de gestão e decisão para unidades.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body className="bg-canvas text-ink min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
