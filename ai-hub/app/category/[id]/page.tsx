'use client';

import { models } from '@/lib/data';
import Link from 'next/link';
import { Star, ExternalLink, Copy, Check, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

export default function CategoryPage({ params }: { params: { id: string } }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const categoryId = params.id as 'models' | 'agents' | 'mcp' | 'skills';

  const categoryModels = models.filter((m) => m.category === categoryId);
  const categoryNames = {
    models: 'AI Models',
    agents: 'AI Agents',
    mcp: 'MCP Servers',
    skills: 'Skills',
  };

  const handleCopy = (command: string, id: string) => {
    navigator.clipboard.writeText(command);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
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
                {categoryNames[categoryId]}
              </span>
            </h1>
            <p className="text-slate-400 text-lg">
              Browse all {categoryModels.length} items in this category
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryModels.map((model) => (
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

                  <div className="flex gap-2">
                    <Link
                      href={`/model/${model.id}`}
                      className="flex-1 px-4 py-2 rounded-lg gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all text-center text-sm"
                    >
                      Details
                    </Link>
                    {model.github && (
                      <a
                        href={model.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-lg glass hover:bg-white/20 text-white transition-all flex items-center justify-center"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {categoryModels.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400 text-lg">No items found in this category.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
