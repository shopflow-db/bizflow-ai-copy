import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';
import { Cpu, Zap, Shield, RefreshCw, ChevronRight } from 'lucide-react';

const JARVIS_PHRASES = [
  "All systems nominal. Standing by.",
  "Monitoring 247 data points. No anomalies detected.",
  "Neural pathways optimized. Ready for command.",
  "Business intelligence active. Processing...",
  "Threat assessment complete. Proceeding.",
];

function ScanLine() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
      <div
        className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
        style={{ animation: 'scanline 4s linear infinite' }}
      />
    </div>
  );
}

function HexRing({ size = 80, color = '#22d3ee', speed = 8 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" className="absolute" style={{ animation: `spin ${speed}s linear infinite` }}>
      <polygon
        points="40,4 72,22 72,58 40,76 8,58 8,22"
        fill="none"
        stroke={color}
        strokeWidth="0.8"
        strokeDasharray="8 4"
        opacity="0.5"
      />
    </svg>
  );
}

function ArcReactor() {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 120, height: 120 }}>
      {/* Outer rings */}
      <HexRing size={120} color="#22d3ee" speed={12} />
      <HexRing size={96} color="#818cf8" speed={-8} />
      <HexRing size={72} color="#22d3ee" speed={5} />

      {/* Core glow */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-10 h-10 rounded-full bg-cyan-400/20 border border-cyan-400/40 flex items-center justify-center"
          style={{ boxShadow: '0 0 20px #22d3ee80, 0 0 40px #22d3ee40, inset 0 0 15px #22d3ee30' }}>
          <div className="w-5 h-5 rounded-full bg-cyan-300/90"
            style={{ boxShadow: '0 0 12px #22d3ee, 0 0 24px #22d3ee80' }} />
        </div>
      </div>

      {/* Orbiting dots */}
      {[0, 60, 120, 180, 240, 300].map((deg, i) => (
        <div key={i} className="absolute inset-0 flex items-center justify-center"
          style={{ transform: `rotate(${deg}deg)`, animation: `spin 6s linear infinite` }}>
          <div className="absolute top-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400"
            style={{ boxShadow: '0 0 6px #22d3ee' }} />
        </div>
      ))}
    </div>
  );
}

function TypewriterText({ text, speed = 30 }) {
  const [displayed, setDisplayed] = useState('');
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setDisplayed('');
    setIdx(0);
  }, [text]);

  useEffect(() => {
    if (idx < text.length) {
      const t = setTimeout(() => {
        setDisplayed(prev => prev + text[idx]);
        setIdx(i => i + 1);
      }, speed);
      return () => clearTimeout(t);
    }
  }, [idx, text, speed]);

  return (
    <span>
      {displayed}
      {idx < text.length && <span className="animate-pulse text-cyan-400">|</span>}
    </span>
  );
}

