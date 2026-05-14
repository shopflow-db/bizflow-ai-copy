import React from 'react';
import { GitBranch, Zap, Mail, Phone, Clock, CheckCircle2, Play, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

const triggerIcons = {
  new_lead: Zap,
  booking_created: CheckCircle2,
  no_response_24h: Clock,
  no_response_48h: Clock,
  booking_missed: Phone,
  booking_tomorrow: Phone,
  lead_cold: Mail,
  payment_overdue: Mail,
};

const actionColors = {
  send_email: { bg: 'bg-blue-500/8', text: 'text-blue-500 dark:text-blue-400' },
  schedule_call: { bg: 'bg-violet-500/8', text: 'text-violet-500 dark:text-violet-400' },
  send_message: { bg: 'bg-emerald-500/8', text: 'text-emerald-500 dark:text-emerald-400' },
  send_reminder: { bg: 'bg-amber-500/8', text: 'text-amber-500 dark:text-amber-400' },
  update_lead_status: { bg: 'bg-primary/8', text: 'text-primary' },
  create_followup_task: { bg: 'bg-purple-500/8', text: 'text-purple-500 dark:text-purple-400' },
};

export default function WorkflowCards({ automationRules = [] }) {
  const active = automationRules.filter(r => r.is_active).slice(0, 4);
  const inactive = automationRules.filter(r => !r.is_active).slice(0, 2);
  const shown = [...active, ...inactive].slice(0, 4);

  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/40">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
            <GitBranch className="h-3.5 w-3.5 text-violet-500 dark:text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Automation Workflows</h3>
            <p className="text-[11px] text-muted-foreground">{active.length} active rules</p>
          </div>
        </div>
        <Link to="/automation" className="text-[11px] font-medium text-primary hover:underline">View all</Link>
      </div>

      <div className="p-5 space-y-2.5">
        {shown.length === 0 && (
          <div className="text-center py-8">
            <GitBranch className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No workflows yet</p>
            <Link to="/automation" className="text-[12px] text-primary mt-1 inline-block hover:underline">Create your first automation →</Link>
          </div>
        )}

        {shown.map((rule) => {
          const TriggerIcon = triggerIcons[rule.trigger] || Zap;
          const actionStyle = actionColors[rule.action] || actionColors.send_email;
          return (
            <div
              key={rule.id}
              className={cn(
                "group flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm",
                rule.is_active ? "border-border/50 bg-muted/20 hover:bg-muted/40" : "border-border/30 bg-muted/10 opacity-60"
              )}
            >
              <div className={cn("h-8 w-8 rounded-xl flex items-center justify-center shrink-0", rule.is_active ? "bg-primary/8" : "bg-muted")}>
                <TriggerIcon className={cn("h-3.5 w-3.5", rule.is_active ? "text-primary" : "text-muted-foreground")} />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium truncate">{rule.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] text-muted-foreground capitalize">{rule.trigger?.replace(/_/g, ' ')}</span>
                  <span className="text-muted-foreground/30 text-[10px]">→</span>
                  <span className={cn("text-[10px] font-medium capitalize px-1.5 py-0.5 rounded-md", actionStyle.bg, actionStyle.text)}>
                    {rule.action?.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              <div className={cn(
                "flex items-center gap-1 shrink-0 text-[10px] font-medium px-2 py-1 rounded-lg",
                rule.is_active
                  ? "bg-emerald-500/8 text-emerald-600 dark:text-emerald-400"
                  : "bg-muted text-muted-foreground"
              )}>
                {rule.is_active ? <Play className="h-2.5 w-2.5" /> : <Pause className="h-2.5 w-2.5" />}
                {rule.is_active ? 'Active' : 'Paused'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}