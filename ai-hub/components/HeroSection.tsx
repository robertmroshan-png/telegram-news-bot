'use client';

import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';

export default function HeroSection() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20 relative z-10">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
            <span className="text-transparent bg-clip-text gradient-neon">
              Discover
            </span>
            {' '}the Best{' '}
            <span className="text-transparent bg-clip-text gradient-neon">
              AI Models
            </span>
            ,{' '}
            <span className="text-transparent bg-clip-text gradient-primary">
              Agents
            </span>
            {' '}& Skills
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto">
            Compare AI models in seconds and install everything with one command. The ultimate directory for AI enthusiasts and professionals.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/explore"
            className="px-8 py-4 rounded-lg gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-blue-500/50 flex items-center justify-center gap-2 group"
          >
            Explore Models
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/compare"
            className="px-8 py-4 rounded-lg glass hover:bg-white/20 text-white font-semibold flex items-center justify-center gap-2"
          >
            Compare AI
          </Link>
          <Link
            href="/guides"
            className="px-8 py-4 rounded-lg glass hover:bg-white/20 text-white font-semibold flex items-center justify-center gap-2"
          >
            Install Guide
          </Link>
        </div>

        <div className="pt-8">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search models, agents, skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-6 py-4 rounded-lg glass hover:bg-white/20 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-6">
            {['Claude 4', 'GPT-4', 'Llama 2', 'OpenClaw', 'Vision'].map((tag) => (
              <button
                key={tag}
                className="px-4 py-2 rounded-full text-sm text-slate-300 glass hover:bg-white/20 transition-all"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
