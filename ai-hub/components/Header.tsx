'use client';

import Link from 'next/link';
import { Brain, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed top-0 w-full z-40 glass-dark border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-3">
            <div className="p-2 rounded-lg gradient-neon">
              <Brain className="w-6 h-6 text-slate-950" />
            </div>
            <span className="text-xl font-bold text-transparent bg-clip-text gradient-neon hidden sm:inline">
              AI Hub
            </span>
          </Link>

          <nav className="hidden md:flex gap-8">
            <Link
              href="/"
              className="text-slate-300 hover:text-slate-100 transition-colors"
            >
              Explore
            </Link>
            <Link
              href="/compare"
              className="text-slate-300 hover:text-slate-100 transition-colors"
            >
              Compare
            </Link>
            <Link
              href="/guides"
              className="text-slate-300 hover:text-slate-100 transition-colors"
            >
              Guides
            </Link>
          </nav>

          <div className="hidden md:flex gap-4">
            <button className="px-6 py-2 rounded-lg glass hover:bg-white/20 text-slate-100 font-medium">
              Login
            </button>
            <button className="px-6 py-2 rounded-lg gradient-primary text-white font-medium hover:shadow-lg hover:shadow-blue-500/50">
              Sign Up
            </button>
          </div>

          <button
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link
              href="/"
              className="block px-4 py-2 rounded-lg hover:bg-slate-800"
            >
              Explore
            </Link>
            <Link
              href="/compare"
              className="block px-4 py-2 rounded-lg hover:bg-slate-800"
            >
              Compare
            </Link>
            <Link
              href="/guides"
              className="block px-4 py-2 rounded-lg hover:bg-slate-800"
            >
              Guides
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
