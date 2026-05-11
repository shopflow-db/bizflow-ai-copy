import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  UserPlus, Users, CalendarCheck, MessageSquare, Phone,
  Bot, TrendingUp, Zap, ArrowRight, Activity,
  CheckCircle, Clock, AlertCircle, Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import StatusBadge from '@/components/shared/StatusBadge';
import { cn } from '@/lib/utils';

const MetricCard = ({ title, value, sub, icon: Icon, color, trend }) => (
  <Card className="relative overflow-hidden group hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 border border-border/60">
    <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300", color === 'primary' && "bg-gradient-to-br from-primary/5 to-transparent")} />
    <CardContent className="p-5">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-bold tracking-tight">{value}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
        <div className={cn(
          "h-10 w-10 rounded-xl flex items-center justify-center",
          color === 'primary' ? "bg-primary/10 text-primary" :
          color === 'success' ? "bg-success/10 text-success" :
          color === 'warning' ? "bg-warning/10 text-warning" :
          "bg-muted text-muted-foreground"
        )}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1.5">
          <TrendingUp className="h-3 w-3 text-success" />
          <span className="text-xs text-success font-medium">{trend}</span>
        </div>
      )}
    </CardContent>
  </Card>
);

const AIStatusBadge = ({ status }) => {
  const map = {
    active: { color: 'text-success', bg: 'bg-success/10', dot: 'bg-success', label: 'Active' },
    processing: { color: 'text-primary', bg: 'bg-primary/10', dot: 'bg-primary', label: 'Processing' },
    idle: { color: 'text-muted-foreground', bg: 'bg-muted', dot: 'bg-muted-foreground', label: 'Idle' },
  };
  const s = map[status] || map.idle;
  return (
    <div className={cn("flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium", s.bg, s.color)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot, status === 'active' && "animate-pulse")} />
      {s.label}
    </div>
  );
};

export default function Dashboard() {
  const { data: leads = [] } = useQuery({ queryKey: ['leads'], queryFn: () => base44.entities.Lead.list('-created_date', 100) });
  const { data: customers = [] } = useQuery({ queryKey: ['customers'], queryFn: () => base44.entities.Customer.list('-created_date', 100) });
  const { data: bookings = [] } = useQuery({ queryKey: ['bookings'], queryFn: () => base44.entities.Booking.list('-created_date', 100) });
  const { data: messages = [] } = useQuery({ queryKey: ['messages'], queryFn: () => base44.entities.Message.list('-created_date', 100) });
  const { data: calls = [] } = useQuery({ queryKey: ['calls'], queryFn: () => base44.entities.CallLog.list('-created_date', 50) });
  const { data: interactions = [] } = useQuery({ queryKey: ['interactions'], queryFn: () => base44.entities.AIInteraction.list('-created_date', 50) });

  const newLeads = leads.filter(l => l.status === 'new').length;
  const hotLeads = leads.filter(l => l.status === 'qualified').length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const unreadMessages = messages.filter(m => m.status === 'unread').length;
  const completedCalls = calls.filter(c => c.status === 'completed').length;
  const aiHandled = interactions.filter(i => i.ai_handled).length;

  const revenueData = [
    { name: 'Mon', value: 1200 }, { name: 'Tue', value: 1900 }, { name: 'Wed', value: 1500 },
    { name: 'Thu', value: 2800 }, { name: 'Fri', value: 2200 }, { name: 'Sat', value: 3100 }, { name: 'Sun', value: 1800 },
  ];

  const leadsPieData = [
    { name: 'New', value: leads.filter(l => l.status === 'new').length || 1, color: '#6366f1' },
    { name: 'Contacted', value: leads.filter(l => l.status === 'contacted').length || 1, color: '#8b5cf6' },
    { name: 'Qualified', value: leads.filter(l => l.status === 'qualified').length || 1, color: '#a78bfa' },
    { name: 'Converted', value: leads.filter(l => l.status === 'converted').length || 1, color: '#34d399' },
  ];

  const aiActions = [
    { icon: CheckCircle, text: 'Confirmed booking for Sarah J.', time: '2m ago', color: 'text-success' },
    { icon: Phone, text: 'Called Michael Chen — no answer', time: '15m ago', color: 'text-warning' },
    { icon: MessageSquare, text: 'Replied to 3 inquiries automatically', time: '1h ago', color: 'text-primary' },
    { icon: UserPlus, text: 'Qualified 2 new leads from website', time: '2h ago', color: 'text-primary' },
    { icon: AlertCircle, text: 'Follow-up scheduled for cold lead', time: '3h ago', color: 'text-muted-foreground' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wider">Command Center</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Business Overview</h1>
          <p className="text-sm text-muted-foreground">Your AI is running — {aiHandled} interactions handled automatically</p>
        </div>
        <div className="flex items-center gap-2">
          <AIStatusBadge status="active" />
          <Link to="/ai-agent">
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium glow-sm hover:glow transition-all">
              <Bot className="h-4 w-4" />
              Open AI Agent
            </button>
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Leads" value={leads.length} sub={`${newLeads} new · ${hotLeads} hot`} icon={UserPlus} color="primary" trend="AI scoring active" />
        <MetricCard title="Customers" value={customers.length} sub="Managed by AI" icon={Users} color="success" trend="Memory synced" />
        <MetricCard title="Bookings" value={bookings.length} sub={`${pendingBookings} awaiting approval`} icon={CalendarCheck} color="warning" />
        <MetricCard title="AI Calls Made" value={completedCalls} sub={`${calls.length} total logged`} icon={Phone} color="primary" trend="Voice active" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 border-border/60">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> Revenue Trend (7 days)
              </CardTitle>
              <span className="text-xs text-muted-foreground">Est. from bookings</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(250,84%,64%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(250,84%,64%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" fontSize={11} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={v => [`$${v}`, 'Revenue']} />
                <Area type="monotone" dataKey="value" stroke="hsl(250,84%,64%)" strokeWidth={2} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-primary" /> Lead Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={leadsPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value">
                  {leadsPieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2">
              {leadsPieData.map(d => (
                <div key={d.name} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                  <span className="text-xs text-muted-foreground">{d.name}: <strong>{d.value}</strong></span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* AI Activity Feed */}
        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" /> AI Activity Feed
              </CardTitle>
              <AIStatusBadge status="active" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {aiActions.map((action, i) => (
              <div key={i} className="flex items-start gap-3 py-1.5">
                <action.icon className={cn("h-4 w-4 mt-0.5 shrink-0", action.color)} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{action.text}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{action.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming */}
        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-primary" /> Today's Schedule
              </CardTitle>
              <Link to="/bookings" className="text-xs text-primary font-medium flex items-center gap-0.5 hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {bookings.filter(b => b.status === 'pending' || b.status === 'approved').slice(0, 5).map(b => (
              <div key={b.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <CalendarCheck className="h-3.5 w-3.5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{b.customer_name}</p>
                  <p className="text-xs text-muted-foreground">{b.service} · {b.date ? format(new Date(b.date), 'MMM d') : ''}{b.time ? ` ${b.time}` : ''}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
            {bookings.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No bookings yet</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}