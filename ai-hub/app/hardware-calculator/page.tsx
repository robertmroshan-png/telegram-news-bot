'use client';

import { models } from '@/lib/data';
import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';
import { useState, useMemo } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

type HardwareSpecs = {
  ram: number;
  gpu: string;
  vram: number;
  useCase: 'local' | 'cloud' | 'both';
  priority: 'speed' | 'quality' | 'cost';
};

export default function HardwareCalculatorPage() {
  const [specs, setSpecs] = useState<HardwareSpecs>({
    ram: 16,
    gpu: 'none',
    vram: 0,
    useCase: 'both',
    priority: 'quality',
  });

  const recommendations = useMemo(() => {
    return models
      .filter((model) => {
        // Filter by use case
        if (specs.useCase === 'local' && !model.specs.local) return false;
        if (specs.useCase === 'cloud' && !model.specs.cloud) return false;

        // Filter by VRAM if GPU is specified
        if (specs.gpu !== 'none' && model.specs.vramRequired) {
          const requiredVram = parseInt(model.specs.vramRequired.match(/\d+/)?.[0] || '0');
          if (requiredVram > specs.vram) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (specs.priority === 'speed') {
          // Prioritize models that are likely faster (less context window, lower vram req)
          return (a.specs.contextWindow || 0) - (b.specs.contextWindow || 0);
        } else if (specs.priority === 'cost') {
          // Prioritize open-source (free) models
          if (a.specs.openSource && !b.specs.openSource) return -1;
          if (!a.specs.openSource && b.specs.openSource) return 1;
          return 0;
        } else {
          // Quality: prioritize by rating
          return b.rating - a.rating;
        }
      })
      .slice(0, 4);
  }, [specs]);

  return (
    <div className="min-h-screen flex flex-col">
      <FloatingParticles />
      <Header />

      <main className="flex-1 relative pt-20">
        <div className="max-w-6xl mx-auto px-4 py-12 relative z-10">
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
                Hardware Calculator
              </span>
            </h1>
            <p className="text-slate-400 text-lg">
              Find the best AI models for your hardware and use case
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Input Form */}
            <div className="lg:col-span-1">
              <div className="p-6 rounded-xl glass sticky top-20 space-y-6">
                <h2 className="text-2xl font-bold text-white">Your Hardware</h2>

                {/* RAM Slider */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-2">
                    RAM: {specs.ram}GB
                  </label>
                  <input
                    type="range"
                    min="4"
                    max="256"
                    step="4"
                    value={specs.ram}
                    onChange={(e) =>
                      setSpecs({ ...specs, ram: parseInt(e.target.value) })
                    }
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <p className="text-xs text-slate-400 mt-2">
                    {specs.ram < 16
                      ? 'Light tasks only'
                      : specs.ram < 32
                        ? 'Good for most models'
                        : 'Excellent for large models'}
                  </p>
                </div>

                {/* GPU Selection */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-2">
                    GPU
                  </label>
                  <div className="space-y-2">
                    {['none', 'nvidia', 'amd', 'apple'].map((gpu) => (
                      <button
                        key={gpu}
                        onClick={() => setSpecs({ ...specs, gpu, vram: 0 })}
                        className={`w-full px-4 py-2 rounded-lg text-left transition-all capitalize ${
                          specs.gpu === gpu
                            ? 'gradient-primary text-white'
                            : 'glass hover:bg-white/20 text-slate-300'
                        }`}
                      >
                        {gpu === 'none' ? 'No GPU' : gpu}
                      </button>
                    ))}
                  </div>
                </div>

                {/* VRAM Slider (if GPU selected) */}
                {specs.gpu !== 'none' && (
                  <div>
                    <label className="block text-slate-300 font-semibold mb-2">
                      VRAM: {specs.vram}GB
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="80"
                      step="4"
                      value={specs.vram}
                      onChange={(e) =>
                        setSpecs({ ...specs, vram: parseInt(e.target.value) })
                      }
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                  </div>
                )}

                {/* Use Case */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-2">
                    Use Case
                  </label>
                  <div className="space-y-2">
                    {[
                      { value: 'local', label: 'Local (run on device)' },
                      { value: 'cloud', label: 'Cloud (API)' },
                      { value: 'both', label: 'Either' },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() =>
                          setSpecs({
                            ...specs,
                            useCase: option.value as 'local' | 'cloud' | 'both',
                          })
                        }
                        className={`w-full px-4 py-2 rounded-lg text-left transition-all ${
                          specs.useCase === option.value
                            ? 'gradient-primary text-white'
                            : 'glass hover:bg-white/20 text-slate-300'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-2">
                    Priority
                  </label>
                  <div className="space-y-2">
                    {[
                      { value: 'quality', label: '🎯 Quality' },
                      { value: 'speed', label: '⚡ Speed' },
                      { value: 'cost', label: '💰 Cost' },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() =>
                          setSpecs({
                            ...specs,
                            priority: option.value as 'speed' | 'quality' | 'cost',
                          })
                        }
                        className={`w-full px-4 py-2 rounded-lg text-left transition-all ${
                          specs.priority === option.value
                            ? 'gradient-primary text-white'
                            : 'glass hover:bg-white/20 text-slate-300'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="lg:col-span-2 space-y-6">
              <h2 className="text-2xl font-bold text-white mb-6">
                Recommended for You
              </h2>

              {recommendations.length > 0 ? (
                <div className="space-y-4">
                  {recommendations.map((model, idx) => (
                    <div
                      key={model.id}
                      className="p-6 rounded-xl glass hover:bg-white/20 transition-all border border-slate-700"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full gradient-primary text-white font-bold text-sm">
                              #{idx + 1}
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-white">
                                {model.name}
                              </h3>
                              <p className="text-sm text-slate-400">
                                {model.developer}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full">
                          <span className="text-amber-400">★</span>
                          <span className="text-white font-semibold">
                            {model.rating}
                          </span>
                        </div>
                      </div>

                      <p className="text-slate-300 mb-4">{model.description}</p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 py-4 border-t border-b border-slate-700">
                        {model.specs.contextWindow && (
                          <div>
                            <p className="text-xs text-slate-400">Context</p>
                            <p className="font-bold text-white">
                              {(model.specs.contextWindow / 1000).toFixed(0)}K
                            </p>
                          </div>
                        )}
                        {model.specs.vramRequired && (
                          <div>
                            <p className="text-xs text-slate-400">VRAM</p>
                            <p className="font-bold text-white">
                              {model.specs.vramRequired}
                            </p>
                          </div>
                        )}
                        <div>
                          <p className="text-xs text-slate-400">Type</p>
                          <div className="flex gap-1 flex-wrap">
                            {model.specs.local && (
                              <span className="px-2 py-1 rounded text-xs bg-green-500/20 text-green-300">
                                Local
                              </span>
                            )}
                            {model.specs.cloud && (
                              <span className="px-2 py-1 rounded text-xs bg-blue-500/20 text-blue-300">
                                Cloud
                              </span>
                            )}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Price</p>
                          <p className="font-bold text-white text-sm">
                            {model.specs.openSource ? 'Free' : 'Paid'}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Link
                          href={`/model/${model.id}`}
                          className="flex-1 px-4 py-2 rounded-lg gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all text-center"
                        >
                          View Details
                        </Link>
                        <Link
                          href={`/compare?models=${model.id}`}
                          className="px-4 py-2 rounded-lg glass hover:bg-white/20 text-white font-semibold transition-all"
                        >
                          Compare
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 rounded-xl glass text-center">
                  <p className="text-slate-400 text-lg">
                    No models found matching your criteria. Try adjusting your settings.
                  </p>
                </div>
              )}

              {/* Tips Section */}
              <div className="p-6 rounded-xl glass border border-slate-700">
                <h3 className="text-lg font-bold text-white mb-4">💡 Tips</h3>
                <ul className="space-y-2 text-slate-300 text-sm">
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Local models offer privacy and offline capability</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Cloud models provide best quality but require internet</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Open-source models are free but may need more resources</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>GPUs dramatically improve inference speed</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
