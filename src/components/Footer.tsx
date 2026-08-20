import React from 'react';
import { ShieldCheck, Trophy, Globe, Code, Mail, Phone } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-12 sm:mt-16 border-t border-slate-200 dark:border-slate-800/80 bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs py-6 sm:py-8 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/60 pb-6 text-center sm:text-left">
          <div className="flex items-center gap-2.5 justify-center sm:justify-start">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center font-black text-white text-sm shadow-md shrink-0">
              ACB
            </div>
            <div>
              <div className="font-extrabold text-slate-900 dark:text-white text-sm">Azad Cricket Board</div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Official Tournament Management & Scorecard System</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-6 text-[11px] font-medium text-slate-600 dark:text-slate-400">
            <a href="mailto:aarabmahar@gmail.com" className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
              <Mail className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">aarabmahar@gmail.com</span>
            </a>
            <a href="tel:03283241073" className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
              <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">03283241073</span>
            </a>
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> Official Board Portal
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-slate-500 dark:text-slate-400">
          <div className="text-[11px] sm:text-xs">
            © {new Date().getFullYear()} Azad Cricket Board. All rights reserved.
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs shadow-sm">
              <Code className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Created by Arab Ali</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
