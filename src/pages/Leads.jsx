import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Plus, Search, Trash2, Pencil, UserPlus, Sparkles,
  Loader2, Phone, Mail, Filter, TrendingUp, Flame, Snowflake, Zap
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import StatusBadge from '@/components/shared/StatusBadge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const leadTempColors = {
  hot: 'text-red-500 bg-red-500/10',
  warm: 'text-orange-500 bg-orange-500/10',
  cold: 'text-blue-500 bg-blue-500/10',
};

const initialForm = { name: '', email: '', phone: '', source: 'website', status: 'new', business_interest: '', notes: '' };

export default function Leads() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [aiLoading, setAiLoading] = useState(null);
  const [form, setForm] = useState(initialForm);
  const qc = useQueryClient();

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list('-created_date', 100),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Lead.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); setDialogOpen(false); toast.success('Lead added'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Lead.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); setDialogOpen(false); setEditLead(null); toast.success('Lead updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Lead.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); toast.success('Lead deleted'); },
  });

  const getAIStrategy = async (lead) => {
    setAiLoading(lead.id);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a sales AI. Analyze this lead and give a SHORT (3-4 sentences) response strategy.

Lead: ${lead.name}
Status: ${lead.status}
Source: ${lead.source}
Interest: ${lead.business_interest || 'unknown'}
Notes: ${lead.notes || 'none'}

Give: 1) Lead temperature (hot/warm/cold), 2) Best approach, 3) Specific first message to send. Be concise and actionable.`,
    });
    await base44.entities.Lead.update(lead.id, { notes: (lead.notes ? lead.notes + '\n\n' : '') + '🤖 AI Strategy:\n' + result });
    qc.invalidateQueries({ queryKey: ['leads'] });
    setAiLoading(null);
    toast.success('AI strategy added to notes');
  };

  const openEdit = (lead) => {
    setEditLead(lead);
    setForm(lead);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditLead(null);
    setForm(initialForm);
    setDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editLead) updateMutation.mutate({ id: editLead.id, data: form });
    else createMutation.mutate(form);
  };

  const filtered = leads.filter(l => {
    const matchSearch = l.name?.toLowerCase().includes(search.toLowerCase()) || l.email?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || l.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    qualified: leads.filter(l => l.status === 'qualified').length,
    converted: leads.filter(l => l.status === 'converted').length,
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Lead Intelligence</h1>
          <p className="text-sm text-muted-foreground">AI-scored leads with automated follow-up strategies</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" /> Add Lead
        </Button>
      </div>

      {/* Pipeline stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', value: stats.total, color: 'bg-primary/10 text-primary' },
          { label: 'New', value: stats.new, color: 'bg-blue-500/10 text-blue-500' },
          { label: 'Qualified', value: stats.qualified, color: 'bg-purple-500/10 text-purple-500' },
          { label: 'Converted', value: stats.converted, color: 'bg-success/10 text-success' },
        ].map(s => (
          <Card key={s.label} className="p-3 border-border/60 text-center">
            <p className={cn("text-2xl font-bold", s.color.split(' ')[1])}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search leads..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="converted">Converted</SelectItem>
            <SelectItem value="lost">Lost</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {filtered.length === 0 && !isLoading ? (
        <div className="text-center py-16">
          <UserPlus className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
          <h3 className="text-base font-semibold">No leads found</h3>
          <p className="text-sm text-muted-foreground mt-1">Start capturing leads or adjust your filters</p>
          <Button className="mt-4" onClick={openCreate}><Plus className="h-4 w-4 mr-2" /> Add First Lead</Button>
        </div>
      ) : (
        <Card className="border-border/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {['Name', 'Contact', 'Source', 'Interest', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-muted-foreground px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(lead => (
                  <tr key={lead.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          {lead.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{lead.name}</p>
                          <p className="text-xs text-muted-foreground">{lead.created_date ? format(new Date(lead.created_date), 'MMM d') : ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs text-muted-foreground">{lead.email}</p>
                      {lead.phone && <p className="text-xs text-muted-foreground">{lead.phone}</p>}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-xs capitalize text-muted-foreground">{lead.source?.replace(/_/g, ' ')}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs text-muted-foreground max-w-[150px] truncate">{lead.business_interest || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={lead.status} /></td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" title="AI Strategy" onClick={() => getAIStrategy(lead)} disabled={aiLoading === lead.id}>
                          {aiLoading === lead.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-primary" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(lead)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive/70 hover:text-destructive" onClick={() => deleteMutation.mutate(lead.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editLead ? 'Edit Lead' : 'Add New Lead'}</DialogTitle></DialogHeader>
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
              <div>
                <Label>Source</Label>
                <Select value={form.source} onValueChange={v => setForm({ ...form, source: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="website">Website</SelectItem>
                    <SelectItem value="referral">Referral</SelectItem>
                    <SelectItem value="social_media">Social Media</SelectItem>
                    <SelectItem value="walk_in">Walk-in</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="qualified">Qualified</SelectItem>
                    <SelectItem value="converted">Converted</SelectItem>
                    <SelectItem value="lost">Lost</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>Business Interest</Label>
                <Input value={form.business_interest} onChange={e => setForm({ ...form, business_interest: e.target.value })} />
              </div>
              <div className="col-span-2">
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit">{editLead ? 'Update' : 'Add Lead'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}