'use client';

import { models } from '@/lib/data';
import Link from 'next/link';
import { Search, ArrowLeft, Copy, Check, Star } from 'lucide-react';
import { useState, useMemo } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

export default function ModelsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const allTags = Array.from(new Set(models.flatMap((m) => m.tags)));

  const filtered = useMemo(() => {
    return models.filter((model) => {
      const matchesSearch =
        model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        model.developer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        model.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.some((tag) => model.tags.includes(tag));

      return matchesSearch && matchesTags;
    });
  }, [searchQuery, selectedTags]);

  const handleCopy = (command: string, id: string) => {
    navigator.clipboard.writeText(command);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <FloatingParticles />
      <Header />

      <main className="flex-1 relative pt-20">
        <div className="max-w-7xl mx-auto px-4 py-12 relative z-10">
          <Link href="/" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="mb-12">
            <h1 className="text-5xl font-bold mb-4">
              <span className="text-transparent bg-clip-text gradient-primary">
                All AI Models
              </span>
            </h1>
            <p className="text-slate-400 text-lg">
              Explore our complete directory of {models.length} AI models
            </p>
          </div>

          {/* Search */}
          <div className="mb-8 p-6 rounded-xl glass">
            <div className="flex gap-3 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search models by name or developer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-6 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Tag Filter */}
            <div>
              <p className="text-slate-300 text-sm mb-3">Filter by tags:</p>
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-4 py-2 rounded-full text-sm transition-all ${
                      selectedTags.includes(tag)
                        ? 'gradient-primary text-white shadow-lg shadow-blue-500/50'
                        : 'glass hover:bg-white/20 text-slate-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-4">
            <p className="text-slate-400">
              Showing {filtered.length} of {models.length} models
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((model) => (
                <div
                  key={model.id}
                  className="group p-6 rounded-xl glass hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20 flex flex-col"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:gradient-primary">
                        {model.name}
                      </h3>
                      <p className="text-sm text-slate-400 mt-1">{model.developer}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-800 px-3 py-1 rounded-full ml-2 flex-shrink-0">
                      <Star className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-semibold text-white">
                        {model.rating}
                      </span>
                    </div>
                  </div>

                  <p className="text-slate-300 text-sm mb-4 flex-grow">
                    {model.description}
                  </p>

                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {model.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-2 py-1 rounded-full bg-slate-800 text-blue-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-slate-700 pt-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(model.installCommand, model.id)}
                        className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-mono text-slate-300 transition-all group/copy"
                      >
                        <span className="truncate">{model.installCommand}</span>
                        {copiedId === model.id ? (
                          <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                        ) : (
                          <Copy className="w-4 h-4 group-hover/copy:text-blue-400 flex-shrink-0" />
                        )}
                      </button>
                    </div>

                    <Link
                      href={`/model/${model.id}`}
                      className="inline-block w-full px-4 py-2 rounded-lg gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all text-center text-sm"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-400 text-lg">
                  No models found matching your search.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
