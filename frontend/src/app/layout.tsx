import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/common/Navbar';

export const metadata: Metadata = {
  title: 'Bets Analytics - Resultados Deportivos y Odds',
  description: 'Resultados deportivos en vivo, odds y análisis de apuestas',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen text-gray-900 antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
