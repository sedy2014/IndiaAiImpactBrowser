
import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_SESSIONS, DATE_LABELS } from '../constants';
import { Session, Speaker } from '../types';
import { geminiService, SpeakerBio } from '../services/gemini';

interface BrowserProps {
  globalFilter: string;
  setGlobalFilter: (s: string) => void;
}

const SessionBrowser: React.FC<BrowserProps> = ({ globalFilter, setGlobalFilter }) => {
  const [activeDate, setActiveDate] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [savedSessionIds, setSavedSessionIds] = useState<string[]>([]);
  const [detailsSession, setDetailsSession] = useState<Session | null>(null);
  const [speakerBios, setSpeakerBios] = useState<Record<string, SpeakerBio>>({});
  const [isResearching, setIsResearching] = useState(false);

  const itemsPerPage = 15;

  const allSpeakers = useMemo(() => {
    const names = new Set<string>();
    MOCK_SESSIONS.forEach(s => s.speakers.forEach(sp => names.add(sp.name)));
    return Array.from(names).sort();
  }, []);

  const allTypes = ['Keynote', 'Workshop', 'Panel', 'Fireside Chat', 'Product Launch'];

  useEffect(() => {
    const saved = localStorage.getItem('indiaai_saved_sessions');
    if (saved) setSavedSessionIds(JSON.parse(saved));
    
    const cachedBios = localStorage.getItem('indiaai_speaker_bios');
    if (cachedBios) setSpeakerBios(JSON.parse(cachedBios));
  }, []);

  const toggleSave = (id: string) => {
    const newSaved = savedSessionIds.includes(id)
      ? savedSessionIds.filter(sid => sid !== id)
      : [...savedSessionIds, id];
    setSavedSessionIds(newSaved);
    localStorage.setItem('indiaai_saved_sessions', JSON.stringify(newSaved));
  };

  const loadSessionDetails = async (session: Session) => {
    setDetailsSession(session);
    
    // Check if we already have the bios cached or in the local DB
    const missingKeys = session.speakers.filter(s => !speakerBios[`${s.name}_${s.org}`]);
    
    if (missingKeys.length > 0) {
      // Small delay if researching is needed, otherwise instant
      setIsResearching(true);
      const newBatch = await geminiService.getBatchSpeakerDetails(session.speakers, session.title);
      
      setSpeakerBios(prev => {
        const updated = { ...prev, ...newBatch };
        localStorage.setItem('indiaai_speaker_bios', JSON.stringify(updated));
        return updated;
      });
      setIsResearching(false);
    }
  };

  const filteredSessions = useMemo(() => {
    return MOCK_SESSIONS.filter(s => {
      const matchesSearch = !globalFilter || 
        s.title.toLowerCase().includes(globalFilter.toLowerCase()) ||
        s.description.toLowerCase().includes(globalFilter.toLowerCase()) ||
        s.speakers.some(sp => sp.name.toLowerCase().includes(globalFilter.toLowerCase()));
      
      let matchesDate = activeDate === 'all' || (activeDate === 'saved' ? savedSessionIds.includes(s.id) : s.date === activeDate);
      const matchesType = selectedType === 'all' || s.type === selectedType;
      const matchesSpeaker = selectedSpeaker === 'all' || s.speakers.some(sp => sp.name === selectedSpeaker);
      
      return matchesSearch && matchesDate && matchesType && matchesSpeaker;
    });
  }, [globalFilter, activeDate, savedSessionIds, selectedType, selectedSpeaker]);

  const totalPages = Math.ceil(filteredSessions.length / itemsPerPage);
  const currentSessions = filteredSessions.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <div className="space-y-8 pb-12">
      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'LOCATION', value: 'Bharat Mandapam', sub: 'New Delhi, India' },
          { label: 'SESSIONS', value: MOCK_SESSIONS.length, sub: 'Feb 16-20, 2026' },
          { label: 'SPEAKERS', value: allSpeakers.length, sub: 'Global Experts' },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#0b1120] border border-slate-800/60 p-7 rounded-[20px] shadow-xl group hover:border-blue-500/30 transition-all">
            <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mb-2">{stat.label}</p>
            <h3 className="text-3xl font-extrabold text-white">{stat.value}</h3>
            <p className="text-slate-400 text-sm mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="sticky top-24 z-20 bg-slate-950/95 backdrop-blur-xl border-b border-slate-900/50 -mx-4 px-4 py-6 space-y-4 shadow-2xl">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Search sessions, speakers..."
              value={globalFilter}
              onChange={(e) => { setGlobalFilter(e.target.value); setPage(1); }}
              className="w-full bg-[#0f172a] border border-slate-800 rounded-xl px-12 py-3 focus:ring-2 focus:ring-blue-600/50 outline-none text-slate-200 placeholder:text-slate-600"
            />
            <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>

          <div className="flex bg-[#0f172a] p-1 rounded-xl border border-slate-800 w-full md:w-auto overflow-x-auto no-scrollbar">
            {['all', 'saved', ...Object.keys(DATE_LABELS)].map((key) => (
              <button
                key={key}
                onClick={() => { setActiveDate(key); setPage(1); }}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${activeDate === key ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {key === 'all' ? 'All Days' : key === 'saved' ? 'My Schedule' : DATE_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-900">
          <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} className="bg-[#0f172a] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none hover:border-slate-700">
            <option value="all">All Session Types</option>
            {allTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={selectedSpeaker} onChange={(e) => setSelectedSpeaker(e.target.value)} className="bg-[#0f172a] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none hover:border-slate-700">
            <option value="all">Filter by Speaker</option>
            {allSpeakers.slice(0, 50).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <div className="hidden lg:block"></div>
          <button onClick={() => { setSelectedType('all'); setSelectedSpeaker('all'); setActiveDate('all'); setGlobalFilter(''); }} className="text-xs font-bold text-slate-500 hover:text-blue-400 uppercase tracking-widest text-right">Reset Filters</button>
        </div>
      </div>

      {/* Session List */}
      <div className="space-y-4">
        {currentSessions.map((session) => (
          <div key={session.id} className="bg-[#0f172a] border border-slate-800/60 p-6 rounded-2xl hover:border-blue-500/30 transition-all group shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 space-y-2">
                <div className="flex gap-2">
                  <span className="px-2 py-0.5 bg-blue-600/10 text-blue-400 rounded text-[10px] font-bold uppercase tracking-wider">{session.type}</span>
                  {session.topics.slice(0, 2).map(t => <span key={t} className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded text-[10px] font-bold uppercase tracking-wider">{t}</span>)}
                </div>
                <h4 className="text-xl font-bold group-hover:text-blue-400 transition-colors leading-tight">{session.title}</h4>
                <div className="flex flex-wrap gap-2 text-sm text-slate-400">
                  {session.speakers.map(s => <span key={s.name} className="font-semibold text-slate-200">{s.name}</span>)}
                </div>
              </div>
              <div className="md:col-span-4 border-l border-slate-800 pl-6 space-y-2">
                <div className="flex items-center gap-3 text-slate-300">
                  <span className="text-sm font-bold">{session.startTime} - {session.endTime}</span>
                  <span className="text-xs text-slate-500">{DATE_LABELS[session.date]}</span>
                </div>
                <div className="text-sm text-slate-400">{session.venue}</div>
              </div>
              <div className="md:col-span-3 flex justify-end gap-3">
                <button onClick={() => toggleSave(session.id)} className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${savedSessionIds.includes(session.id) ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
                  {savedSessionIds.includes(session.id) ? 'Saved' : 'Save'}
                </button>
                <button onClick={() => loadSessionDetails(session)} className="px-6 py-2.5 bg-[#1e293b] border border-slate-700 hover:border-blue-500/50 text-white rounded-xl text-sm font-semibold transition-all">
                  Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8 pb-10">
          {[...Array(totalPages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)} className={`w-10 h-10 rounded-lg text-sm font-bold transition-all ${page === i + 1 ? 'bg-blue-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-500'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {detailsSession && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0b1120] border border-slate-800 rounded-[32px] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-[0_0_50px_-12px_rgba(59,130,246,0.3)] border-slate-800">
            <div className="p-8 space-y-8">
              <div className="flex justify-between items-start">
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-blue-600/10 text-blue-400 rounded-full text-xs font-bold uppercase tracking-widest">{detailsSession.type}</span>
                    <span className="px-3 py-1 bg-slate-800 text-slate-400 rounded-full text-xs font-bold">{DATE_LABELS[detailsSession.date]} | {detailsSession.startTime}</span>
                  </div>
                  <h2 className="text-3xl font-extrabold text-white leading-tight">{detailsSession.title}</h2>
                  <p className="text-slate-400 leading-relaxed text-lg">{detailsSession.description}</p>
                </div>
                <button onClick={() => setDetailsSession(null)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l18 18" /></svg>
                </button>
              </div>

              <div className="border-t border-slate-800 pt-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                    <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    Session Speakers
                  </h3>
                  {isResearching && (
                    <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-widest animate-pulse">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                      Optimizing Profiles...
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {detailsSession.speakers.map((speaker) => {
                    const cacheKey = `${speaker.name}_${speaker.org}`;
                    const bioData = speakerBios[cacheKey];

                    return (
                      <div key={speaker.name} className="bg-slate-900/50 border border-slate-800/80 p-6 rounded-2xl space-y-4 hover:border-blue-500/20 transition-all">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-lg font-bold text-white">{speaker.name}</h4>
                            <p className="text-sm text-blue-500 font-medium">
                              {bioData?.verifiedOrg || speaker.org}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">{speaker.role}</p>
                          </div>
                          {bioData?.linkedin && bioData.linkedin !== "[Linkedin Not available]" ? (
                            <a href={bioData.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 bg-blue-600/10 rounded-lg text-blue-400 hover:bg-blue-600 transition-all hover:text-white">
                              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                            </a>
                          ) : (
                            <span className="text-[10px] text-slate-600 font-bold uppercase px-2 py-1 bg-slate-800 rounded border border-slate-700">No LinkedIn</span>
                          )}
                        </div>
                        
                        {!bioData && isResearching ? (
                          <div className="space-y-2 animate-pulse">
                            <div className="h-3 bg-slate-800 rounded w-full"></div>
                            <div className="h-3 bg-slate-800 rounded w-5/6"></div>
                            <div className="h-3 bg-slate-800 rounded w-4/6"></div>
                          </div>
                        ) : bioData ? (
                          <div className="space-y-4">
                            <p className="text-sm text-slate-300 leading-relaxed italic border-l-2 border-blue-600/30 pl-3">"{bioData.bio}"</p>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-600 italic">Processing profile...</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-4 border-t border-slate-800 pt-8">
                <button onClick={() => toggleSave(detailsSession.id)} className="px-8 py-3 bg-slate-800 rounded-2xl text-sm font-bold text-slate-300 hover:bg-slate-700 transition-colors">
                  {savedSessionIds.includes(detailsSession.id) ? 'Remove from Schedule' : 'Save Session'}
                </button>
                <button onClick={() => setDetailsSession(null)} className="px-8 py-3 bg-blue-600 rounded-2xl text-sm font-bold text-white shadow-xl shadow-blue-900/40 hover:bg-blue-500 transition-colors">
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionBrowser;
