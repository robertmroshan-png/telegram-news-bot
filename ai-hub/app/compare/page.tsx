'use client';

import { models } from '@/lib/data';
import Link from 'next/link';
import { ArrowLeft, X } from 'lucide-react';
import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

export default function ComparePage() {
  const [selected, setSelected] = useState<string[]>([models[0].id, models[1].id]);

  const selectedModels = selected
    .map((id) => models.find((m) => m.id === id))
    .filter(Boolean) as typeof models;

  const toggleModel = (id: string) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((s) => s !== id));
    } else if (selected.length < 4) {
      setSelected([...selected, id]);
    }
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
                Compare AI Models
              </span>
            </h1>
            <p className="text-slate-400 text-lg">
              Select up to 4 models to compare side-by-side (currently {selected.length} selected)
            </p>
          </div>

          <div className="mb-8 p-6 rounded-xl glass">
            <h2 className="text-xl font-bold text-white mb-4">Select Models</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {models.map((model) => (
                <button
                  key={model.id}
                  onClick={() => toggleModel(model.id)}
                  className={`p-4 rounded-lg text-left transition-all ${
                    selected.includes(model.id)
                      ? 'gradient-primary text-white shadow-lg shadow-blue-500/50'
                      : 'glass hover:bg-white/20 text-slate-300'
                  }`}
                >
                  <div className="font-semibold text-sm">{model.name}</div>
                  <div className="text-xs opacity-75 mt-1">{model.developer}</div>
                </button>
              ))}
            </div>
          </div>

          {selectedModels.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-4 px-6 text-white font-bold sticky left-0 bg-slate-900/80">
                      Feature
                    </th>
                    {selectedModels.map((model) => (
                      <th key={model.id} className="py-4 px-6 text-white font-bold">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-bold">{model.name}</div>
                            <div className="text-sm text-slate-400">{model.developer}</div>
                          </div>
                          <button
                            onClick={() => toggleModel(model.id)}
                            className="ml-4 p-1 rounded hover:bg-slate-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-700">
                    <td className="py-4 px-6 text-slate-400 font-semibold sticky left-0 bg-slate-900/80">
                      Rating
                    </td>
                    {selectedModels.map((model) => (
                      <td key={model.id} className="py-4 px-6 text-white">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-400">★</span>
                          <span>{model.rating}/5.0</span>
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-slate-700">
                    <td className="py-4 px-6 text-slate-400 font-semibold sticky left-0 bg-slate-900/80">
                      Context Window
                    </td>
                    {selectedModels.map((model) => (
                      <td key={model.id} className="py-4 px-6 text-white">
                        {model.specs.contextWindow
                          ? `${(model.specs.contextWindow / 1000).toFixed(0)}K`
                          : 'N/A'}
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-slate-700">
                    <td className="py-4 px-6 text-slate-400 font-semibold sticky left-0 bg-slate-900/80">
                      Vision
                    </td>
                    {selectedModels.map((model) => (
                      <td key={model.id} className="py-4 px-6 text-white">
                        <span
                          className={
                            model.specs.vision ? 'text-green-400' : 'text-slate-500'
                          }
                        >
                          {model.specs.vision ? '✓ Yes' : '✕ No'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-slate-700">
                    <td className="py-4 px-6 text-slate-400 font-semibold sticky left-0 bg-slate-900/80">
                      Reasoning
                    </td>
                    {selectedModels.map((model) => (
                      <td key={model.id} className="py-4 px-6 text-white">
                        <span
                          className={
                            model.specs.reasoning ? 'text-green-400' : 'text-slate-500'
                          }
                        >
                          {model.specs.reasoning ? '✓ Yes' : '✕ No'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-slate-700">
                    <td className="py-4 px-6 text-slate-400 font-semibold sticky left-0 bg-slate-900/80">
                      Coding
                    </td>
                    {selectedModels.map((model) => (
                      <td key={model.id} className="py-4 px-6 text-white">
                        <span
                          className={
                            model.specs.coding ? 'text-green-400' : 'text-slate-500'
                          }
                        >
                          {model.specs.coding ? '✓ Yes' : '✕ No'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-slate-700">
                    <td className="py-4 px-6 text-slate-400 font-semibold sticky left-0 bg-slate-900/80">
                      Open Source
                    </td>
                    {selectedModels.map((model) => (
                      <td key={model.id} className="py-4 px-6 text-white">
                        <span
                          className={
                            model.specs.openSource ? 'text-green-400' : 'text-slate-500'
                          }
                        >
                          {model.specs.openSource ? '✓ Yes' : '✕ No'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-slate-700">
                    <td className="py-4 px-6 text-slate-400 font-semibold sticky left-0 bg-slate-900/80">
                      Local Support
                    </td>
                    {selectedModels.map((model) => (
                      <td key={model.id} className="py-4 px-6 text-white">
                        <span
                          className={
                            model.specs.local ? 'text-green-400' : 'text-slate-500'
                          }
                        >
                          {model.specs.local ? '✓ Yes' : '✕ No'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-slate-700">
                    <td className="py-4 px-6 text-slate-400 font-semibold sticky left-0 bg-slate-900/80">
                      Cloud Support
                    </td>
                    {selectedModels.map((model) => (
                      <td key={model.id} className="py-4 px-6 text-white">
                        <span
                          className={
                            model.specs.cloud ? 'text-green-400' : 'text-slate-500'
                          }
                        >
                          {model.specs.cloud ? '✓ Yes' : '✕ No'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-4 px-6 text-slate-400 font-semibold sticky left-0 bg-slate-900/80">
                      Price
                    </td>
                    {selectedModels.map((model) => (
                      <td key={model.id} className="py-4 px-6 text-white">
                        <span className="text-blue-400">{model.specs.price || 'N/A'}</span>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {selectedModels.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400 text-lg">
                Select models above to start comparing
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
