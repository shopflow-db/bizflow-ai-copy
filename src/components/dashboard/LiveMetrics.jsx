import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle, Zap, MessageSquare, CalendarCheck, Clock, DollarSign } from 'lucide-react';

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    let start = 0;
    const step = Math.ceil(value / 20);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(start);
    }, 30);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{display}</span>;
}

export default function LiveMetrics({ activityLogs = [], automationRules = [], conversations = [], bookings = [], calls = [] }) {
  const [responseMs, setResponseMs] = useState(320);

  // Simulate fluctuating response speed
  useEffect(() => {
    const iv = setInterval(() => {
      setResponseMs(280 + Math.floor(Math.random() * 180));
    }, 3500);
    return () => clearInterval(iv);
  }, []);

  const todayLogs = activityLogs.filter(l => {
    if (!l.created_date) return false;
    const d = new Date(l.created_date);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  });

  const metrics = [
    {
      label: 'Tasks Today',
      value: todayLogs.length || activityLogs.length,
      icon: CheckCircle,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      suffix: '',
    },
    {
      label: 'Automations',
      value: automationRules.filter(r => r.is_active).length,
      icon: Zap,
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
      suffix: ' active',
    },
    {
      label: 'Live Convos',
      value: conversations.filter(c => c.status === 'active').length,
      icon: MessageSquare,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      suffix: '',
    },
    {
      label: 'Bookings',
      value: bookings.filter(b => b.status === 'approved' || b.status === 'completed').length,
      icon: CalendarCheck,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10',
      suffix: ' processed',
    },
    {
      label: 'Response',
      value: responseMs,
      icon: Clock,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      suffix: 'ms',
      live: true,
    },
    {
      label: 'Est. Revenue',
      value: bookings.filter(b => b.status === 'completed').length * 150,
      icon: DollarSign,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      prefix: '$',
    },
  ];

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {metrics.map(m => (
        <div key={m.label} className={cn(
          "relative rounded-2xl border border-border/40 bg-card/60 backdrop-blur-sm p-3.5 text-center overflow-hidden",
          "group hover:border-border/70 hover:shadow-lg transition-all duration-300 cursor-default"
        )}>
          {/* Subtle top gradient accent */}
          <div className={cn("absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl opacity-60", m.bg)} />
          {m.live && (
            <span className="absolute top-2 right-2 h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-400" />
            </span>
          )}
          <div className={cn("h-8 w-8 rounded-xl mx-auto mb-2 flex items-center justify-center shadow-inner", m.bg)}>
            <m.icon className={cn("h-4 w-4", m.color)} />
          </div>
          <p className="text-lg font-black tracking-tight">
            {m.prefix || ''}<AnimatedNumber value={typeof m.value === 'number' ? m.value : 0} />{m.suffix || ''}
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight font-medium uppercase tracking-wide">{m.label}</p>
        </div>
      ))}
    </div>
  );
}