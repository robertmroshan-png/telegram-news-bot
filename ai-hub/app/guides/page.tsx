'use client';

import Link from 'next/link';
import { ArrowLeft, BookOpen, Code, Zap, Play } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';

const guides = [
  {
    id: 'ollama-setup',
    title: 'Getting Started with Ollama',
    description: 'Learn how to install and run open-source models locally using Ollama.',
    difficulty: 'Beginner',
    time: '10 min',
    icon: Play,
    tags: ['local', 'setup', 'ollama'],
  },
  {
    id: 'claude-api',
    title: 'Claude API Quickstart',
    description: 'Build your first application using the Claude API with Python or Node.js.',
    difficulty: 'Beginner',
    time: '15 min',
    icon: Code,
    tags: ['api', 'claude', 'setup'],
  },
  {
    id: 'rag-system',
    title: 'Building a RAG System',
    description: 'Create a Retrieval-Augmented Generation system for knowledge base Q&A.',
    difficulty: 'Intermediate',
    time: '30 min',
    icon: BookOpen,
    tags: ['rag', 'vector-db', 'advanced'],
  },
  {
    id: 'multi-agent',
    title: 'Multi-Agent Workflows with CrewAI',
    description: 'Build collaborative AI agents that work together to solve complex problems.',
    difficulty: 'Intermediate',
    time: '25 min',
    icon: Zap,
    tags: ['agents', 'crewai', 'workflows'],
  },
  {
    id: 'mcp-integration',
    title: 'Integrating MCP Servers',
    description: 'Connect Model Context Protocol servers to enable new capabilities.',
    difficulty: 'Advanced',
    time: '20 min',
    icon: Code,
    tags: ['mcp', 'integration', 'advanced'],
  },
  {
    id: 'fine-tuning',
    title: 'Fine-tuning Models',
    description: 'Customize models on your specific domain data for better performance.',
    difficulty: 'Advanced',
    time: '45 min',
    icon: Zap,
    tags: ['fine-tuning', 'training', 'advanced'],
  },
];

export default function GuidesPage() {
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
                Guides & Tutorials
              </span>
            </h1>
            <p className="text-slate-400 text-lg">
              Step-by-step tutorials to get started with AI models and tools
            </p>
          </div>

          {/* Learning Paths */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              {
                path: 'Beginner',
                desc: 'New to AI? Start here',
                guides: 2,
              },
              {
                path: 'Intermediate',
                desc: 'Build real applications',
                guides: 2,
              },
              {
                path: 'Advanced',
                desc: 'Advanced techniques',
                guides: 2,
              },
            ].map((item) => (
              <div key={item.path} className="p-6 rounded-xl glass hover:bg-white/20 transition-all">
                <h3 className="text-lg font-bold text-white mb-2">{item.path}</h3>
                <p className="text-slate-400 text-sm mb-4">{item.desc}</p>
                <p className="text-blue-400 text-sm font-semibold">{item.guides} guides</p>
              </div>
            ))}
          </div>

          {/* Guides Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {guides.map((guide) => {
              const Icon = guide.icon;
              return (
                <div
                  key={guide.id}
                  className="p-6 rounded-xl glass hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20 flex flex-col group cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 group-hover:shadow-lg group-hover:shadow-blue-500/50 transition-all">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        guide.difficulty === 'Beginner'
                          ? 'bg-green-500/20 text-green-300'
                          : guide.difficulty === 'Intermediate'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {guide.difficulty}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:gradient-primary">
                    {guide.title}
                  </h3>
                  <p className="text-slate-300 text-sm mb-4 flex-grow">
                    {guide.description}
                  </p>

                  <div className="flex items-center gap-4 mb-4 text-sm text-slate-400 border-t border-slate-700 pt-4">
                    <span>⏱️ {guide.time}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {guide.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-1 rounded-full bg-slate-800 text-blue-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button className="w-full px-4 py-2 rounded-lg gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all text-sm">
                    Start Tutorial →
                  </button>
                </div>
              );
            })}
          </div>

          {/* Resources Section */}
          <div className="mt-12 p-6 rounded-xl glass border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-6">Additional Resources</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-bold text-blue-400 mb-3">Official Documentation</h3>
                <ul className="space-y-2 text-slate-300 text-sm">
                  <li>
                    <a href="#" className="hover:text-slate-100">
                      → Claude API Docs
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-slate-100">
                      → Ollama Documentation
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-slate-100">
                      → CrewAI Guide
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-slate-100">
                      → MCP Protocol Spec
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold text-blue-400 mb-3">Community & Support</h3>
                <ul className="space-y-2 text-slate-300 text-sm">
                  <li>
                    <a href="#" className="hover:text-slate-100">
                      → Discord Community
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-slate-100">
                      → GitHub Discussions
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-slate-100">
                      → Stack Overflow Tags
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-slate-100">
                      → Blog & Updates
                    </a>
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
