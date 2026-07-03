'use client';

import { models } from '@/lib/data';
import Link from 'next/link';
import { ArrowLeft, Copy, Check, ExternalLink, Star, GitBranch } from 'lucide-react';
import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

export default function ModelPage({ params }: { params: { id: string } }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const model = models.find((m) => m.id === params.id);

  if (!model) {
    return (
      <div className="min-h-screen flex flex-col">
        <FloatingParticles />
        <Header />
        <main className="flex-1 flex items-center justify-center relative z-10 pt-20">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">Model not found</h1>
            <Link href="/" className="text-blue-400 hover:text-blue-300">
              Back to Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleCopy = (command: string) => {
    navigator.clipboard.writeText(command);
    setCopiedId(model.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <FloatingParticles />
      <Header />

      <main className="flex-1 relative pt-20">
        <div className="max-w-4xl mx-auto px-4 py-12 relative z-10">
          <Link href="/" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="mb-12">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <h1 className="text-5xl font-bold text-white">{model.name}</h1>
                  <div className="flex items-center gap-1 bg-slate-800 px-4 py-2 rounded-full">
                    <Star className="w-5 h-5 text-amber-400" />
                    <span className="text-lg font-semibold text-white">{model.rating}</span>
                  </div>
                </div>
                <p className="text-xl text-slate-400 mb-4">{model.developer}</p>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <p className="text-slate-300 text-lg">{model.description}</p>
              <div className="flex flex-wrap gap-2">
                {model.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full bg-slate-800 text-blue-300 text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Installation */}
              <div className="p-6 rounded-xl glass">
                <h2 className="text-2xl font-bold text-white mb-4">Installation</h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-slate-300 text-sm mb-2">Install Command</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 px-4 py-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-sm overflow-x-auto">
                        {model.installCommand}
                      </code>
                      <button
                        onClick={() => handleCopy(model.installCommand)}
                        className="px-4 py-3 rounded-lg glass hover:bg-white/20 transition-all flex items-center justify-center"
                      >
                        {copiedId === model.id ? (
                          <Check className="w-5 h-5 text-green-400" />
                        ) : (
                          <Copy className="w-5 h-5 text-slate-300" />
                        )}
                      </button>
                    </div>
                  </div>

                  {model.specs.vramRequired && (
                    <div>
                      <p className="text-slate-300 text-sm mb-2">Hardware Requirements</p>
                      <p className="text-slate-200">{model.specs.vramRequired}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Pros & Cons */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl glass">
                  <h3 className="text-xl font-bold text-green-400 mb-4">Pros</h3>
                  <ul className="space-y-3">
                    {model.pros.map((pro, idx) => (
                      <li key={idx} className="flex gap-3 text-slate-300">
                        <span className="text-green-400 mt-1">✓</span>
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-xl glass">
                  <h3 className="text-xl font-bold text-red-400 mb-4">Cons</h3>
                  <ul className="space-y-3">
                    {model.cons.map((con, idx) => (
                      <li key={idx} className="flex gap-3 text-slate-300">
                        <span className="text-red-400 mt-1">✕</span>
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Best For */}
              <div className="p-6 rounded-xl glass">
                <h3 className="text-xl font-bold text-white mb-4">Best For</h3>
                <div className="flex flex-wrap gap-2">
                  {model.bestFor.map((use, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 rounded-full gradient-primary text-white text-sm"
                    >
                      {use}
                    </span>
                  ))}
                </div>
              </div>

              {/* Specifications */}
              <div className="p-6 rounded-xl glass">
                <h3 className="text-xl font-bold text-white mb-4">Specifications</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {model.specs.contextWindow && (
                    <div>
                      <p className="text-slate-400 text-sm">Context Window</p>
                      <p className="text-white font-semibold">
                        {(model.specs.contextWindow / 1000).toFixed(0)}K tokens
                      </p>
                    </div>
                  )}
                  {model.specs.vision !== undefined && (
                    <div>
                      <p className="text-slate-400 text-sm">Vision</p>
                      <p className="text-white font-semibold">
                        {model.specs.vision ? '✓ Yes' : '✕ No'}
                      </p>
                    </div>
                  )}
                  {model.specs.reasoning !== undefined && (
                    <div>
                      <p className="text-slate-400 text-sm">Reasoning</p>
                      <p className="text-white font-semibold">
                        {model.specs.reasoning ? '✓ Yes' : '✕ No'}
                      </p>
                    </div>
                  )}
                  {model.specs.coding !== undefined && (
                    <div>
                      <p className="text-slate-400 text-sm">Coding</p>
                      <p className="text-white font-semibold">
                        {model.specs.coding ? '✓ Yes' : '✕ No'}
                      </p>
                    </div>
                  )}
                  {model.specs.openSource !== undefined && (
                    <div>
                      <p className="text-slate-400 text-sm">Open Source</p>
                      <p className="text-white font-semibold">
                        {model.specs.openSource ? '✓ Yes' : '✕ No'}
                      </p>
                    </div>
                  )}
                  {model.specs.price && (
                    <div>
                      <p className="text-slate-400 text-sm">Price</p>
                      <p className="text-white font-semibold text-sm">{model.specs.price}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="p-6 rounded-xl glass sticky top-20">
                <h3 className="text-lg font-bold text-white mb-4">Quick Links</h3>
                <div className="space-y-3">
                  {model.documentation && (
                    <a
                      href={model.documentation}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg glass hover:bg-white/20 text-slate-300 hover:text-slate-100 transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Documentation</span>
                    </a>
                  )}
                  {model.github && (
                    <a
                      href={model.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg glass hover:bg-white/20 text-slate-300 hover:text-slate-100 transition-all"
                    >
                      <GitBranch className="w-4 h-4" />
                      <span>GitHub</span>
                    </a>
                  )}
                  <button className="w-full p-3 rounded-lg gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all">
                    Add to Favorites
                  </button>
                  <button className="w-full p-3 rounded-lg glass hover:bg-white/20 text-white font-semibold transition-all">
                    Compare
                  </button>
                </div>
              </div>

              <div className="p-6 rounded-xl glass">
                <h4 className="font-bold text-white mb-3">Stats</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Downloads</span>
                    <span className="text-white font-semibold">
                      {model.downloads?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Rating</span>
                    <span className="text-white font-semibold">{model.rating}/5.0</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
