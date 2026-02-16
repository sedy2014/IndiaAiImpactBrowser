
import React from 'react';
import { Page } from '../types';

const Header: React.FC<{ currentPage: Page }> = ({ currentPage }) => {
  const titles = {
    [Page.BROWSE]: 'Session Browser',
    [Page.CHAT]: 'AI Summit Assistant',
    [Page.ANALYTICS]: 'Analytics Dashboard',
  };

  return (
    <header className="h-20 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-8 sticky top-0 z-30">
      <div className="flex flex-col">
        <h2 className="text-2xl font-bold text-slate-100">{titles[currentPage]}</h2>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <span>India AI Impact Summit 2026</span>
          <span className="w-1 h-1 rounded-full bg-slate-700"></span>
          <span>New Delhi</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 bg-slate-900 border border-slate-800 px-4 py-2 rounded-full">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-xs text-slate-400 font-medium">Live Connection</span>
        </div>
        <button className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Header;
