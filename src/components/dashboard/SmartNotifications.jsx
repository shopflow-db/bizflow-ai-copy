import React, { useState } from 'react';
import { Bell, X, CalendarCheck, UserPlus, Phone, Zap, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

function buildNotifications(leads, bookings, calls, activityLogs) {
  const notes = [];

  const pending = bookings.filter(b => b.status === 'pending');
  if (pending.length > 0) {
    notes.push({
      id: 'pending-bookings',
      type: 'warning',
      icon: CalendarCheck,
      title: `${pending.length} booking${pending.length > 1 ? 's' : ''} awaiting approval`,
      sub: pending[0]?.customer_name ? `Latest: ${pending[0].customer_name}` : 'Review in bookings',
      time: null,
    });
  }

  const newLeads = leads.filter(l => l.status === 'new');
  if (newLeads.length > 0) {
    notes.push({
      id: 'new-leads',
      type: 'info',
      icon: UserPlus,
      title: `${newLeads.length} new lead${newLeads.length > 1 ? 's' : ''} captured`,
      sub: `Latest: ${newLeads[0]?.name || 'Unknown'}`,
      time: newLeads[0]?.created_date,
    });
  }

  const recentCalls = calls.filter(c => c.status === 'no_answer');
  if (recentCalls.length > 0) {
    notes.push({
      id: 'missed-calls',
      type: 'alert',
      icon: Phone,
      title: `${recentCalls.length} unanswered call${recentCalls.length > 1 ? 's' : ''}`,
      sub: 'AI will auto-retry',
      time: null,
    });
  }

  const recentActivity = activityLogs.slice(0, 1);
  if (recentActivity.length > 0) {
    notes.push({
      id: 'ai-action',
      type: 'success',
      icon: Zap,
      title: 'AI completed a task',
      sub: recentActivity[0].description?.slice(0, 60) + (recentActivity[0].description?.length > 60 ? '...' : ''),
      time: recentActivity[0].created_date,
    });
  }

  return notes.slice(0, 5);
}

const typeStyles = {
  info: { dot: 'bg-blue-500', bg: 'hover:bg-blue-500/4', border: 'border-blue-500/0 hover:border-blue-500/10' },
  warning: { dot: 'bg-amber-500', bg: 'hover:bg-amber-500/4', border: 'border-amber-500/0 hover:border-amber-500/10' },
  alert: { dot: 'bg-red-500', bg: 'hover:bg-red-500/4', border: 'border-red-500/0 hover:border-red-500/10' },
  success: { dot: 'bg-emerald-500', bg: 'hover:bg-emerald-500/4', border: 'border-emerald-500/0 hover:border-emerald-500/10' },
};

export default function SmartNotifications({ leads = [], bookings = [], calls = [], activityLogs = [] }) {
  const [dismissed, setDismissed] = useState(new Set());
  const all = buildNotifications(leads, bookings, calls, activityLogs);
  const visible = all.filter(n => !dismissed.has(n.id));

  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/40">
        <div className="flex items-center gap-2.5">
          <div className="relative h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <Bell className="h-3.5 w-3.5 text-primary" />
            {visible.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-primary text-[8px] font-bold text-white flex items-center justify-center">
                {visible.length}
              </span>
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold">Notifications</h3>
            <p className="text-[11px] text-muted-foreground">Smart alerts</p>
          </div>
        </div>
        {dismissed.size > 0 && (
          <button className="text-[11px] text-muted-foreground hover:text-foreground transition-colors" onClick={() => setDismissed(new Set())}>
            Restore all
          </button>
        )}
      </div>

      <div className="divide-y divide-border/30">
        {visible.length === 0 && (
          <div className="text-center py-10">
            <CheckCircle2 className="h-8 w-8 text-emerald-500/30 mx-auto mb-2" />
            <p className="text-sm font-medium text-muted-foreground">All clear</p>
            <p className="text-[12px] text-muted-foreground/60 mt-0.5">No pending notifications</p>
          </div>
        )}

        {visible.map((notif) => {
          const style = typeStyles[notif.type] || typeStyles.info;
          const Icon = notif.icon;
          return (
            <div
              key={notif.id}
              className={cn("flex items-start gap-3 px-5 py-3.5 transition-all duration-150 border border-transparent group", style.bg, style.border)}
            >
              <div className={cn("h-1.5 w-1.5 rounded-full mt-1.5 shrink-0", style.dot)} />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-foreground leading-snug">{notif.title}</p>
                {notif.sub && <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{notif.sub}</p>}
                {notif.time && (
                  <p className="text-[10px] text-muted-foreground/50 mt-1">
                    {formatDistanceToNow(new Date(notif.time), { addSuffix: true })}
                  </p>
                )}
              </div>
              <button
                onClick={() => setDismissed(s => new Set([...s, notif.id]))}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground/40 hover:text-muted-foreground transition-all p-0.5 shrink-0"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}