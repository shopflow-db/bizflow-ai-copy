import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Check, X, CalendarCheck, Trash2, CheckCircle, Clock, Search } from 'lucide-react';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const initialForm = {
  customer_name: '', customer_email: '', customer_phone: '',
  service: '', date: '', time: '', notes: ''
};

const statusStyle = {
  pending:   { dot: 'bg-amber-400',   bg: 'bg-amber-400/10 text-amber-400' },
  approved:  { dot: 'bg-emerald-400', bg: 'bg-emerald-400/10 text-emerald-400' },
  completed: { dot: 'bg-blue-400',    bg: 'bg-blue-400/10 text-blue-400' },
  declined:  { dot: 'bg-red-400',     bg: 'bg-red-400/10 text-red-400' },
  cancelled: { dot: 'bg-zinc-400',    bg: 'bg-zinc-400/10 text-zinc-400' },
};

function StatusChip({ status }) {
  const s = statusStyle[status] || { dot: 'bg-zinc-400', bg: 'bg-zinc-400/10 text-zinc-400' };
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize", s.bg)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {status}
    </span>
  );
}

export default function Bookings() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(initialForm);
  const qc = useQueryClient();

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 100),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Booking.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      setDialogOpen(false);
      setForm(initialForm);
      toast.success('Booking created');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Booking.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookings'] }); toast.success('Updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Booking.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookings'] }); toast.success('Deleted'); },
  });

  const filtered = bookings
    .filter(b => statusFilter === 'all' || b.status === statusFilter)
    .filter(b =>
      !search ||
      b.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      b.service?.toLowerCase().includes(search.toLowerCase())
    );

  const stats = {
    total:     bookings.length,
    pending:   bookings.filter(b => b.status === 'pending').length,
    approved:  bookings.filter(b => b.status === 'approved').length,
    completed: bookings.filter(b => b.status === 'completed').length,
  };

  return (
    <div className="space-y-7 animate-fade-up max-w-5xl mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-foreground">Bookings</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">{stats.total} total · {stats.pending} pending review</p>
        </div>
        <button
          onClick={() => setDialogOpen(true)}
          className="flex items-center gap-2 h-10 px-5 rounded-xl bg-primary text-[13px] font-semibold text-white hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
        >
          <Plus className="h-4 w-4" />
          New Booking
        </button>
      </div>

      {/* Stat pills */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: 'All',       value: stats.total,     key: 'all'       },
          { label: 'Pending',   value: stats.pending,   key: 'pending'   },
          { label: 'Approved',  value: stats.approved,  key: 'approved'  },
          { label: 'Completed', value: stats.completed, key: 'completed' },
        ].map(s => (
          <button
            key={s.key}
            onClick={() => setStatusFilter(s.key)}
            className={cn(
              "flex items-center gap-2 h-9 px-4 rounded-xl text-[12px] font-semibold border transition-all",
              statusFilter === s.key
                ? "bg-primary text-white border-primary shadow-sm shadow-primary/20"
                : "bg-card text-muted-foreground border-border/60 hover:border-border hover:text-foreground"
            )}
          >
            {s.label}
            <span className={cn(
              "h-5 min-w-5 px-1 rounded-full text-[10px] font-bold flex items-center justify-center",
              statusFilter === s.key ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
            )}>
              {s.value}
            </span>
          </button>
        ))}

        {/* Search */}
        <div className="relative ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search..."
            className="h-9 pl-9 pr-4 rounded-xl bg-card border border-border/60 text-[12px] text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors w-48"
          />
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 && !isLoading ? (
        <div className="text-center py-20 bg-card border border-border/50 rounded-2xl">
          <CalendarCheck className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-foreground">No bookings found</p>
          <p className="text-[12px] text-muted-foreground mt-1">Create your first booking to get started</p>
          <button
            onClick={() => setDialogOpen(true)}
            className="mt-4 inline-flex items-center gap-2 h-9 px-5 rounded-xl bg-primary text-[12px] font-semibold text-white hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> New Booking
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map(b => (
            <div
              key={b.id}
              className="bg-card border border-border/60 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-border transition-all"
            >
              {/* Avatar + name */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-[14px] font-bold text-primary">{b.customer_name?.charAt(0)?.toUpperCase()}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-foreground truncate">{b.customer_name}</p>
                  <p className="text-[12px] text-primary font-medium truncate">{b.service}</p>
                  {b.customer_email && <p className="text-[11px] text-muted-foreground truncate">{b.customer_email}</p>}
                </div>
              </div>

              {/* Date/time */}
              <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground shrink-0">
                <Clock className="h-3.5 w-3.5" />
                {b.date ? format(new Date(b.date), 'EEE, MMM d') : 'No date'}
                {b.time && <span className="text-foreground/80 font-medium">{b.time}</span>}
              </div>

              {/* Status */}
              <StatusChip status={b.status} />

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                {b.status === 'pending' && (
                  <>
                    <button
                      onClick={() => updateMutation.mutate({ id: b.id, data: { status: 'approved' } })}
                      className="h-8 px-4 rounded-lg bg-emerald-500/10 text-emerald-400 text-[12px] font-semibold hover:bg-emerald-500/20 transition-colors flex items-center gap-1.5"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => updateMutation.mutate({ id: b.id, data: { status: 'declined' } })}
                      className="h-8 px-4 rounded-lg bg-red-500/10 text-red-400 text-[12px] font-semibold hover:bg-red-500/20 transition-colors flex items-center gap-1.5"
                    >
                      <X className="h-3.5 w-3.5" /> Decline
                    </button>
                  </>
                )}
                {b.status === 'approved' && (
                  <button
                    onClick={() => updateMutation.mutate({ id: b.id, data: { status: 'completed' } })}
                    className="h-8 px-4 rounded-lg bg-blue-500/10 text-blue-400 text-[12px] font-semibold hover:bg-blue-500/20 transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle className="h-3.5 w-3.5" /> Complete
                  </button>
                )}
                <button
                  onClick={() => deleteMutation.mutate(b.id)}
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors flex items-center justify-center"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[16px] font-bold">New Booking</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={e => { e.preventDefault(); createMutation.mutate(form); }}
            className="space-y-4 mt-2"
          >
            <div>
              <Label className="text-[12px] font-medium text-muted-foreground">Customer name *</Label>
              <Input
                value={form.customer_name}
                onChange={e => setForm({ ...form, customer_name: e.target.value })}
                placeholder="Jane Smith"
                className="mt-1 rounded-xl h-10"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[12px] font-medium text-muted-foreground">Email</Label>
                <Input type="email" value={form.customer_email} onChange={e => setForm({ ...form, customer_email: e.target.value })} placeholder="jane@email.com" className="mt-1 rounded-xl h-10" />
              </div>
              <div>
                <Label className="text-[12px] font-medium text-muted-foreground">Phone</Label>
                <Input value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })} placeholder="+1 555 0000" className="mt-1 rounded-xl h-10" />
              </div>
            </div>
            <div>
              <Label className="text-[12px] font-medium text-muted-foreground">Service *</Label>
              <Input value={form.service} onChange={e => setForm({ ...form, service: e.target.value })} placeholder="Haircut, Consultation..." className="mt-1 rounded-xl h-10" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[12px] font-medium text-muted-foreground">Date *</Label>
                <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="mt-1 rounded-xl h-10" required />
              </div>
              <div>
                <Label className="text-[12px] font-medium text-muted-foreground">Time</Label>
                <Input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} className="mt-1 rounded-xl h-10" />
              </div>
            </div>
            <div>
              <Label className="text-[12px] font-medium text-muted-foreground">Notes</Label>
              <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Any special requests..." rows={2} className="mt-1 rounded-xl resize-none" />
            </div>
            <div className="flex gap-2.5 pt-1">
              <button type="button" onClick={() => setDialogOpen(false)} className="flex-1 h-10 rounded-xl border border-border/60 text-[13px] font-medium text-foreground hover:bg-muted/60 transition-colors">Cancel</button>
              <button type="submit" className="flex-1 h-10 rounded-xl bg-primary text-[13px] font-semibold text-white hover:bg-primary/90 transition-colors">Confirm Booking</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}