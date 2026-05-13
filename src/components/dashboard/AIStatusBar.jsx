import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Bot, Phone, MessageSquare, CalendarCheck, UserPlus, BarChart2, Zap, Clock } from 'lucide-react';

const STATUSES = [
  { id: 'online', label: 'AI Employee Online', icon: Bot, color: 'text-success', pulse: 'bg-success' },
  { id: 'processing', label: 'Processing Client Request', icon: Zap, color: 'text-yellow-400', pulse: 'bg-yellow-400' },
  { id: 'responding', label: 'Responding to Customer', icon: MessageSquare, color: 'text-blue-400', pulse: 'bg-blue-400' },
  { id: 'scheduling', label: 'Scheduling Booking', icon: CalendarCheck, color: 'text-emerald-400', pulse: 'bg-emerald-400' },
  { id: 'followup', label: 'Following Up With Lead', icon: UserPlus, color: 'text-violet-400', pulse: 'bg-violet-400' },
  { id: 'call', label: 'Voice Call Active', icon: Phone, color: 'text-pink-400', pulse: 'bg-pink-400' },
  { id: 'analyzing', label: 'Analyzing Revenue Data', icon: BarChart2, color: 'text-cyan-400', pulse: 'bg-cyan-400' },
  { id: 'idle', label: 'Idle / Waiting', icon: Clock, color: 'text-muted-foreground', pulse: 'bg-muted-foreground' },
];

export default function AIStatusBar({ activityCount = 0, activeConversations = 0, activeRules = 0 }) {
  const [statusIndex, setStatusIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setStatusIndex(prev => {
          // Bias toward online, processing, responding
          const weights = [4, 2, 2, 1, 1, 1, 1, 1];
          const pool = [];
          STATUSES.forEach((_, i) => { for (let w = 0; w < weights[i]; w++) pool.push(i); });
          let next = pool[Math.floor(Math.random() * pool.length)];
          if (next === prev) next = (next + 1) % STATUSES.length;
          return next;
        });
        setVisible(true);
      }, 300);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const status = STATUSES[statusIndex];
  const Icon = status.icon;

  return (
    <div className="flex flex-col gap-1.5">
      {/* Status pill */}
      <div className={cn(
        "inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full border transition-all duration-500",
        "bg-card/80 backdrop-blur-sm border-border/50",
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
      )}>
        <span className="relative flex h-2 w-2">
          <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", status.pulse)} />
          <span className={cn("relative inline-flex rounded-full h-2 w-2", status.pulse)} />
        </span>
        <Icon className={cn("h-3 w-3", status.color)} />
        <span className={cn("text-[11px] font-semibold uppercase tracking-widest", status.color)}>
          {status.label}
        </span>
      </div>
      <h1 className="text-2xl font-black tracking-tight">Business Overview</h1>
      <p className="text-sm text-muted-foreground">
        <span className="text-foreground font-semibold">{activityCount}</span> AI actions ·{' '}
        <span className="text-foreground font-semibold">{activeRules}</span> automations ·{' '}
        <span className="text-foreground font-semibold">{activeConversations}</span> live conversations
      </p>
    </div>
  );
}