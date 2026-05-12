import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Zap, MessageSquare, Calendar, UserPlus, Phone, Bell,
  CheckCircle, AlertCircle, Clock, RefreshCw, Bot, TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow, format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const actionConfig = {
  message_sent: { icon: MessageSquare, color: 'text-primary bg-primary/10', label: 'Message Sent' },
  booking_created: { icon: Calendar, color: 'text-success bg-success/10', label: 'Booking Created' },
  booking_confirmed: { icon: CheckCircle, color: 'text-success bg-success/10', label: 'Booking Confirmed' },
  booking_cancelled: { icon: AlertCircle, color: 'text-destructive bg-destructive/10', label: 'Booking Cancelled' },
  lead_captured: { icon: UserPlus, color: 'text-blue-500 bg-blue-500/10', label: 'Lead Captured' },
  lead_followup: { icon: Bell, color: 'text-warning bg-warning/10', label: 'Lead Follow-up' },
  lead_converted: { icon: TrendingUp, color: 'text-success bg-success/10', label: 'Lead Converted' },
  call_made: { icon: Phone, color: 'text-purple-500 bg-purple-500/10', label: 'Call Made' },
  reminder_sent: { icon: Clock, color: 'text-warning bg-warning/10', label: 'Reminder Sent' },
  client_responded: { icon: MessageSquare, color: 'text-primary bg-primary/10', label: 'Client Responded' },
  slot_suggested: { icon: Calendar, color: 'text-primary bg-primary/10', label: 'Slots Suggested' },
  automation_triggered: { icon: Zap, color: 'text-violet-500 bg-violet-500/10', label: 'Automation Triggered' },
};

const outcomeStyles = {
  success: 'text-success bg-success/10 border-success/20',
  pending: 'text-warning bg-warning/10 border-warning/20',
  failed: 'text-destructive bg-destructive/10 border-destructive/20',
  no_response: 'text-muted-foreground bg-muted border-border',
};

export default function ActivityLog() {
  const [typeFilter, setTypeFilter] = useState('all');
  const [outcomeFilter, setOutcomeFilter] = useState('all');
  const qc = useQueryClient();

  const { data: logs = [], isLoading, refetch } = useQuery({
    queryKey: ['ai_activity'],
    queryFn: () => base44.entities.AIActivityLog.list('-created_date', 200),
    refetchInterval: 10000,
  });

  const filtered = logs.filter(l => {
    const matchType = typeFilter === 'all' || l.action_type === typeFilter;
    const matchOutcome = outcomeFilter === 'all' || l.outcome === outcomeFilter;
    return matchType && matchOutcome;
  });

  const stats = {
    total: logs.length,
    today: logs.filter(l => {
      const d = new Date(l.created_date);
      const now = new Date();
      return d.getDate() === now.getDate() && d.getMonth() === now.getMonth();
    }).length,
    success: logs.filter(l => l.outcome === 'success').length,
    bookings: logs.filter(l => l.action_type?.includes('booking')).length,
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Bot className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wider">Live Tracking</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">AI Task Execution Log</h1>
          <p className="text-sm text-muted-foreground">Every action your AI Employee takes, logged in real time</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="h-3.5 w-3.5 mr-2" /> Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Actions', value: stats.total, icon: Zap, color: 'text-primary bg-primary/10' },
          { label: 'Today', value: stats.today, icon: Clock, color: 'text-warning bg-warning/10' },
          { label: 'Successful', value: stats.success, icon: CheckCircle, color: 'text-success bg-success/10' },
          { label: 'Booking Actions', value: stats.bookings, icon: Calendar, color: 'text-violet-500 bg-violet-500/10' },
        ].map(s => (
          <Card key={s.label} className="p-4 border-border/60">
            <div className="flex items-center gap-3">
              <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center shrink-0", s.color)}>
                <s.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-48 h-9"><SelectValue placeholder="All Action Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Action Types</SelectItem>
            {Object.entries(actionConfig).map(([v, c]) => (
              <SelectItem key={v} value={v}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={outcomeFilter} onValueChange={setOutcomeFilter}>
          <SelectTrigger className="w-36 h-9"><SelectValue placeholder="All Outcomes" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Outcomes</SelectItem>
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="no_response">No Response</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Log */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            Activity Stream
            {filtered.length > 0 && <Badge variant="secondary" className="text-xs">{filtered.length} entries</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-14">
              <Bot className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
              <h3 className="text-base font-semibold">No activity logged yet</h3>
              <p className="text-sm text-muted-foreground mt-1">Start using the AI Employee — every action will be tracked here</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-5 top-0 bottom-0 w-px bg-border/50" />
              <div className="space-y-0">
                {filtered.map((log, i) => {
                  const cfg = actionConfig[log.action_type] || { icon: Zap, color: 'text-muted-foreground bg-muted', label: log.action_type };
                  const Icon = cfg.icon;
                  return (
                    <div key={log.id} className="relative flex items-start gap-4 py-3.5 pl-12">
                      <div className={cn("absolute left-2.5 h-6 w-6 rounded-full flex items-center justify-center shrink-0 border-2 border-background", cfg.color)}>
                        <Icon className="h-3 w-3" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div>
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{cfg.label}</span>
                            {log.entity_name && <span className="text-xs text-muted-foreground ml-2">· {log.entity_name}</span>}
                            <p className="text-sm font-medium mt-0.5">{log.description}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {log.outcome && (
                              <Badge variant="outline" className={cn("text-[10px] h-4 capitalize", outcomeStyles[log.outcome])}>
                                {log.outcome.replace('_', ' ')}
                              </Badge>
                            )}
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {log.created_date ? formatDistanceToNow(new Date(log.created_date), { addSuffix: true }) : ''}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}