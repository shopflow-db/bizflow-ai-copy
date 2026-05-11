import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Trash2, Pencil, Users, DollarSign, Sparkles, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import StatusBadge from '@/components/shared/StatusBadge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const initialForm = { name: '', email: '', phone: '', address: '', notes: '', status: 'active', total_spent: 0 };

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
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); setDialogOpen(false); setEditCustomer(null); toast.success('Customer updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Customer.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); toast.success('Customer deleted'); },
  });

  const getAIInsight = async (customer) => {
    setAiLoading(customer.id);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate a 2-sentence personalized insight for this customer to help the business engage them better.

Name: ${customer.name}
Status: ${customer.status}
Total Spent: $${customer.total_spent || 0}
Notes: ${customer.notes || 'none'}

Give specific, actionable advice. Be concise.`,
    });
    await base44.entities.Customer.update(customer.id, { notes: (customer.notes ? customer.notes + '\n\n' : '') + '💡 AI Insight: ' + result });
    qc.invalidateQueries({ queryKey: ['customers'] });
    setAiLoading(null);
    toast.success('AI insight added');
  };

  const openEdit = (customer) => {
    setEditCustomer(customer);
    setForm(customer);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditCustomer(null);
    setForm(initialForm);
    setDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editCustomer) updateMutation.mutate({ id: editCustomer.id, data: form });
    else createMutation.mutate(form);
  };

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = customers.reduce((a, c) => a + (c.total_spent || 0), 0);
  const vipCount = customers.filter(c => c.status === 'vip').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-sm text-muted-foreground">
            {customers.length} customers · <span className="text-success font-medium">${totalRevenue.toLocaleString()} total revenue</span> · {vipCount} VIP
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" /> Add Customer
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search customers..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 && !isLoading ? (
        <div className="text-center py-16">
          <Users className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
          <h3 className="text-base font-semibold">No customers found</h3>
          <p className="text-sm text-muted-foreground mt-1">Add customers to build your database</p>
          <Button className="mt-4" onClick={openCreate}><Plus className="h-4 w-4 mr-2" /> Add Customer</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(customer => (
            <Card key={customer.id} className="border-border/60 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-11 w-11 rounded-full flex items-center justify-center text-sm font-bold",
                      customer.status === 'vip' ? "bg-amber-500/10 text-amber-600" : "bg-primary/10 text-primary"
                    )}>
                      {customer.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.email}</p>
                    </div>
                  </div>
                  <StatusBadge status={customer.status} />
                </div>

                <div className="space-y-1 text-xs text-muted-foreground mb-3">
                  {customer.phone && <p>📞 {customer.phone}</p>}
                  {customer.address && <p>📍 {customer.address}</p>}
                  {customer.total_spent > 0 && (
                    <p className="flex items-center gap-1 text-success font-medium">
                      <DollarSign className="h-3 w-3" /> ${customer.total_spent.toLocaleString()} lifetime
                    </p>
                  )}
                </div>

                {customer.notes && (
                  <p className="text-xs text-muted-foreground border-t border-border/50 pt-2 mt-2 line-clamp-3">{customer.notes}</p>
                )}

                <div className="flex items-center justify-end gap-1 mt-3 pt-2 border-t border-border/50">
                  <Button variant="ghost" size="icon" className="h-7 w-7" title="AI Insight" onClick={() => getAIInsight(customer)} disabled={aiLoading === customer.id}>
                    {aiLoading === customer.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-primary" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(customer)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => deleteMutation.mutate(customer.id)}>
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
          <DialogHeader><DialogTitle>{editCustomer ? 'Edit Customer' : 'Add Customer'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label>Name *</Label>
                <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <Label>Email *</Label>
                <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="col-span-2">
                <Label>Address</Label>
                <Input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Total Spent ($)</Label>
                <Input type="number" value={form.total_spent} onChange={e => setForm({ ...form, total_spent: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="col-span-2">
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit">{editCustomer ? 'Update' : 'Add Customer'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}