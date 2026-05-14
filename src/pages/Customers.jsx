import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Search, Trash2, Pencil, Users, DollarSign, Sparkles, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const initialForm = { name: '', email: '', phone: '', address: '', notes: '', status: 'active', total_spent: 0 };

const statusStyle = {
  active:   'bg-emerald-400/10 text-emerald-400',
  inactive: 'bg-zinc-400/10 text-zinc-400',
  vip:      'bg-amber-400/10 text-amber-400',
};

export default function Customers() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(initialForm);
  const [aiLoading, setAiLoading] = useState(null);
  const qc = useQueryClient();

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => base44.entities.Customer.list('-created_date', 100),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Customer.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); setDialogOpen(false); toast.success('Customer added'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Customer.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); setDialogOpen(false); setEditCustomer(null); toast.success('Updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Customer.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); toast.success('Deleted'); },
  });

  const getAIInsight = async (customer) => {
    setAiLoading(customer.id);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate a 2-sentence personalized insight to help engage this customer better.
Name: ${customer.name}, Status: ${customer.status}, Spent: $${customer.total_spent || 0}, Notes: ${customer.notes || 'none'}. Be concise and actionable.`,
    });
    await base44.entities.Customer.update(customer.id, {
      notes: (customer.notes ? customer.notes + '\n\n' : '') + '💡 ' + result
    });
    qc.invalidateQueries({ queryKey: ['customers'] });
    setAiLoading(null);
    toast.success('AI insight added');
  };

  const openEdit = (c) => { setEditCustomer(c); setForm(c); setDialogOpen(true); };
  const openCreate = () => { setEditCustomer(null); setForm(initialForm); setDialogOpen(true); };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (editCustomer) updateMutation.mutate({ id: editCustomer.id, data: form });
    else createMutation.mutate(form);
  };

  const filtered = customers.filter(c =>
    !search ||
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = customers.reduce((a, c) => a + (c.total_spent || 0), 0);

  return (
    <div className="space-y-7 animate-fade-up max-w-5xl mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-foreground">Customers</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            {customers.length} customers · <span className="text-success font-semibold">${totalRevenue.toLocaleString()} total revenue</span>
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 h-10 px-5 rounded-xl bg-primary text-[13px] font-semibold text-white hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
        >
          <Plus className="h-4 w-4" /> Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search customers..."
          className="h-10 w-full pl-9 pr-4 rounded-xl bg-card border border-border/60 text-[13px] text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors"
        />
      </div>

      {/* Empty */}
      {filtered.length === 0 && !isLoading ? (
        <div className="text-center py-20 bg-card border border-border/50 rounded-2xl">
          <Users className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-foreground">No customers yet</p>
          <p className="text-[12px] text-muted-foreground mt-1">Start building your customer database</p>
          <button
            onClick={openCreate}
            className="mt-4 inline-flex items-center gap-2 h-9 px-5 rounded-xl bg-primary text-[12px] font-semibold text-white hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> Add Customer
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map(c => (
            <div key={c.id} className="bg-card border border-border/60 rounded-2xl px-5 py-4 flex items-center gap-4 hover:border-border transition-all">
              {/* Avatar */}
              <div className={cn(
                "h-11 w-11 rounded-xl flex items-center justify-center text-[15px] font-bold shrink-0",
                c.status === 'vip' ? "bg-amber-400/10 text-amber-400" : "bg-primary/10 text-primary"
              )}>
                {c.name?.charAt(0)?.toUpperCase()}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[14px] font-semibold text-foreground">{c.name}</p>
                  <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize", statusStyle[c.status] || 'bg-muted text-muted-foreground')}>{c.status}</span>
                </div>
                <p className="text-[12px] text-muted-foreground">{c.email} {c.phone ? `· ${c.phone}` : ''}</p>
                {c.notes && <p className="text-[11px] text-muted-foreground/60 mt-0.5 line-clamp-1">{c.notes}</p>}
              </div>

              {/* Revenue */}
              {c.total_spent > 0 && (
                <div className="hidden sm:flex items-center gap-1 text-[12px] font-semibold text-success shrink-0">
                  <DollarSign className="h-3.5 w-3.5" />
                  {c.total_spent.toLocaleString()}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => getAIInsight(c)}
                  disabled={aiLoading === c.id}
                  title="AI Insight"
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors flex items-center justify-center"
                >
                  {aiLoading === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={() => openEdit(c)}
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors flex items-center justify-center"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteMutation.mutate(c.id)}
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors flex items-center justify-center"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[16px] font-bold">{editCustomer ? 'Edit Customer' : 'New Customer'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div>
              <Label className="text-[12px] font-medium text-muted-foreground">Full name *</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Jane Smith" className="mt-1 rounded-xl h-10" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[12px] font-medium text-muted-foreground">Email *</Label>
                <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="jane@email.com" className="mt-1 rounded-xl h-10" required />
              </div>
              <div>
                <Label className="text-[12px] font-medium text-muted-foreground">Phone</Label>
                <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 0000" className="mt-1 rounded-xl h-10" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[12px] font-medium text-muted-foreground">Status</Label>
                <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                  <SelectTrigger className="mt-1 rounded-xl h-10"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-[12px] font-medium text-muted-foreground">Total Spent ($)</Label>
                <Input type="number" value={form.total_spent} onChange={e => setForm({ ...form, total_spent: parseFloat(e.target.value) || 0 })} className="mt-1 rounded-xl h-10" />
              </div>
            </div>
            <div>
              <Label className="text-[12px] font-medium text-muted-foreground">Notes</Label>
              <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className="mt-1 rounded-xl resize-none" />
            </div>
            <div className="flex gap-2.5 pt-1">
              <button type="button" onClick={() => setDialogOpen(false)} className="flex-1 h-10 rounded-xl border border-border/60 text-[13px] font-medium text-foreground hover:bg-muted/60 transition-colors">Cancel</button>
              <button type="submit" className="flex-1 h-10 rounded-xl bg-primary text-[13px] font-semibold text-white hover:bg-primary/90 transition-colors">{editCustomer ? 'Save Changes' : 'Add Customer'}</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}