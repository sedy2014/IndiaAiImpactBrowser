
import React, { useState, useMemo } from 'react';
import { Page } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SessionBrowser from './pages/SessionBrowser';
import AIChat from './pages/AIChat';
import Analytics from './pages/Analytics';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.BROWSE);
  const [globalFilter, setGlobalFilter] = useState<string>('');

  const renderPage = () => {
    switch (currentPage) {
      case Page.BROWSE:
        return <SessionBrowser globalFilter={globalFilter} setGlobalFilter={setGlobalFilter} />;
      case Page.CHAT:
        return <AIChat />;
      case Page.ANALYTICS:
        return <Analytics onFilterChange={setGlobalFilter} setPage={setCurrentPage} globalFilter={globalFilter} />;
      default:
        return <SessionBrowser globalFilter={globalFilter} setGlobalFilter={setGlobalFilter} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar - Fixed */}
      <Sidebar activePage={currentPage} onPageChange={setCurrentPage} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header currentPage={currentPage} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
