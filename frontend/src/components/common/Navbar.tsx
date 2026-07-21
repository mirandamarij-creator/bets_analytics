'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const leagues = [
  { abbr: 'EPL', name: 'Premier League' },
  { abbr: 'La Liga', name: 'La Liga' },
  { abbr: 'Serie A', name: 'Serie A' },
  { abbr: 'UCL', name: 'Champions League' },
];

export default function Navbar() {
  const pathname = usePathname();
  const isDetail = pathname.startsWith('/events/');

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200/60">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <span className="font-bold text-lg bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
            Bets Analytics
          </span>
          <span className="text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
            Fútbol
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className={`btn-ghost flex items-center gap-1.5 ${!isDetail ? 'text-emerald-600 bg-emerald-50/50' : ''}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Marcadores
          </Link>

          <div className="flex items-center gap-2 ml-2 pl-2 border-l border-gray-200">
            {leagues.map((l) => (
              <Link
                key={l.abbr}
                href={`/?league=${l.abbr}`}
                className="text-xs font-semibold px-2 py-1 rounded-md bg-gray-100 text-gray-500 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
              >
                {l.abbr}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
