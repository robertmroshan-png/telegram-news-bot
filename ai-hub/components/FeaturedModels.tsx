'use client';

import Link from 'next/link';
import { Star, ExternalLink, Copy, Check } from 'lucide-react';
import { models } from '@/lib/data';
import { useState } from 'react';

export default function FeaturedModels() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (command: string, id: string) => {
    navigator.clipboard.writeText(command);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const featured = models.slice(0, 6);

  return (
    <section className="py-20 px-4 relative z-10">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-4xl sm:text-5xl font-bold">
            Featured{' '}
            <span className="text-transparent bg-clip-text gradient-primary">
              Models & Agents
            </span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Popular choices from our community
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((model) => (
            <div
              key={model.id}
              className="group p-6 rounded-xl glass hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20 flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:gradient-primary">
                    {model.name}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">{model.developer}</p>
                </div>
                <div className="flex items-center gap-1 bg-slate-800 px-3 py-1 rounded-full">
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

        <div className="text-center">
          <Link
            href="/models"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-lg glass hover:bg-white/20 text-white font-semibold transition-all group"
          >
            View All Models
            <span className="group-hover:translate-x-1 transition-transform">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
