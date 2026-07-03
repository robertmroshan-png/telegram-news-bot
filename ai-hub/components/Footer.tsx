'use client';

import Link from 'next/link';
import { Code, Mail, Share2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 py-16 px-4 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h3 className="text-white font-bold mb-4">AI Hub</h3>
            <p className="text-slate-400 text-sm">
              The ultimate directory for AI models, agents, and skills.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Explore</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/models" className="hover:text-slate-100">
                  Models
                </Link>
              </li>
              <li>
                <Link href="/agents" className="hover:text-slate-100">
                  Agents
                </Link>
              </li>
              <li>
                <Link href="/mcp" className="hover:text-slate-100">
                  MCP Servers
                </Link>
              </li>
              <li>
                <Link href="/skills" className="hover:text-slate-100">
                  Skills
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/compare" className="hover:text-slate-100">
                  Compare AI
                </Link>
              </li>
              <li>
                <Link href="/benchmarks" className="hover:text-slate-100">
                  Benchmarks
                </Link>
              </li>
              <li>
                <Link href="/hardware-calculator" className="hover:text-slate-100">
                  Hardware Calculator
                </Link>
              </li>
              <li>
                <Link href="/models" className="hover:text-slate-100">
                  All Models
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Connect</h4>
            <div className="flex gap-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-slate-100"
              >
                <Code className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-slate-100"
              >
                <Mail className="w-5 h-5" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-slate-100"
              >
                <Share2 className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-400">
          <p>&copy; 2024 AI Hub. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link href="/privacy" className="hover:text-slate-100">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-100">
              Terms of Service
            </Link>
            <Link href="/contact" className="hover:text-slate-100">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
