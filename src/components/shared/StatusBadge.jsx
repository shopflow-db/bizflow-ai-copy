import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusStyles = {
  new: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  contacted: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  qualified: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  converted: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  lost: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  inactive: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
  vip: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  approved: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  declined: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  completed: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  cancelled: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
  unread: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  read: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
  replied: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  archived: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
};

export default function StatusBadge({ status }) {
  return (
    <Badge variant="outline" className={cn("capitalize font-medium text-xs", statusStyles[status] || '')}>
      {status?.replace(/_/g, ' ')}
    </Badge>
  );
}