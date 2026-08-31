import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyHub AI — Your AI-Powered Study Companion",
  description:
    "Summarize notes, generate flashcards, ask questions about your material, and get data-backed placement advice — all in one place.",
  keywords: ["study", "AI", "flashcards", "notes", "placement", "students"],
  authors: [{ name: "StudyHub AI" }],
  openGraph: {
    title: "StudyHub AI",
    description: "Your AI-Powered Study Companion",
    type: "website",
  },
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-animated min-h-screen">
        {children}
      </body>
    </html>
  );
}
