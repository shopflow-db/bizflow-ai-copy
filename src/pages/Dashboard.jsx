import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserPlus, Users, CalendarCheck, MessageSquare, TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StatCard from '@/components/shared/StatCard';
import StatusBadge from '@/components/shared/StatusBadge';

export default function Dashboard() {
  const { data: leads = [] } = useQuery({ queryKey: ['leads'], queryFn: () => base44.entities.Lead.list('-created_date', 50) });
  const { data: customers = [] } = useQuery({ queryKey: ['customers'], queryFn: () => base44.entities.Customer.list('-created_date', 50) });
  const { data: bookings = [] } = useQuery({ queryKey: ['bookings'], queryFn: () => base44.entities.Booking.list('-created_date', 50) });
  const { data: messages = [] } = useQuery({ queryKey: ['messages'], queryFn: () => base44.entities.Message.list('-created_date', 50) });

  const newLeads = leads.filter(l => l.status === 'new').length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const unreadMessages = messages.filter(m => m.status === 'unread').length;

  const chartData = [
    { name: 'Leads', value: leads.length },
    { name: 'Customers', value: customers.length },
    { name: 'Bookings', value: bookings.length },
    { name: 'Messages', value: messages.length },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Your business at a glance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Leads" value={leads.length} icon={UserPlus} color="primary" trend={`${newLeads} new`} trendUp />
        <StatCard title="Customers" value={customers.length} icon={Users} color="success" trend="Active base" trendUp />
        <StatCard title="Bookings" value={bookings.length} icon={CalendarCheck} color="warning" trend={`${pendingBookings} pending`} trendUp={pendingBookings > 0} />
        <StatCard title="Messages" value={messages.length} icon={MessageSquare} color="accent" trend={`${unreadMessages} unread`} trendUp={unreadMessages > 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Recent Leads</CardTitle>
              <Link to="/leads" className="text-xs text-primary font-medium flex items-center gap-1 hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {leads.slice(0, 5).map(lead => (
              <div key={lead.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium">{lead.name}</p>
                  <p className="text-xs text-muted-foreground">{lead.email}</p>
                </div>
                <StatusBadge status={lead.status} />
              </div>
            ))}
            {leads.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-6">No leads yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Upcoming Bookings</CardTitle>
              <Link to="/bookings" className="text-xs text-primary font-medium flex items-center gap-1 hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {bookings.filter(b => b.status === 'pending' || b.status === 'approved').slice(0, 4).map(booking => (
              <div key={booking.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium">{booking.customer_name}</p>
                  <p className="text-xs text-muted-foreground">{booking.service} · {booking.date ? format(new Date(booking.date), 'MMM d') : 'No date'}</p>
                </div>
                <StatusBadge status={booking.status} />
              </div>
            ))}
            {bookings.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-6">No bookings yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Recent Messages</CardTitle>
              <Link to="/messages" className="text-xs text-primary font-medium flex items-center gap-1 hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {messages.slice(0, 4).map(msg => (
              <div key={msg.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="min-w-0 flex-1 mr-3">
                  <p className="text-sm font-medium">{msg.from_name}</p>
                  <p className="text-xs text-muted-foreground truncate">{msg.subject || msg.body?.slice(0, 60)}</p>
                </div>
                <StatusBadge status={msg.status} />
              </div>
            ))}
            {messages.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-6">No messages yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}