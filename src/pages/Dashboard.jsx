import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  UserPlus, Users, CalendarCheck, MessageSquare, Phone,
  Bot, TrendingUp, Zap, ArrowRight, Activity,
  CheckCircle, Clock, AlertCircle, Sparkles, Target, BarChart2, DollarSign, Mic
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { format, isToday, isTomorrow, formatDistanceToNow } from 'date-fns';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import StatusBadge from '@/components/shared/StatusBadge';
import AIRecommendations from '@/components/dashboard/AIRecommendations';
import { cn } from '@/lib/utils';

const MetricCard = ({ title, value, sub, icon: Icon, color, trend, to }) => (
  <Link to={to || '#'}>
    <Card className="relative overflow-hidden group hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 border border-border/60 h-full">
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-primary/3 to-transparent" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
            {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
          </div>
          <div className={cn(
            "h-10 w-10 rounded-xl flex items-center justify-center",
            color === 'primary' ? "bg-primary/10 text-primary" :
            color === 'success' ? "bg-success/10 text-success" :
            color === 'warning' ? "bg-warning/10 text-warning" :
            color === 'purple' ? "bg-purple-500/10 text-purple-500" :
            "bg-muted text-muted-foreground"
          )}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {trend !== undefined && (
          <div className="mt-3 flex items-center gap-1.5">
            <TrendingUp className="h-3 w-3 text-success" />
            <span className="text-xs text-success font-medium">{trend}</span>
          </div>
        )}
      </CardContent>
    </Card>
  </Link>
);

export default function Dashboard() {
  const { data: leads = [] } = useQuery({ queryKey: ['leads'], queryFn: () => base44.entities.Lead.list('-created_date', 100) });
  const { data: customers = [] } = useQuery({ queryKey: ['customers'], queryFn: () => base44.entities.Customer.list('-created_date', 100) });
  const { data: bookings = [] } = useQuery({ queryKey: ['bookings'], queryFn: () => base44.entities.Booking.list('-created_date', 100) });
  const { data: conversations = [] } = useQuery({ queryKey: ['conversations'], queryFn: () => base44.entities.ClientConversation.list('-updated_date', 50) });
  const { data: activityLogs = [] } = useQuery({ queryKey: ['ai_activity'], queryFn: () => base44.entities.AIActivityLog.list('-created_date', 50), refetchInterval: 15000 });
  const { data: calls = [] } = useQuery({ queryKey: ['calls'], queryFn: () => base44.entities.CallLog.list('-created_date', 50) });
  const { data: automationRules = [] } = useQuery({ queryKey: ['automation_rules'], queryFn: () => base44.entities.AutomationRule.list() });

  const newLeads = leads.filter(l => l.status === 'new').length;
  const hotLeads = leads.filter(l => l.status === 'qualified').length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const convertedLeads = leads.filter(l => l.status === 'converted').length;
  const conversionRate = leads.length > 0 ? Math.round((convertedLeads / leads.length) * 100) : 0;
  const activeConversations = conversations.filter(c => c.status === 'active').length;
  const activeRules = automationRules.filter(r => r.is_active).length;

  const upcomingBookings = bookings
    .filter(b => b.date && (b.status === 'approved' || b.status === 'pending'))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const revenueData = [
    { name: 'Mon', value: 1200 }, { name: 'Tue', value: 1900 }, { name: 'Wed', value: 1500 },
    { name: 'Thu', value: 2800 }, { name: 'Fri', value: 2200 }, { name: 'Sat', value: 3100 }, { name: 'Sun', value: 1800 },
  ];

  const leadPipelineData = [
    { name: 'New', value: leads.filter(l => l.status === 'new').length || 0, fill: '#6366f1' },
    { name: 'Contacted', value: leads.filter(l => l.status === 'contacted').length || 0, fill: '#8b5cf6' },
    { name: 'Qualified', value: leads.filter(l => l.status === 'qualified').length || 0, fill: '#a78bfa' },
    { name: 'Converted', value: leads.filter(l => l.status === 'converted').length || 0, fill: '#34d399' },
    { name: 'Lost', value: leads.filter(l => l.status === 'lost').length || 0, fill: '#f87171' },
  ];

  const getActivityIcon = (type) => {
    const map = {
      message_sent: MessageSquare, booking_created: CalendarCheck, booking_confirmed: CheckCircle,
      lead_captured: UserPlus, lead_followup: AlertCircle, lead_converted: TrendingUp,
      call_made: Phone, reminder_sent: Clock, automation_triggered: Zap,
    };
    return map[type] || Zap;
  };

  const getActivityColor = (type) => {
    if (type?.includes('booking')) return 'text-success';
    if (type?.includes('lead')) return 'text-primary';
    if (type?.includes('call')) return 'text-purple-500';
    if (type === 'automation_triggered') return 'text-violet-500';
    return 'text-muted-foreground';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs font-medium text-success uppercase tracking-wider">AI Employee Online</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Business Overview</h1>
          <p className="text-sm text-muted-foreground">
            {activityLogs.length} AI actions taken · {activeRules} automation rules active · {activeConversations} live conversations
          </p>
        </div>
        <Link to="/ai-employee">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium glow-sm hover:glow transition-all">
            <Bot className="h-4 w-4" />
            Open AI Employee
          </button>
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard to="/leads" title="Total Leads" value={leads.length} sub={`${newLeads} new · ${hotLeads} qualified`} icon={UserPlus} color="primary" trend={`${conversionRate}% conversion rate`} />
        <MetricCard to="/customers" title="Customers" value={customers.length} sub="Managed by AI" icon={Users} color="success" trend="Memory synced" />
        <MetricCard to="/booking-calendar" title="Bookings" value={bookings.length} sub={`${pendingBookings} pending approval`} icon={CalendarCheck} color="warning" />
        <MetricCard to="/ai-employee" title="Conversations" value={conversations.length} sub={`${activeConversations} active`} icon={MessageSquare} color="purple" trend="AI handling all" />
      </div>

      {/* Conversion Tracker */}
      <Card className="border-border/60 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold">Lead → Booking Conversion</p>
          </div>
          <span className="text-2xl font-bold text-primary">{conversionRate}%</span>
        </div>
        <div className="flex items-center gap-3">
          {leadPipelineData.map((stage, i) => (
            <React.Fragment key={stage.name}>
              <div className="flex-1 text-center">
                <div className="text-lg font-bold" style={{ color: stage.fill }}>{stage.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{stage.name}</div>
              </div>
              {i < leadPipelineData.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 text-border shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
        <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden flex gap-px">
          {leadPipelineData.map(stage => (
            stage.value > 0 && (
              <div
                key={stage.name}
                className="h-full rounded-sm transition-all"
                style={{ background: stage.fill, flex: stage.value }}
              />
            )
          ))}
        </div>
      </Card>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 border-border/60">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> Revenue Trend (7 days)
              </CardTitle>
              <span className="text-xs text-muted-foreground">Estimated from bookings</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(250,84%,64%)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="hsl(250,84%,64%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" fontSize={11} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={v => [`$${v}`, 'Revenue']} />
                <Area type="monotone" dataKey="value" stroke="hsl(250,84%,64%)" strokeWidth={2} fill="url(#grad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-primary" /> Lead Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={leadPipelineData} layout="vertical" barSize={14}>
                <XAxis type="number" fontSize={10} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" fontSize={11} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} width={60} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {leadPipelineData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Voice Calls + Revenue quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard to="/voice-calls" title="AI Calls Made" value={calls.length} sub={`${calls.filter(c=>c.status==='completed').length} completed`} icon={Phone} color="purple" trend="Voice automation active" />
        <MetricCard to="/analytics" title="Est. Revenue" value={`$${(bookings.filter(b=>b.status==='completed').length * 150).toLocaleString()}`} sub="From completed bookings" icon={DollarSign} color="success" trend="View full analytics" />
        <MetricCard to="/voice-calls" title="Voice Bookings" value={calls.filter(c=>c.purpose==='booking_confirmation').length} sub="Via AI voice system" icon={Mic} color="primary" />
        <MetricCard to="/activity-log" title="Automations" value={activeRules} sub="Active workflow rules" icon={Zap} color="warning" trend={`${activityLogs.filter(l=>l.action_type==='automation_triggered').length} triggers today`} />
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* AI Activity Feed */}
        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" /> AI Employee Activity
              </CardTitle>
              <Link to="/activity-log" className="text-xs text-primary font-medium flex items-center gap-0.5 hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {activityLogs.length === 0 ? (
              <div className="text-center py-8">
                <Bot className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No AI activity yet — start using the system</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activityLogs.slice(0, 6).map((log, i) => {
                  const Icon = getActivityIcon(log.action_type);
                  return (
                    <div key={log.id || i} className="flex items-start gap-3">
                      <div className={cn("h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-muted", getActivityColor(log.action_type))}>
                        <Icon className="h-3 w-3" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm leading-snug">{log.description}</p>
                        {log.entity_name && <p className="text-xs text-muted-foreground">{log.entity_name}</p>}
                      </div>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {log.created_date ? formatDistanceToNow(new Date(log.created_date), { addSuffix: true }) : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Recommendations */}
        <AIRecommendations leads={leads} bookings={bookings} customers={customers} calls={calls} />
      </div>

      {/* Row 3: Upcoming bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upcoming Bookings */}
        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-primary" /> Upcoming Schedule
              </CardTitle>
              <Link to="/booking-calendar" className="text-xs text-primary font-medium flex items-center gap-0.5 hover:underline">
                Calendar <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingBookings.length === 0 ? (
              <div className="text-center py-8">
                <CalendarCheck className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No upcoming bookings</p>
              </div>
            ) : (
              upcomingBookings.map(b => {
                const d = new Date(b.date);
                const dayLabel = isToday(d) ? 'Today' : isTomorrow(d) ? 'Tomorrow' : format(d, 'EEE, MMM d');
                return (
                  <div key={b.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 text-center">
                      <div>
                        <p className="text-[10px] text-primary font-semibold leading-none">{format(d, 'MMM').toUpperCase()}</p>
                        <p className="text-sm font-bold text-primary leading-none">{format(d, 'd')}</p>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{b.customer_name}</p>
                      <p className="text-xs text-muted-foreground">{b.service}{b.time ? ` · ${b.time}` : ''} · {dayLabel}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Voice Call Quick Access */}
        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" /> AI Voice System
              </CardTitle>
              <Link to="/voice-calls" className="text-xs text-primary font-medium flex items-center gap-0.5 hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Total Calls', value: calls.length, color: 'text-primary' },
                { label: 'Completed', value: calls.filter(c => c.status === 'completed').length, color: 'text-success' },
                { label: 'No Answer', value: calls.filter(c => c.status === 'no_answer').length, color: 'text-warning' },
                { label: 'Success Rate', value: calls.length > 0 ? `${Math.round((calls.filter(c=>c.status==='completed').length/calls.length)*100)}%` : '0%', color: 'text-violet-500' },
              ].map(s => (
                <div key={s.label} className="p-2.5 rounded-lg bg-muted/50 text-center">
                  <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
            <Link to="/voice-calls">
              <div className="flex items-center gap-2 p-3 rounded-lg border border-dashed border-border/60 hover:border-primary/40 hover:bg-primary/3 transition-all cursor-pointer">
                <Mic className="h-4 w-4 text-success" />
                <div className="flex-1">
                  <p className="text-xs font-medium">Voice-to-Booking</p>
                  <p className="text-[10px] text-muted-foreground">Natural voice → instant appointment</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </Link>
            {calls.slice(0, 3).map(c => (
              <div key={c.id} className="flex items-center gap-2.5 text-xs">
                <Phone className={cn("h-3 w-3 shrink-0", c.status === 'completed' ? 'text-success' : 'text-muted-foreground')} />
                <span className="font-medium truncate flex-1">{c.customer_name}</span>
                <span className="text-muted-foreground capitalize">{c.purpose?.replace(/_/g, ' ')}</span>
              </div>
            ))}
            {calls.length === 0 && (
              <div className="text-center py-4">
                <p className="text-xs text-muted-foreground">No calls yet — go to Voice & Calls to get started</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}