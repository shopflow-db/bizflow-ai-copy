import React from 'react';
import { MessageSquare, CalendarCheck, UserPlus, Phone, Zap, Mail, CheckCircle2, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

const actionConfig = {
  message_sent: { icon: MessageSquare, color: 'text-blue-500 dark:text-blue-400', bg: 'bg-blue-500/8' },
  booking_created: { icon: CalendarCheck, color: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-500/8' },
  booking_confirmed: { icon: CheckCircle2, color: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-500/8' },
  lead_captured: { icon: UserPlus, color: 'text-primary', bg: 'bg-primary/8' },
  lead_followup: { icon: Mail, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/8' },
  lead_converted: { icon: CheckCircle2, color: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-500/8' },
  call_made: { icon: Phone, color: 'text-violet-500 dark:text-violet-400', bg: 'bg-violet-500/8' },
  reminder_sent: { icon: Clock, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/8' },
  automation_triggered: { icon: Zap, color: 'text-primary', bg: 'bg-primary/8' },
};

const outcomeColors = {
  success: 'text-emerald-500 dark:text-emerald-400',
  pending: 'text-amber-500 dark:text-amber-400',
  failed: 'text-red-500 dark:text-red-400',
  no_response: 'text-muted-foreground',
};

export default function ActivityTimeline({ activityLogs = [] }) {
  const items = activityLogs.slice(0, 8);

  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/40">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <Clock className="h-3.5 w-3.5 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Activity Timeline</h3>
            <p className="text-[11px] text-muted-foreground">Recent AI actions</p>
          </div>
        </div>
        <Link to="/activity-log" className="text-[11px] font-medium text-primary hover:underline">View all</Link>
      </div>

      <div className="px-5 py-4">
        {items.length === 0 && (
          <div className="text-center py-10">
            <Clock className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No activity yet</p>
          </div>
        )}

        <div className="space-y-0">
          {items.map((log, i) => {
            const cfg = actionConfig[log.action_type] || actionConfig.message_sent;
            const Icon = cfg.icon;
            const isLast = i === items.length - 1;
            return (
              <div key={log.id} className="flex gap-3">
                {/* Timeline line + icon */}
                <div className="flex flex-col items-center">
                  <div className={cn("h-7 w-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5", cfg.bg)}>
                    <Icon className={cn("h-3.5 w-3.5", cfg.color)} />
                  </div>
                  {!isLast && <div className="w-px flex-1 bg-border/40 my-1" />}
                </div>

                {/* Content */}
                <div className={cn("flex-1 min-w-0 pb-4", isLast && "pb-0")}>
                  <div className="flex items-start justify-between gap-2 mt-0.5">
                    <p className="text-[13px] text-foreground leading-snug line-clamp-2">{log.description}</p>
                    <span className={cn("text-[10px] font-medium shrink-0 mt-0.5 capitalize", outcomeColors[log.outcome])}>
                      {log.outcome}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {log.entity_name && (
                      <span className="text-[11px] text-muted-foreground font-medium">{log.entity_name}</span>
                    )}
                    <span className="text-[10px] text-muted-foreground/50">
                      {log.created_date ? formatDistanceToNow(new Date(log.created_date), { addSuffix: true }) : ''}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}