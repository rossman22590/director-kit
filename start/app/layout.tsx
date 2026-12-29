import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'Director Start', description: 'A small app that makes videos and pictures with your own Director API.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
