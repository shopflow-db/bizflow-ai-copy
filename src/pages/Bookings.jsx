import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Check, X, CalendarCheck, Trash2, Clock, CheckCircle, XCircle, Loader2, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import StatusBadge from '@/components/shared/StatusBadge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const initialForm = { customer_name: '', customer_email: '', customer_phone: '', service: '', date: '', time: '', notes: '' };

export default function Bookings() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState(initialForm);
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const qc = useQueryClient();

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 100),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Booking.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookings'] }); setDialogOpen(false); setForm(initialForm); toast.success('Booking created'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Booking.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookings'] }); toast.success('Booking updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Booking.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookings'] }); toast.success('Booking deleted'); },
  });

  const suggestTime = async () => {
    setAiSuggesting(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Suggest the best 3 available time slots for a ${form.service || 'service'} appointment for a local business. Today is ${new Date().toDateString()}. Return just 3 options as a simple list, e.g. "Monday June 16 at 10:00 AM, Wednesday June 18 at 2:00 PM, Friday June 20 at 11:00 AM". Nothing else.`,
    });
    toast.info('AI Suggestion: ' + result);
    setAiSuggesting(false);
  };

  const filtered = bookings.filter(b => statusFilter === 'all' || b.status === statusFilter);

  const stats = {
    pending: bookings.filter(b => b.status === 'pending').length,
    approved: bookings.filter(b => b.status === 'approved').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    total: bookings.length,
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Smart Bookings</h1>
          <p className="text-sm text-muted-foreground">AI-managed appointments with automatic confirmations</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Booking
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', value: stats.total, color: 'text-foreground' },
          { label: 'Pending', value: stats.pending, color: 'text-amber-500' },
          { label: 'Approved', value: stats.approved, color: 'text-success' },
          { label: 'Completed', value: stats.completed, color: 'text-primary' },
        ].map(s => (
          <Card key={s.label} className="p-3 border-border/60 text-center">
            <p className={cn("text-2xl font-bold", s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger className="w-44"><SelectValue placeholder="All Status" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Bookings</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="approved">Approved</SelectItem>
          <SelectItem value="declined">Declined</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>

      {filtered.length === 0 && !isLoading ? (
        <div className="text-center py-16">
          <CalendarCheck className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
          <h3 className="text-base font-semibold">No bookings found</h3>
          <p className="text-sm text-muted-foreground mt-1">Create a booking to get started</p>
          <Button className="mt-4" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> New Booking
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(booking => (
            <Card key={booking.id} className="border-border/60 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-semibold">{booking.customer_name}</p>
                    <p className="text-xs text-primary font-medium">{booking.service}</p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>
                <div className="space-y-1 text-xs text-muted-foreground mb-4">
                  <div className="flex items-center gap-1.5">
                    <CalendarCheck className="h-3 w-3" />
                    {booking.date ? format(new Date(booking.date), 'EEE, MMM d yyyy') : 'No date'}
                    {booking.time && <span className="font-medium text-foreground">{booking.time}</span>}
                  </div>
                  {booking.customer_email && <p>{booking.customer_email}</p>}
                  {booking.customer_phone && <p>{booking.customer_phone}</p>}
                  {booking.notes && <p className="pt-1.5 border-t border-border/50 mt-1.5 italic">{booking.notes}</p>}
                </div>
                <div className="flex items-center gap-2">
                  {booking.status === 'pending' && (
                    <>
                      <Button size="sm" className="flex-1 h-8 text-xs gradient-primary border-0" onClick={() => updateMutation.mutate({ id: booking.id, data: { status: 'approved' } })}>
                        <Check className="h-3 w-3 mr-1" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 h-8 text-xs" onClick={() => updateMutation.mutate({ id: booking.id, data: { status: 'declined' } })}>
                        <X className="h-3 w-3 mr-1" /> Decline
                      </Button>
                    </>
                  )}
                  {booking.status === 'approved' && (
                    <Button size="sm" className="flex-1 h-8 text-xs" variant="outline" onClick={() => updateMutation.mutate({ id: booking.id, data: { status: 'completed' } })}>
                      <CheckCircle className="h-3 w-3 mr-1" /> Mark Complete
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteMutation.mutate(booking.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Create Booking</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label>Customer Name *</Label>
                <Input value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} required />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.customer_email} onChange={e => setForm({ ...form, customer_email: e.target.value })} />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })} />
              </div>
              <div className="col-span-2">
                <Label>Service *</Label>
                <Input value={form.service} onChange={e => setForm({ ...form, service: e.target.value })} required />
              </div>
              <div>
                <Label>Date *</Label>
                <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Label>Time</Label>
                  <Button type="button" variant="ghost" size="sm" className="h-5 text-[10px] text-primary" onClick={suggestTime} disabled={aiSuggesting}>
                    {aiSuggesting ? <Loader2 className="h-2.5 w-2.5 mr-0.5 animate-spin" /> : <Sparkles className="h-2.5 w-2.5 mr-0.5" />}
                    AI suggest
                  </Button>
                </div>
                <Input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
              </div>
              <div className="col-span-2">
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Create Booking</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}