'use client';

import Link from 'next/link';
import { Brain, Cpu, Server, Zap, ArrowRight } from 'lucide-react';
import { categories } from '@/lib/data';

const iconMap = {
  brain: Brain,
  cpu: Cpu,
  server: Server,
  zap: Zap,
};

export default function CategoriesSection() {
  return (
    <section className="py-20 px-4 relative z-10">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-4xl sm:text-5xl font-bold">
            Browse by{' '}
            <span className="text-transparent bg-clip-text gradient-neon">
              Category
            </span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Explore our curated collection of AI tools and resources
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category) => {
            const Icon = iconMap[category.icon as keyof typeof iconMap];
            return (
              <Link
                key={category.id}
                href={`/category/${category.id}`}
                className="group"
              >
                <div className="h-full p-6 rounded-xl glass hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20 cursor-pointer">
                  <div className="space-y-4">
                    <div className="p-3 rounded-lg w-fit bg-gradient-to-br from-blue-500 to-purple-500 group-hover:shadow-lg group-hover:shadow-blue-500/50 transition-all">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:gradient-primary">
                        {category.name}
                      </h3>
                      <p className="text-slate-400 text-sm mt-2">
                        {category.description}
                      </p>
                    </div>
                    <div className="flex items-center text-blue-400 group-hover:text-blue-300 group-hover:translate-x-2 transition-all">
                      <span className="text-sm font-semibold">Explore</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
