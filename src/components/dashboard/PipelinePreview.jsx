import React from 'react';
import { UserPlus, ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const stages = [
  { key: 'new', label: 'New', color: 'bg-blue-500', light: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
  { key: 'contacted', label: 'Contacted', color: 'bg-violet-500', light: 'bg-violet-500/10 text-violet-600 dark:text-violet-400' },
  { key: 'qualified', label: 'Qualified', color: 'bg-amber-500', light: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  { key: 'converted', label: 'Converted', color: 'bg-emerald-500', light: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  { key: 'lost', label: 'Lost', color: 'bg-red-400', light: 'bg-red-500/10 text-red-500 dark:text-red-400' },
];

export default function PipelinePreview({ leads = [] }) {
  const total = leads.length || 1;
  const stageCounts = stages.map(s => ({
    ...s,
    count: leads.filter(l => l.status === s.key).length,
  }));

  const recentLeads = leads.slice(0, 4);

  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/40">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-blue-500/10 flex items-center justify-center">
            <UserPlus className="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">CRM Pipeline</h3>
            <p className="text-[11px] text-muted-foreground">{leads.length} total leads</p>
          </div>
        </div>
        <Link to="/leads" className="text-[11px] font-medium text-primary hover:underline flex items-center gap-0.5">
          Manage <ChevronRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="p-5 space-y-5">
        {/* Funnel stages */}
        <div className="space-y-2">
          {stageCounts.map((stage, i) => (
            <div key={stage.key} className="flex items-center gap-3 group">
              <div className="w-20 shrink-0">
                <p className={cn("text-[11px] font-medium text-right px-2 py-0.5 rounded-md", stage.light)}>{stage.label}</p>
              </div>
              <div className="flex-1 h-6 bg-muted/50 rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-700", stage.color)}
                  style={{ width: `${Math.max((stage.count / total) * 100, stage.count > 0 ? 4 : 0)}%` }}
                />
              </div>
              <span className="w-6 text-right text-[12px] font-semibold text-foreground shrink-0">{stage.count}</span>
            </div>
          ))}
        </div>

        {/* Separator */}
        <div className="border-t border-border/40" />

        {/* Recent leads */}
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Recent</p>
          {recentLeads.length === 0 && (
            <p className="text-[12px] text-muted-foreground text-center py-3">No leads yet</p>
          )}
          {recentLeads.map(lead => {
            const stage = stages.find(s => s.key === lead.status);
            return (
              <div key={lead.id} className="flex items-center gap-2.5 py-1.5 hover:bg-muted/30 -mx-2 px-2 rounded-lg transition-colors cursor-default">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-[9px] font-bold text-primary">{lead.name?.[0]?.toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium truncate">{lead.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{lead.business_interest || lead.email}</p>
                </div>
                {stage && (
                  <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded-md shrink-0", stage.light)}>
                    {stage.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}