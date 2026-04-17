import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ATC Visual Assist",
  description:
    "Prototype cockpit-style visual confirmation tool for ATC ground instructions. Advisory only.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
