import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import { TrendingUp, BarChart2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border/60 rounded-xl px-3 py-2 shadow-xl text-xs">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} className="font-semibold text-foreground">
          {typeof p.value === 'number' && p.name === 'value' ? `$${p.value.toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
};

const revenueData = [
  { name: 'Mon', value: 1200 },
  { name: 'Tue', value: 2100 },
  { name: 'Wed', value: 1700 },
  { name: 'Thu', value: 3200 },
  { name: 'Fri', value: 2600 },
  { name: 'Sat', value: 3800 },
  { name: 'Sun', value: 2400 },
];

export default function AnalyticsWidget({ bookings = [] }) {
  const completedRevenue = bookings.filter(b => b.status === 'completed').length * 150;

  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/40">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Revenue Trend</h3>
            <p className="text-[11px] text-muted-foreground">Last 7 days</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-base font-bold">${completedRevenue.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground">Est. total</p>
        </div>
      </div>

      <div className="p-5 pb-3">
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={revenueData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(234,89%,65%)" stopOpacity={0.2} />
                <stop offset="100%" stopColor="hsl(234,89%,65%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="hsl(var(--border))" vertical={false} opacity={0.5} />
            <XAxis
              dataKey="name"
              fontSize={10}
              stroke="hsl(var(--muted-foreground))"
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              fontSize={10}
              stroke="hsl(var(--muted-foreground))"
              tickLine={false}
              axisLine={false}
              tickFormatter={v => `$${v / 1000}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="hsl(234,89%,65%)"
              strokeWidth={2}
              fill="url(#revGrad)"
              dot={false}
              activeDot={{ r: 4, fill: 'hsl(234,89%,65%)', strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}