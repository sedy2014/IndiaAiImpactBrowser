
import React, { useMemo, useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { MOCK_SESSIONS, DATE_LABELS, RECOMMENDED_PATHS } from '../constants';
import { exportSessionsToExcel } from '../utils';
import { Page, Session } from '../types';

interface AnalyticsProps {
  onFilterChange: (s: string) => void;
  setPage: (p: Page) => void;
  globalFilter: string;
}

enum AnalyticsTab { OVERVIEW, NETWORK, PATHS, GEOGRAPHIC, AGENDA }

const Analytics: React.FC<AnalyticsProps> = ({ onFilterChange, setPage }) => {
  const [activeTab, setActiveTab] = useState(AnalyticsTab.OVERVIEW);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [agendaConflict, setAgendaConflict] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('indiaai_saved_sessions');
    if (saved) setSavedIds(JSON.parse(saved));
  }, []);

  const SECTOR_COLORS: Record<string, string> = {
    'Government': '#10b981', 'Academia': '#3b82f6', 'Industry': '#8b5cf6', 'Startup': '#ec4899', 'NGO': '#f59e0b'
  };

  // --- Network Logic ---
  const networkData = useMemo(() => {
    const speakers = new Map<string, { count: number, sector: string, org: string }>();
    const connections: { source: string, target: string }[] = [];

    MOCK_SESSIONS.forEach(s => {
      s.speakers.forEach((sp, i) => {
        const current = speakers.get(sp.name) || { count: 0, sector: sp.sector || 'Industry', org: sp.org };
        speakers.set(sp.name, { ...current, count: current.count + 1 });
        
        s.speakers.slice(i + 1).forEach(other => {
          connections.push({ source: sp.name, target: other.name });
        });
      });
    });

    const nodes = Array.from(speakers.entries()).map(([name, data], i) => ({
      id: name,
      ...data,
      x: 100 + Math.cos(i * 0.5) * 200 + Math.random() * 50,
      y: 100 + Math.sin(i * 0.5) * 200 + Math.random() * 50
    }));

    // Filter to top 30 for visual clarity in the limited SVG space
    return { nodes: nodes.slice(0, 30), links: connections.slice(0, 80) };
  }, [MOCK_SESSIONS]);

  // --- Map Logic ---
  const regionData = useMemo(() => {
    const counts: Record<string, number> = {};
    MOCK_SESSIONS.flatMap(s => s.speakers).forEach(sp => {
      const reg = sp.country || 'India';
      counts[reg] = (counts[reg] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [MOCK_SESSIONS]);

  const exportPersonalAgenda = () => {
    const filtered = MOCK_SESSIONS.filter(s => savedIds.includes(s.id));
    exportSessionsToExcel(filtered, "Personal_Agenda");
  };

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      {/* Tab Navigation */}
      <div className="flex bg-slate-900/50 p-1 rounded-2xl border border-slate-800 w-fit">
        {[
          { id: AnalyticsTab.OVERVIEW, label: 'Overview' },
          { id: AnalyticsTab.NETWORK, label: 'Speaker Network' },
          { id: AnalyticsTab.PATHS, label: 'Learning Paths' },
          { id: AnalyticsTab.GEOGRAPHIC, label: 'Global Reach' },
          { id: AnalyticsTab.AGENDA, label: 'Agenda Builder' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === AnalyticsTab.OVERVIEW && (
        <div className="space-y-10 animate-in slide-in-from-left-4 duration-300">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard label="Total Impact" value={MOCK_SESSIONS.length} trend="SESSIONS" />
            <StatCard label="Global Access" value="23" trend="COUNTRIES" />
            <StatCard label="AI Clusters" value="14" trend="TOPICS" />
            <StatCard label="Collaborators" value="18" trend="ORGS" />
          </div>
          <div className="bg-[#0b1120] border border-slate-800 rounded-[32px] p-8">
            <h4 className="text-xl font-bold mb-6">Summit Density Analysis</h4>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MOCK_SESSIONS.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="startTime" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                  <Bar dataKey="id" name="Concurrent Sessions" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === AnalyticsTab.NETWORK && (
        <div className="bg-[#0b1120] border border-slate-800 rounded-[32px] p-8 space-y-6 animate-in zoom-in-95 duration-300">
          <div className="flex justify-between items-end">
            <div>
              <h4 className="text-2xl font-bold text-white">Speaker Ecosystem</h4>
              <p className="text-slate-500 text-sm">Visualizing cross-sector collaborations. Hover nodes to identify connectors.</p>
            </div>
            <div className="flex gap-4">
              {Object.entries(SECTOR_COLORS).map(([s, c]) => (
                <div key={s} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: c }}></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">{s}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="h-[600px] border border-slate-800 rounded-2xl relative bg-slate-950/50 overflow-hidden">
            <svg viewBox="0 0 500 400" className="w-full h-full">
              {/* Layer 1: Links (Background) */}
              {networkData.links.map((link, i) => {
                const s = networkData.nodes.find(n => n.id === link.source);
                const t = networkData.nodes.find(n => n.id === link.target);
                if (!s || !t) return null;
                return <line key={i} x1={s.x} y1={s.y} x2={t.x} y2={t.y} stroke="#1e293b" strokeWidth="0.8" opacity="0.4" />;
              })}

              {/* Layer 2: Nodes */}
              {networkData.nodes.map(node => (
                <circle 
                  key={`node-${node.id}`}
                  cx={node.x} 
                  cy={node.y} 
                  r={4 + node.count * 1.5} 
                  fill={SECTOR_COLORS[node.sector] || '#3b82f6'} 
                  className="transition-all duration-300 hover:ring-4 hover:ring-white/40 cursor-pointer"
                />
              ))}

              {/* Layer 3: Labels (Foreground - Always on top) */}
              {networkData.nodes.map(node => (
                <g key={`label-${node.id}`} className="pointer-events-none">
                  {/* Backdrop for text to ensure visibility against overlapping lines */}
                  <text 
                    x={node.x} 
                    y={node.y - (node.count * 1.5 + 8)} 
                    textAnchor="middle" 
                    fill="#000000" 
                    fontSize="9" 
                    fontWeight="black" 
                    stroke="#000000"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    className="opacity-0 group-hover:opacity-40 transition-opacity"
                  >
                    {node.id}
                  </text>
                  <text 
                    x={node.x} 
                    y={node.y - (node.count * 1.5 + 8)} 
                    textAnchor="middle" 
                    fill="#ffffff" 
                    fontSize="9" 
                    fontWeight="black" 
                    className="opacity-100 transition-all drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]"
                    style={{ paintOrder: 'stroke fill' }}
                  >
                    {node.id}
                  </text>
                </g>
              ))}
            </svg>
            <div className="absolute bottom-6 right-6 bg-slate-900/80 p-4 rounded-xl border border-slate-800 backdrop-blur-sm">
              <p className="text-xs font-bold text-blue-400 mb-1">NETWORK INSIGHT</p>
              <p className="text-xs text-slate-400">Most connected: <span className="text-white">Satya Nadella</span> (8 shared panels)</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === AnalyticsTab.PATHS && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-300">
          {RECOMMENDED_PATHS.map(path => (
            <div key={path.id} className="bg-[#0b1120] border border-slate-800 rounded-[32px] p-8 space-y-6 flex flex-col hover:border-blue-500/30 transition-all">
              <div className="w-14 h-14 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-400">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path.icon} /></svg>
              </div>
              <div className="flex-1">
                <h5 className="text-xl font-bold text-white mb-2">{path.name}</h5>
                <p className="text-slate-500 text-sm mb-6">{path.description}</p>
                <div className="space-y-3">
                  {path.sessionIds.map((id, i) => {
                    const s = MOCK_SESSIONS.find(ms => ms.id === id);
                    return s ? (
                      <div key={id} className="flex gap-4 items-start relative group">
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-500">{i + 1}</div>
                          {i < path.sessionIds.length - 1 && <div className="w-px h-10 bg-slate-800"></div>}
                        </div>
                        <div className="pb-4">
                          <p className="text-xs font-bold text-blue-500">{s.startTime}</p>
                          <p className="text-sm font-semibold text-slate-300 line-clamp-1">{s.title}</p>
                        </div>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
              <button onClick={() => setSavedIds(prev => [...new Set([...prev, ...path.sessionIds])])} className="w-full py-3 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-500 transition-colors">Add to My Agenda</button>
            </div>
          ))}
        </div>
      )}

      {activeTab === AnalyticsTab.GEOGRAPHIC && (
        <div className="bg-[#0b1120] border border-slate-800 rounded-[32px] p-8 space-y-8 animate-in fade-in duration-500">
          <div className="flex justify-between items-center">
            <h4 className="text-2xl font-bold text-white">Global Reach Index</h4>
            <div className="px-4 py-2 bg-slate-900 rounded-full border border-slate-800 text-xs font-bold text-blue-400">67 Global South Representatives</div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 h-[450px]">
            <div className="flex flex-col justify-center space-y-6">
              {regionData.sort((a,b) => b.value - a.value).map(reg => (
                <div key={reg.name} className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase">
                    <span className="text-slate-400">{reg.name}</span>
                    <span className="text-white">{reg.value} Speakers</span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: `${(reg.value / 40) * 100}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={regionData} dataKey="value" innerRadius={80} outerRadius={120} paddingAngle={5}>
                    {regionData.map((entry, index) => <Cell key={index} fill={['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'][index % 4]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                  <Legend iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === AnalyticsTab.AGENDA && (
        <div className="bg-[#0b1120] border border-slate-800 rounded-[32px] p-8 space-y-8 animate-in slide-in-from-right-4 duration-300">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-2xl font-bold text-white">Agenda Builder</h4>
              <p className="text-slate-500 text-sm">Design your personal summit roadmap with conflict detection</p>
            </div>
            <button onClick={exportPersonalAgenda} className="px-6 py-3 bg-blue-600 rounded-2xl text-sm font-bold shadow-lg shadow-blue-900/40">Export .ICS Calendar</button>
          </div>

          {agendaConflict && (
            <div className="p-4 bg-red-600/10 border border-red-600/20 rounded-xl text-red-400 text-sm font-bold animate-bounce">
              ⚠️ Scheduling Conflict: {agendaConflict}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {Object.keys(DATE_LABELS).map(date => (
              <div key={date} className="space-y-4">
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center text-xs font-black text-slate-400 uppercase tracking-widest">{DATE_LABELS[date]}</div>
                <div className="space-y-2 min-h-[400px] bg-slate-950/30 rounded-2xl p-2 border border-dashed border-slate-800">
                  {savedIds.map(id => MOCK_SESSIONS.find(s => s.id === id)).filter(s => s?.date === date).map(s => s && (
                    <div key={s.id} className="p-3 bg-blue-600/10 border border-blue-600/20 rounded-xl space-y-1 relative group">
                      <button onClick={() => {
                        const updated = savedIds.filter(sid => sid !== s.id);
                        setSavedIds(updated);
                        localStorage.setItem('indiaai_saved_sessions', JSON.stringify(updated));
                      }} className="absolute top-2 right-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                      <p className="text-[10px] font-bold text-blue-400">{s.startTime}</p>
                      <p className="text-[11px] font-bold text-slate-200 line-clamp-2">{s.title}</p>
                    </div>
                  ))}
                  <button onClick={() => { setPage(Page.BROWSE); onFilterChange(date); }} className="w-full py-3 border border-dashed border-slate-800 rounded-xl text-[10px] font-bold text-slate-600 hover:border-slate-600 transition-all">+ Add Session</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ label, value, trend }: { label: string, value: any, trend: string }) => (
  <div className="bg-[#0b1120] border border-slate-800/60 p-6 rounded-[24px] shadow-xl">
    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">{label}</p>
    <p className="text-3xl font-black text-white">{value}</p>
    <p className="text-xs text-blue-500 font-semibold mt-1">{trend}</p>
  </div>
);

export default Analytics;
