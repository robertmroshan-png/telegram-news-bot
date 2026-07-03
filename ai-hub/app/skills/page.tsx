'use client';

import { models } from '@/lib/data';
import Link from 'next/link';
import { Star, ExternalLink, Copy, Check, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

export default function SkillsPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const skills = models.filter((m) => m.category === 'skills');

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
                Skills & Tools
              </span>
            </h1>
            <p className="text-slate-400 text-lg">
              Reusable utilities and tools to extend your AI capabilities ({skills.length})
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="group p-6 rounded-xl glass hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20 flex flex-col"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:gradient-primary">
                      {skill.name}
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">{skill.developer}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-800 px-3 py-1 rounded-full">
                    <Star className="w-4 h-4 text-amber-400" />
                    <span className="text-sm font-semibold text-white">
                      {skill.rating}
                    </span>
                  </div>
                </div>

                <p className="text-slate-300 text-sm mb-4 flex-grow">
                  {skill.description}
                </p>

                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {skill.tags.map((tag) => (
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
                      onClick={() => handleCopy(skill.installCommand, skill.id)}
                      className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-mono text-slate-300 transition-all group/copy"
                    >
                      <span className="truncate">{skill.installCommand}</span>
                      {copiedId === skill.id ? (
                        <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                      ) : (
                        <Copy className="w-4 h-4 group-hover/copy:text-blue-400 flex-shrink-0" />
                      )}
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/model/${skill.id}`}
                      className="flex-1 px-4 py-2 rounded-lg gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all text-center text-sm"
                    >
                      Details
                    </Link>
                    {skill.github && (
                      <a
                        href={skill.github}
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

          {skills.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400 text-lg">No skills found.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