export default function JarvisPanel({ leads = [], bookings = [], customers = [], calls = [], activityLogs = [] }) {
  const [briefing, setBriefing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [scanKey, setScanKey] = useState(0);

  // Rotate JARVIS status phrases
  useEffect(() => {
    const t = setInterval(() => {
      setPhraseIdx(i => (i + 1) % JARVIS_PHRASES.length);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const generateBriefing = async () => {
    setLoading(true);
    setBriefing(null);
    setScanKey(k => k + 1);
    const newLeads = leads.filter(l => l.status === 'new').length;
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;
    const converted = leads.filter(l => l.status === 'converted').length;
    const convRate = leads.length > 0 ? Math.round((converted / leads.length) * 100) : 0;
    const completedCalls = calls.filter(c => c.status === 'completed').length;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are J.A.R.V.I.S. — the AI business intelligence system. Speak in Tony Stark's JARVIS voice: precise, calm, slightly witty, highly intelligent. Provide a smart business briefing based on this data:

- Total leads: ${leads.length} (${newLeads} new, ${converted} converted, ${convRate}% conversion rate)
- Bookings: ${bookings.length} total (${pendingBookings} pending approval)
- Customers: ${customers.length} total
- AI Calls: ${calls.length} (${completedCalls} completed)
- AI Activity events today: ${activityLogs.length}

Generate exactly 4 briefing items. Each item has:
1. A "priority" field: "critical", "warning", or "optimal"
2. A "label" field (3-5 words, all caps, like a system status)
3. A "detail" field (1 short sentence in JARVIS tone — intelligent, actionable, slightly dry wit)

Be specific with the numbers. Sound like JARVIS analyzing Iron Man's mission.`,
      response_json_schema: {
        type: 'object',
        properties: {
          greeting: { type: 'string', description: 'A short JARVIS-style opening line (max 12 words)' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                priority: { type: 'string', enum: ['critical', 'warning', 'optimal'] },
                label: { type: 'string' },
                detail: { type: 'string' },
              }
            }
          }
        }
      }
    });
    setBriefing(result);
    setLoading(false);
  };

  const priorityConfig = {
    critical: { color: 'text-red-400', border: 'border-red-500/30', bg: 'bg-red-500/8', dot: 'bg-red-400', glow: '#f87171' },
    warning: { color: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/8', dot: 'bg-amber-400', glow: '#fbbf24' },
    optimal: { color: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500/8', dot: 'bg-cyan-400', glow: '#22d3ee' },
  };

  return (
    <>
      <style>{`
        @keyframes scanline {
          0% { top: -2px; }
          100% { top: 100%; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-reverse {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        @keyframes jarvis-fade {
          from { opacity: 0; transform: translateX(-8px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .jarvis-item { animation: jarvis-fade 0.4s ease both; }
      `}</style>

      <div className="relative rounded-2xl overflow-hidden border border-cyan-500/20"
        style={{ background: 'linear-gradient(135deg, #020817 0%, #0a0f1e 50%, #060d1a 100%)' }}>

        <ScanLine key={scanKey} />

        {/* Corner accents */}
        {['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'].map((pos, i) => (
          <div key={i} className={`absolute ${pos} w-6 h-6 pointer-events-none`}
            style={{
              borderTop: i < 2 ? '1px solid rgba(34,211,238,0.4)' : 'none',
              borderBottom: i >= 2 ? '1px solid rgba(34,211,238,0.4)' : 'none',
              borderLeft: i % 2 === 0 ? '1px solid rgba(34,211,238,0.4)' : 'none',
              borderRight: i % 2 === 1 ? '1px solid rgba(34,211,238,0.4)' : 'none',
            }} />
        ))}

        {/* Ambient glow blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative p-6">
          {/* Header row */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">J.A.R.V.I.S. ONLINE</span>
              </div>
              <h2 className="text-lg font-black tracking-tight" style={{ color: '#e0f7ff' }}>
                AI Intelligence Briefing
              </h2>
              <p className="text-[11px] mt-0.5 text-cyan-400/60">
                <TypewriterText key={phraseIdx} text={JARVIS_PHRASES[phraseIdx]} speed={40} />
              </p>
            </div>

            {/* Arc Reactor */}
            <div className="relative shrink-0">
              <ArcReactor />
            </div>
          </div>

          {/* Main content */}
          {!briefing && !loading && (
            <div className="text-center py-6">
              <p className="text-[13px] text-cyan-400/50 mb-4 font-medium">
                Request intelligence analysis to activate briefing
              </p>
              <button
                onClick={generateBriefing}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 hover:scale-[1.03] active:scale-[0.97]"
                style={{
                  background: 'linear-gradient(135deg, rgba(34,211,238,0.15), rgba(129,140,248,0.15))',
                  border: '1px solid rgba(34,211,238,0.3)',
                  color: '#67e8f9',
                  boxShadow: '0 0 20px rgba(34,211,238,0.1)',
                }}>
                <Cpu className="h-4 w-4" />
                Activate JARVIS Briefing
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {loading && (
            <div className="py-8 space-y-3">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map(i => (
                    <div key={i} className="w-1 bg-cyan-400 rounded-full"
                      style={{
                        height: `${12 + Math.random() * 20}px`,
                        animation: `pulse ${0.5 + i * 0.1}s ease-in-out infinite alternate`,
                        opacity: 0.7,
                      }} />
                  ))}
                </div>
                <span className="text-[12px] text-cyan-400 font-semibold tracking-wider uppercase">Analyzing business data...</span>
              </div>
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-12 rounded-xl bg-cyan-500/5 border border-cyan-500/10 animate-pulse"
                  style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
          )}

          {briefing && (
            <div className="space-y-3">
              {briefing.greeting && (
                <p className="text-[13px] font-semibold mb-4 italic"
                  style={{ color: '#94e6f7' }}>
                  "{briefing.greeting}"
                </p>
              )}

              {briefing.items?.map((item, i) => {
                const cfg = priorityConfig[item.priority] || priorityConfig.optimal;
                return (
                  <div key={i} className={cn("jarvis-item flex items-start gap-3 p-3.5 rounded-xl border transition-all", cfg.bg, cfg.border)}
                    style={{ animationDelay: `${i * 0.1}s` }}>
                    <div className="flex items-center gap-2 shrink-0 mt-0.5">
                      <div className={cn("h-2 w-2 rounded-full", cfg.dot)}
                        style={{ boxShadow: `0 0 6px ${cfg.glow}` }} />
                      <span className={cn("text-[10px] font-black uppercase tracking-wider", cfg.color)}>
                        {item.label}
                      </span>
                    </div>
                    <p className="text-[12px] text-slate-300 leading-relaxed">{item.detail}</p>
                  </div>
                );
              })}

              <button
                onClick={generateBriefing}
                className="mt-2 flex items-center gap-1.5 text-[11px] text-cyan-500/60 hover:text-cyan-400 transition-colors font-medium">
                <RefreshCw className="h-3 w-3" />
                Refresh analysis
              </button>
            </div>
          )}

          {/* Bottom status bar */}
          <div className="mt-5 pt-4 border-t border-cyan-500/10 flex items-center justify-between">
            {[
              { icon: Shield, label: 'SECURE', color: 'text-cyan-400' },
              { icon: Cpu, label: 'PROCESSING', color: 'text-indigo-400' },
              { icon: Zap, label: 'OPTIMAL', color: 'text-emerald-400' },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-1.5">
                <s.icon className={cn("h-3 w-3", s.color)} />
                <span className={cn("text-[9px] font-black tracking-widest", s.color)}>{s.label}</span>
              </div>
            ))}
            <span className="text-[9px] text-cyan-500/30 font-mono">
              {new Date().toLocaleTimeString('en-US', { hour12: false })}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}