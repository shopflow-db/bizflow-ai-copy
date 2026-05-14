import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);
  const isString = typeof value === 'string';

  useEffect(() => {
    if (isString) return;
    const end = parseInt(value) || 0;
    if (end === 0) { setDisplay(0); return; }
    let start = 0;
    const duration = 800;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplay(end); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value]);

  if (isString) return <span>{value}</span>;
  return <span>{display.toLocaleString()}</span>;
}

export default function MetricCard({ title, value, sub, icon: Icon, accent = 'blue', trend, trendUp, to }) {
  const colors = {
    blue: { icon: 'text-blue-500 dark:text-blue-400', bg: 'bg-blue-500/8', border: 'hover:border-blue-500/25', glow: 'hover:shadow-blue-500/8' },
    violet: { icon: 'text-violet-500 dark:text-violet-400', bg: 'bg-violet-500/8', border: 'hover:border-violet-500/25', glow: 'hover:shadow-violet-500/8' },
    emerald: { icon: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-500/8', border: 'hover:border-emerald-500/25', glow: 'hover:shadow-emerald-500/8' },
    amber: { icon: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/8', border: 'hover:border-amber-500/25', glow: 'hover:shadow-amber-500/8' },
  };
  const c = colors[accent] || colors.blue;

  const card = (
    <div className={cn(
      "group relative rounded-2xl border border-border/50 bg-card p-5 transition-all duration-300 cursor-pointer overflow-hidden",
      "hover:shadow-lg hover:-translate-y-0.5",
      c.border, c.glow
    )}>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at top right, rgba(255,255,255,0.02) 0%, transparent 70%)' }} />

      <div className="flex items-start justify-between mb-4">
        <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", c.bg)}>
          <Icon className={cn("h-4 w-4", c.icon)} />
        </div>
        {trendUp !== undefined && (
          <div className={cn(
            "flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-md",
            trendUp ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/8" : "text-red-500 dark:text-red-400 bg-red-500/8"
          )}>
            {trendUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {trend}
          </div>
        )}
      </div>

      <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest mb-1.5">{title}</p>
      <p className="text-2xl font-bold tracking-tight text-foreground">
        <AnimatedNumber value={value} />
      </p>
      {sub && <p className="text-[12px] text-muted-foreground mt-1.5 leading-relaxed">{sub}</p>}
    </div>
  );

  if (to) return <Link to={to}>{card}</Link>;
  return card;
}