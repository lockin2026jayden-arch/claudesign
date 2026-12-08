import type { Metadata } from 'next';
import { HEAD_SCRIPT } from '../lib/tier';
import './globals.css';

export const metadata: Metadata = {
  title: 'Product (placeholder)',
  description: 'Placeholder: what it does, for whom, in one sentence.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The head script sets data-theme and data-tier before paint, so the server markup cannot match: expected.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Zodiak and General Sans are Fontshare faces (not on Google Fonts); self-host them for production. */}
        <link href="https://api.fontshare.com/v2/css?f[]=zodiak@400,500&f[]=general-sans@400,500&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Martian+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
