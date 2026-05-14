import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import {
  UserPlus, Users, CalendarCheck, MessageSquare, Phone,
  Bot, Zap, DollarSign, Mic, ArrowRight, BarChart2, GitBranch
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

import MetricCard from '@/components/dashboard/MetricCard';
import AIInsightsPanel from '@/components/dashboard/AIInsightsPanel';
import WorkflowCards from '@/components/dashboard/WorkflowCards';
import ActivityTimeline from '@/components/dashboard/ActivityTimeline';
import PipelinePreview from '@/components/dashboard/PipelinePreview';
import AnalyticsWidget from '@/components/dashboard/AnalyticsWidget';
import SmartNotifications from '@/components/dashboard/SmartNotifications';

export default function Dashboard() {
  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list('-created_date', 100),
  });
  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: () => base44.entities.Customer.list('-created_date', 100),
  });
  const { data: bookings = [] } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 100),
  });
  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => base44.entities.ClientConversation.list('-updated_date', 50),
  });
  const { data: activityLogs = [] } = useQuery({
    queryKey: ['ai_activity'],
    queryFn: () => base44.entities.AIActivityLog.list('-created_date', 50),
    refetchInterval: 15000,
  });
  const { data: calls = [] } = useQuery({
    queryKey: ['calls'],
    queryFn: () => base44.entities.CallLog.list('-created_date', 50),
  });
  const { data: automationRules = [] } = useQuery({
    queryKey: ['automation_rules'],
    queryFn: () => base44.entities.AutomationRule.list(),
  });

  const newLeads = leads.filter(l => l.status === 'new').length;
  const convertedLeads = leads.filter(l => l.status === 'converted').length;
  const conversionRate = leads.length > 0 ? Math.round((convertedLeads / leads.length) * 100) : 0;
  const activeConversations = conversations.filter(c => c.status === 'active').length;
  const activeRules = automationRules.filter(r => r.is_active).length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const completedCalls = calls.filter(c => c.status === 'completed').length;
  const estimatedRevenue = bookings.filter(b => b.status === 'completed').length * 150;

  return (
    <div className="space-y-8 animate-fade-up">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Overview</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Welcome back — your AI is handling everything.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/ai-agent">
            <button className="flex items-center gap-2 h-8 px-3.5 rounded-lg border border-border/60 text-[13px] font-medium text-foreground hover:bg-muted/60 transition-all duration-150">
              <Bot className="h-3.5 w-3.5 text-muted-foreground" />
              AI Assistant
            </button>
          </Link>
          <Link to="/ai-employee">
            <button className="flex items-center gap-2 h-8 px-3.5 rounded-lg bg-primary text-[13px] font-medium text-white hover:bg-primary/90 transition-all duration-150 shadow-sm shadow-primary/25">
              <Zap className="h-3.5 w-3.5" />
              Open Workflows
            </button>
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 stagger">
        <MetricCard
          to="/leads"
          title="Total Leads"
          value={leads.length}
          sub={`${newLeads} new · ${conversionRate}% conversion`}
          icon={UserPlus}
          accent="blue"
          trendUp={conversionRate > 30}
          trend={`${conversionRate}%`}
        />
        <MetricCard
          to="/customers"
          title="Customers"
          value={customers.length}
          sub="Active in CRM"
          icon={Users}
          accent="emerald"
        />
        <MetricCard
          to="/bookings"
          title="Bookings"
          value={bookings.length}
          sub={`${pendingBookings} awaiting approval`}
          icon={CalendarCheck}
          accent="amber"
        />
        <MetricCard
          to="/ai-employee"
          title="Conversations"
          value={conversations.length}
          sub={`${activeConversations} active now`}
          icon={MessageSquare}
          accent="violet"
        />
      </div>

      {/* Secondary metrics row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 stagger">
        <MetricCard
          to="/voice-calls"
          title="AI Calls"
          value={calls.length}
          sub={`${completedCalls} completed`}
          icon={Phone}
          accent="violet"
        />
        <MetricCard
          to="/analytics"
          title="Est. Revenue"
          value={`$${estimatedRevenue.toLocaleString()}`}
          sub="From completed bookings"
          icon={DollarSign}
          accent="emerald"
        />
        <MetricCard
          to="/voice-calls"
          title="Voice Bookings"
          value={calls.filter(c => c.purpose === 'booking_confirmation').length}
          sub="Via AI voice system"
          icon={Mic}
          accent="blue"
        />
        <MetricCard
          to="/automation"
          title="Automations"
          value={activeRules}
          sub="Active workflow rules"
          icon={Zap}
          accent="amber"
        />
      </div>

      {/* Main grid: Analytics + Pipeline + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <AnalyticsWidget bookings={bookings} />
        </div>
        <div>
          <PipelinePreview leads={leads} />
        </div>
      </div>

      {/* Second row: Workflows + Activity + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div>
          <WorkflowCards automationRules={automationRules} />
        </div>
        <div>
          <ActivityTimeline activityLogs={activityLogs} />
        </div>
        <div>
          <SmartNotifications
            leads={leads}
            bookings={bookings}
            calls={calls}
            activityLogs={activityLogs}
          />
        </div>
      </div>

      {/* AI Insights — full width */}
      <AIInsightsPanel
        leads={leads}
        bookings={bookings}
        customers={customers}
        calls={calls}
      />

    </div>
  );
}