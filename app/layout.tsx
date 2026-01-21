import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'HQ',
  description: 'Geodesic HQ workspace'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink text-slate-100">
        {children}
      </body>
    </html>
  );
}
