import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Axiom Feed — Personalized AI Content Intelligence',
  description: 'Your AI-powered personalized content feed. Discover, read, and learn from the best content across the web, ranked by your unique interests.',
  keywords: ['AI', 'content feed', 'personalized', 'RSS', 'reading', 'news'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
