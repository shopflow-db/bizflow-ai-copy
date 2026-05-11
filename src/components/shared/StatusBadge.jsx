import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusStyles = {
  new: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  contacted: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  qualified: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
  converted: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  lost: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  inactive: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  vip: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  approved: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  declined: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  completed: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  cancelled: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  unread: 'bg-primary/10 text-primary border-primary/20',
  read: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  replied: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  archived: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  scheduled: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  in_progress: 'bg-primary/10 text-primary border-primary/20',
  failed: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  no_answer: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
};

export default function StatusBadge({ status }) {
  return (
    <Badge variant="outline" className={cn("capitalize font-medium text-[11px] px-2 py-0.5", statusStyles[status] || 'bg-muted text-muted-foreground border-border')}>
      {status?.replace(/_/g, ' ')}
    </Badge>
  );
}