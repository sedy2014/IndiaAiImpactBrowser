
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Session } from '../types';
import { geminiService } from '../services/gemini';
import { exportSessionsToExcel } from '../utils';

const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionDisplayLimit, setSessionDisplayLimit] = useState<Record<number, number>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    "Workshops on Generative AI?",
    "Sessions by NVIDIA or Microsoft?",
    "What's happening on Feb 17 at Bharat Mandapam?",
    "Top panels on AI Ethics and Policy?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await geminiService.querySummit(text, messages.map(m => ({ role: m.role, content: m.content })));
      
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: response.answer,
        sessions: response.sessions,
        timestamp: new Date(),
        tokensUsed: response.tokensUsed
      };

      setMessages(prev => [...prev, assistantMsg]);
      // Initialize display limit for this message index (top 3 initially)
      setSessionDisplayLimit(prev => ({ ...prev, [messages.length + 1]: 3 }));
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateDisplayLimit = (msgIndex: number, newLimit: number) => {
    setSessionDisplayLimit(prev => ({ ...prev, [msgIndex]: newLimit }));
  };

  return (
    <div className="h-[calc(100vh-160px)] flex flex-col max-w-5xl mx-auto border border-slate-800 rounded-3xl overflow-hidden bg-slate-900/30 backdrop-blur-xl">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center animate-bounce shadow-2xl shadow-blue-900/40">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">How can I help you today?</h2>
              <p className="text-slate-500 max-w-sm">Search through 120+ sessions, find speakers, or plan your schedule for the India AI Impact Summit 2026.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-lg">
              {suggestedQuestions.map(q => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full text-sm text-slate-300 transition-all hover:scale-105 active:scale-95"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] space-y-4 animate-in slide-in-from-bottom-2 duration-300`}>
              {/* Message Bubble */}
              <div className={`p-5 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                  : 'bg-slate-800 border border-slate-700 text-slate-200'
              }`}>
                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                {msg.tokensUsed !== undefined && (
                  <div className="mt-4 pt-3 border-t border-slate-700 flex justify-between items-center opacity-60">
                    <span className="text-[10px] font-bold uppercase tracking-widest">Gemini 3.0 Flash</span>
                    <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded-full border border-slate-700">~{msg.tokensUsed} tokens</span>
                  </div>
                )}
              </div>

              {/* Progressive Session Cards */}
              {msg.sessions && msg.sessions.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Recommended Sessions</h5>
                    {msg.sessions.length > 0 && (
                      <button 
                        onClick={() => exportSessionsToExcel(msg.sessions || [], msg.content)}
                        className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-bold group"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Export All ({msg.sessions.length})
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {msg.sessions.slice(0, sessionDisplayLimit[idx] || 3).map(session => (
                      <div key={session.id} className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl hover:border-blue-600/50 transition-all flex justify-between items-start group">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-blue-500 uppercase tracking-tighter">{session.date}</p>
                          <h6 className="font-bold text-slate-100 group-hover:text-blue-400 transition-colors">{session.title}</h6>
                          <p className="text-xs text-slate-500">{session.startTime} - {session.endTime} | {session.venue}</p>
                        </div>
                        <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Progressive Controls */}
                  {msg.sessions.length > (sessionDisplayLimit[idx] || 3) && (
                    <div className="flex flex-col items-center gap-3 py-4 border-t border-slate-800/50 mt-4">
                      <p className="text-xs text-slate-500 font-medium">Found {msg.sessions.length - (sessionDisplayLimit[idx] || 3)} more sessions</p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => updateDisplayLimit(idx, 8)}
                          className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-slate-300 border border-slate-700 transition-all"
                        >
                          Show More
                        </button>
                        <button 
                          onClick={() => updateDisplayLimit(idx, 20)}
                          className="px-4 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 rounded-lg text-xs font-bold text-blue-400 border border-blue-600/20 transition-all"
                        >
                          Show All
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 border border-slate-700 p-5 rounded-2xl space-y-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest animate-pulse">Consulting Gemini 3.0 Flash...</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-slate-800 bg-slate-900/50 backdrop-blur-md">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="relative flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about the India AI Impact Summit..."
            disabled={isLoading}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all pr-16"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-all active:scale-95 shadow-lg shadow-blue-900/30"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
        <p className="text-[10px] text-center text-slate-500 mt-4 uppercase tracking-widest font-bold">
          Hybrid Search Powered by Gemini 3.0 Flash
        </p>
      </div>
    </div>
  );
};

export default AIChat;
