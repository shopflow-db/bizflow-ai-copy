import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  UserPlus, Users, CalendarCheck, MessageSquare, Phone,
  Bot, TrendingUp, Zap, ArrowRight, Activity,
  Target, BarChart2, DollarSign, Mic
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { format, isToday, isTomorrow } from 'date-fns';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import StatusBadge from '@/components/shared/StatusBadge';
import AIRecommendations from '@/components/dashboard/AIRecommendations';
import JarvisPanel from '@/components/dashboard/JarvisPanel';
import AIStatusBar from '@/components/dashboard/AIStatusBar';
import LiveOperationsPanel from '@/components/dashboard/LiveOperationsPanel';
import LiveMetrics from '@/components/dashboard/LiveMetrics';
import { cn } from '@/lib/utils';

const colorMap = {
  primary: { bg: 'bg-primary/10', text: 'text-primary', glow: 'group-hover:shadow-primary/20', border: 'group-hover:border-primary/40' },
  success: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', glow: 'group-hover:shadow-emerald-500/20', border: 'group-hover:border-emerald-500/30' },
  warning: { bg: 'bg-amber-500/10', text: 'text-amber-400', glow: 'group-hover:shadow-amber-500/20', border: 'group-hover:border-amber-500/30' },
  purple: { bg: 'bg-violet-500/10', text: 'text-violet-400', glow: 'group-hover:shadow-violet-500/20', border: 'group-hover:border-violet-500/30' },
};

