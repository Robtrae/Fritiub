'use client';

import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export const Navbar = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0f0f0f]/95 backdrop-blur-sm border-b border-gray-800 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2" onClick={() => setQuery('')}>
          <div className="bg-red-600 text-white font-bold p-1 rounded">FT</div>
          <span className="text-xl font-bold tracking-tight hidden sm:block">Fritiub</span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-2xl flex items-center">
          <div className="flex w-full relative">
            <input
              type="text"
              placeholder="Search"
              className="w-full bg-[#121212] border border-gray-700 rounded-l-full py-2 px-4 focus:outline-none focus:border-blue-500 transition-colors text-white"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="submit"
              className="bg-[#222] border border-l-0 border-gray-700 rounded-r-full px-5 hover:bg-[#333] transition-colors"
            >
              <Search className="text-gray-400" size={20} />
            </button>
          </div>
        </form>

        <div className="w-8 sm:w-20" /> {/* Spacer/Profile placeholder */}
      </div>
    </nav>
  );
};
