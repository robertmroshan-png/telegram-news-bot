'use client';

import { models } from '@/lib/data';
import Link from 'next/link';
import { ArrowLeft, TrendingUp, Zap, Cpu } from 'lucide-react';
import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

type BenchmarkCategory = 'coding' | 'reasoning' | 'speed' | 'value';

export default function BenchmarksPage() {
  const [activeTab, setActiveTab] = useState<BenchmarkCategory>('coding');

  const benchmarks = {
    coding: {
      title: 'Coding Ability',
      icon: Cpu,
      description: 'Models ranked by coding capability and accuracy',
      models: models
        .filter((m) => m.specs.coding)
        .sort((a, b) => b.rating - a.rating),
      metric: 'Rating',
    },
    reasoning: {
      title: 'Reasoning Power',
      icon: TrendingUp,
      description: 'Models ranked by reasoning and logic capability',
      models: models
        .filter((m) => m.specs.reasoning)
        .sort((a, b) => b.rating - a.rating),
      metric: 'Rating',
    },
    speed: {
      title: 'Speed & Efficiency',
      icon: Zap,
      description: 'Models optimized for fast inference',
      models: models
        .filter((m) => m.specs.local)
        .sort((a, b) => (a.specs.contextWindow || 0) - (b.specs.contextWindow || 0)),
      metric: 'Context Window',
    },
    value: {
      title: 'Best Value',
      icon: TrendingUp,
      description: 'Free/low-cost models ranked by capability',
      models: models
        .filter((m) => m.specs.openSource || m.specs.price?.includes('Free'))
        .sort((a, b) => b.rating - a.rating),
      metric: 'Rating',
    },
  };

  const current = benchmarks[activeTab];
  const Icon = current.icon;

  return (
    <div className="min-h-screen flex flex-col">
      <FloatingParticles />
      <Header />

      <main className="flex-1 relative pt-20">
        <div className="max-w-7xl mx-auto px-4 py-12 relative z-10">
          <Link
            href="/"
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="mb-12">
            <h1 className="text-5xl font-bold mb-4">
              <span className="text-transparent bg-clip-text gradient-primary">
                Model Benchmarks
              </span>
            </h1>
            <p className="text-slate-400 text-lg">
              Compare models across different performance categories
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
            {(Object.entries(benchmarks) as [BenchmarkCategory, any][]).map(
              ([key, benchmark]) => {
                const TabIcon = benchmark.icon;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
                      activeTab === key
                        ? 'gradient-primary text-white shadow-lg shadow-blue-500/50'
                        : 'glass hover:bg-white/20 text-slate-300'
                    }`}
                  >
                    <TabIcon className="w-4 h-4" />
                    {benchmark.title}
                  </button>
                );
              }
            )}
          </div>

          {/* Active Benchmark */}
          <div className="space-y-8">
            <div className="p-6 rounded-xl glass border border-slate-700">
              <div className="flex items-start gap-4 mb-2">
                <Icon className="w-8 h-8 text-blue-400 flex-shrink-0" />
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {current.title}
                  </h2>
                  <p className="text-slate-400 mt-1">{current.description}</p>
                </div>
              </div>
            </div>

            {/* Models List */}
            <div className="space-y-4">
              {current.models.length > 0 ? (
                current.models.map((model, idx) => {
                  const score = model.rating * 20; // Convert to percentage
                  const displayMetric =
                    activeTab === 'speed'
                      ? `${(model.specs.contextWindow || 0) / 1000}K ctx`
                      : `${model.rating}/5.0`;

                  return (
                    <div
                      key={model.id}
                      className="p-6 rounded-xl glass hover:bg-white/20 transition-all border border-slate-700"
                    >
                      <div className="flex items-center gap-6">
                        {/* Rank */}
                        <div className="flex-shrink-0">
                          <div
                            className={`flex items-center justify-center w-12 h-12 rounded-full font-bold text-lg ${
                              idx === 0
                                ? 'gradient-primary text-white shadow-lg shadow-blue-500/50'
                                : idx === 1
                                  ? 'bg-slate-700 text-slate-200'
                                  : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                          </div>
                        </div>

                        {/* Model Info */}
                        <div className="flex-grow min-w-0">
                          <h3 className="text-lg font-bold text-white">
                            {model.name}
                          </h3>
                          <p className="text-sm text-slate-400">
                            {model.developer}
                          </p>

                          {/* Progress Bar */}
                          <div className="mt-4 w-full">
                            <div className="flex justify-between mb-2">
                              <span className="text-xs text-slate-400">
                                {current.metric}
                              </span>
                              <span className="text-sm font-semibold text-blue-400">
                                {displayMetric}
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                              <div
                                className="h-full gradient-primary transition-all duration-500"
                                style={{
                                  width: `${Math.min(score, 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* CTA */}
                        <div className="flex-shrink-0 flex gap-2">
                          <Link
                            href={`/model/${model.id}`}
                            className="px-4 py-2 rounded-lg gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all text-sm"
                          >
                            View
                          </Link>
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {model.specs.coding && (
                          <span className="px-2 py-1 rounded text-xs bg-green-500/20 text-green-300">
                            Coding
                          </span>
                        )}
                        {model.specs.reasoning && (
                          <span className="px-2 py-1 rounded text-xs bg-blue-500/20 text-blue-300">
                            Reasoning
                          </span>
                        )}
                        {model.specs.vision && (
                          <span className="px-2 py-1 rounded text-xs bg-purple-500/20 text-purple-300">
                            Vision
                          </span>
                        )}
                        {model.specs.openSource && (
                          <span className="px-2 py-1 rounded text-xs bg-amber-500/20 text-amber-300">
                            Open Source
                          </span>
                        )}
                        {model.specs.local && (
                          <span className="px-2 py-1 rounded text-xs bg-emerald-500/20 text-emerald-300">
                            Local
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-12 rounded-xl glass text-center">
                  <p className="text-slate-400 text-lg">
                    No models available in this category.
                  </p>
                </div>
              )}
            </div>

            {/* Legend */}
            <div className="p-6 rounded-xl glass border border-slate-700 mt-8">
              <h3 className="text-lg font-bold text-white mb-4">Legend</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-sm">
                    🥇
                  </div>
                  <span>Ranked #1 in this category</span>
                </div>
                <div className="flex gap-3">
                  <span className="px-2 py-1 rounded text-xs bg-green-500/20 text-green-300 flex-shrink-0">
                    Coding
                  </span>
                  <span>Excellent coding ability</span>
                </div>
                <div className="flex gap-3">
                  <span className="px-2 py-1 rounded text-xs bg-blue-500/20 text-blue-300 flex-shrink-0">
                    Reasoning
                  </span>
                  <span>Strong logical reasoning</span>
                </div>
                <div className="flex gap-3">
                  <span className="px-2 py-1 rounded text-xs bg-amber-500/20 text-amber-300 flex-shrink-0">
                    Open Source
                  </span>
                  <span>Free and open-source</span>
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