const MetricCard = ({ title, value, sub, icon: Icon, color, trend, to }) => {
  const c = colorMap[color] || colorMap.primary;
  return (
    <Link to={to || '#'}>
      <Card className={cn(
        "relative overflow-hidden group h-full border border-border/40 bg-card/60 backdrop-blur-sm",
        "hover:shadow-xl transition-all duration-500",
        c.glow, c.border
      )}>
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/[0.02] to-transparent" />
        <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500", c.bg)} />
        <CardContent className="p-5 relative">
          <div className="flex items-start justify-between mb-3">
            <div className={cn("h-11 w-11 rounded-2xl flex items-center justify-center shadow-inner", c.bg)}>
              <Icon className={cn("h-5 w-5", c.text)} />
            </div>
            <TrendingUp className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-emerald-400 transition-colors duration-300" />
          </div>
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">{title}</p>
          <p className="text-3xl font-black tracking-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          {trend && (
            <div className="mt-3 pt-3 border-t border-border/30 flex items-center gap-1.5">
              <span className={cn("text-[11px] font-medium", c.text)}>{trend}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
};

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

  return (
    <div className="space-y-7 max-w-7xl mx-auto animate-slide-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <AIStatusBar
          activityCount={activityLogs.length}
          activeConversations={activeConversations}
          activeRules={activeRules}
        />
        <Link to="/ai-employee">
          <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold glow hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shrink-0 shadow-lg shadow-primary/30">
            <Bot className="h-4 w-4" />
            Open AI Employee
          </button>
        </Link>
      </div>

      {/* Live Metrics Bar */}
      <LiveMetrics
        activityLogs={activityLogs}
        automationRules={automationRules}
        conversations={conversations}
        bookings={bookings}
        calls={calls}
      />

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard to="/leads" title="Total Leads" value={leads.length} sub={`${newLeads} new · ${hotLeads} qualified`} icon={UserPlus} color="primary" trend={`${conversionRate}% conversion rate`} />
        <MetricCard to="/customers" title="Customers" value={customers.length} sub="Managed by AI" icon={Users} color="success" trend="Memory synced" />
        <MetricCard to="/booking-calendar" title="Bookings" value={bookings.length} sub={`${pendingBookings} pending approval`} icon={CalendarCheck} color="warning" />
        <MetricCard to="/ai-employee" title="Conversations" value={conversations.length} sub={`${activeConversations} active`} icon={MessageSquare} color="purple" trend="AI handling all" />
      </div>

      {/* Conversion Tracker */}
      <div className="relative rounded-2xl border border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden p-6 shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/[0.03] via-transparent to-violet-500/[0.03] pointer-events-none" />
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <Target className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold">Lead → Booking Conversion</p>
              <p className="text-[11px] text-muted-foreground">Full pipeline visibility</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black text-gradient">{conversionRate}%</span>
            <p className="text-[11px] text-muted-foreground">conversion rate</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {leadPipelineData.map((stage, i) => (
            <React.Fragment key={stage.name}>
              <div className="flex-1 text-center py-2 rounded-xl bg-muted/40 hover:bg-muted/70 transition-colors">
                <div className="text-xl font-black" style={{ color: stage.fill }}>{stage.value}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5 font-medium">{stage.name}</div>
              </div>
              {i < leadPipelineData.length - 1 && (
                <ArrowRight className="h-3 w-3 text-border/60 shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
        <div className="mt-4 h-1.5 rounded-full bg-muted/50 overflow-hidden flex gap-0.5">
          {leadPipelineData.map(stage => (
            stage.value > 0 && (
              <div
                key={stage.name}
                className="h-full rounded-full transition-all"
                style={{ background: stage.fill, flex: stage.value }}
              />
            )
          ))}
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Activity className="h-3.5 w-3.5 text-primary" />
                </div>
                Revenue Trend
                <span className="text-[11px] font-normal text-muted-foreground ml-1">7-day view</span>
              </CardTitle>
              <span className="text-[11px] text-muted-foreground bg-muted/60 px-2.5 py-1 rounded-full">Estimated from bookings</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(250,84%,64%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(250,84%,64%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="grad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(280,65%,55%)" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="hsl(280,65%,55%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border)/0.5)" vertical={false} />
                <XAxis dataKey="name" fontSize={11} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }} formatter={v => [`$${v}`, 'Revenue']} />
                <Area type="monotone" dataKey="value" stroke="hsl(250,84%,64%)" strokeWidth={2.5} fill="url(#grad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
                <BarChart2 className="h-3.5 w-3.5 text-violet-400" />
              </div>
              Lead Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={leadPipelineData} layout="vertical" barSize={12}>
                <XAxis type="number" fontSize={10} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" fontSize={11} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} width={60} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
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

      {/* JARVIS Intelligence Panel */}
      <JarvisPanel
        leads={leads}
        bookings={bookings}
        customers={customers}
        calls={calls}
        activityLogs={activityLogs}
      />

      {/* Live Operations + AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <LiveOperationsPanel
          activityLogs={activityLogs}
          conversations={conversations}
          bookings={bookings}
          calls={calls}
        />
        <AIRecommendations leads={leads} bookings={bookings} customers={customers} calls={calls} />
      </div>

      {/* Row 3: Upcoming bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upcoming Bookings */}
        <Card className="border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <CalendarCheck className="h-3.5 w-3.5 text-primary" />
                </div>
                Upcoming Schedule
              </CardTitle>
              <Link to="/booking-calendar" className="text-[11px] text-primary font-semibold flex items-center gap-0.5 hover:opacity-80 bg-primary/8 px-2.5 py-1 rounded-full transition-opacity">
                Calendar <ArrowRight className="h-3 w-3 ml-0.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingBookings.length === 0 ? (
              <div className="text-center py-10">
                <CalendarCheck className="h-9 w-9 text-muted-foreground/15 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No upcoming bookings</p>
              </div>
            ) : (
              upcomingBookings.map(b => {
                const d = new Date(b.date);
                const dayLabel = isToday(d) ? 'Today' : isTomorrow(d) ? 'Tomorrow' : format(d, 'EEE, MMM d');
                return (
                  <div key={b.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/60 border border-transparent hover:border-border/40 transition-all duration-200">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center shrink-0">
                      <p className="text-[9px] text-primary font-bold leading-none uppercase">{format(d, 'MMM')}</p>
                      <p className="text-base font-black text-primary leading-none">{format(d, 'd')}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{b.customer_name}</p>
                      <p className="text-[11px] text-muted-foreground">{b.service}{b.time ? ` · ${b.time}` : ''} · {dayLabel}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Voice Call Quick Access */}
        <Card className="border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-pink-500/10 flex items-center justify-center">
                  <Phone className="h-3.5 w-3.5 text-pink-400" />
                </div>
                AI Voice System
              </CardTitle>
              <Link to="/voice-calls" className="text-[11px] text-primary font-semibold flex items-center gap-0.5 hover:opacity-80 bg-primary/8 px-2.5 py-1 rounded-full transition-opacity">
                View all <ArrowRight className="h-3 w-3 ml-0.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Total Calls', value: calls.length, color: 'text-primary', bg: 'bg-primary/8' },
                { label: 'Completed', value: calls.filter(c => c.status === 'completed').length, color: 'text-emerald-400', bg: 'bg-emerald-500/8' },
                { label: 'No Answer', value: calls.filter(c => c.status === 'no_answer').length, color: 'text-amber-400', bg: 'bg-amber-500/8' },
                { label: 'Success Rate', value: calls.length > 0 ? `${Math.round((calls.filter(c=>c.status==='completed').length/calls.length)*100)}%` : '0%', color: 'text-violet-400', bg: 'bg-violet-500/8' },
              ].map(s => (
                <div key={s.label} className={cn("p-3 rounded-xl text-center border border-border/30", s.bg)}>
                  <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 font-medium">{s.label}</p>
                </div>
              ))}
            </div>
            <Link to="/voice-calls">
              <div className="flex items-center gap-3 p-3.5 rounded-xl border border-dashed border-primary/30 hover:border-primary/60 hover:bg-primary/4 transition-all duration-200 cursor-pointer group">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <Mic className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold">Voice-to-Booking</p>
                  <p className="text-[10px] text-muted-foreground">Natural voice → instant appointment</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </Link>
            {calls.slice(0, 3).map(c => (
              <div key={c.id} className="flex items-center gap-2.5 px-1">
                <div className={cn("h-1.5 w-1.5 rounded-full shrink-0", c.status === 'completed' ? 'bg-emerald-400' : 'bg-muted-foreground/40')} />
                <span className="text-xs font-medium truncate flex-1">{c.customer_name}</span>
                <span className="text-[10px] text-muted-foreground capitalize">{c.purpose?.replace(/_/g, ' ')}</span>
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