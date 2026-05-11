import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  GitBranch, Plus, Trash2, Zap, Clock, Mail,
  Phone, MessageSquare, CheckCircle, RefreshCw, Sparkles, Loader2
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const triggerLabels = {
  new_lead: 'New Lead Received',
  booking_created: 'Booking Created',
  booking_missed: 'Booking Missed',
  no_response_24h: 'No Response for 24h',
  no_response_48h: 'No Response for 48h',
  lead_cold: 'Lead Gone Cold',
  booking_tomorrow: '24h Before Booking',
  payment_overdue: 'Payment Overdue',
};

const actionLabels = {
  send_email: 'Send Email',
  schedule_call: 'Schedule AI Call',
  send_message: 'Send Message',
  update_lead_status: 'Update Lead Status',
  create_followup_task: 'Create Follow-up',
  send_reminder: 'Send Reminder',
};

const triggerColors = {
  new_lead: 'text-success bg-success/10',
  booking_created: 'text-primary bg-primary/10',
  booking_missed: 'text-destructive bg-destructive/10',
  no_response_24h: 'text-warning bg-warning/10',
  no_response_48h: 'text-destructive bg-destructive/10',
  lead_cold: 'text-muted-foreground bg-muted',
  booking_tomorrow: 'text-primary bg-primary/10',
  payment_overdue: 'text-destructive bg-destructive/10',
};

const defaultRules = [
  { name: 'Welcome New Lead', description: 'Automatically greet new leads with a personalized message', trigger: 'new_lead', action: 'send_email', is_active: true, delay_hours: 0, message_template: 'Hi {{name}}, thanks for reaching out! We\'ll be in touch shortly.', times_triggered: 12 },
  { name: 'Booking Reminder', description: 'Remind customers 24h before their appointment', trigger: 'booking_tomorrow', action: 'send_reminder', is_active: true, delay_hours: 0, message_template: 'Reminder: Your appointment is tomorrow. Reply to confirm or reschedule.', times_triggered: 28 },
  { name: '24h Follow-up', description: 'Follow up if lead hasn\'t responded within 24 hours', trigger: 'no_response_24h', action: 'send_message', is_active: true, delay_hours: 24, message_template: 'Just checking in! Any questions we can help with?', times_triggered: 7 },
  { name: 'Cold Lead Nurture', description: 'Re-engage leads that have gone cold', trigger: 'lead_cold', action: 'schedule_call', is_active: false, delay_hours: 72, message_template: 'Hey {{name}}, we have some new offers that might interest you!', times_triggered: 3 },
];

export default function Automation() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedTemplate, setGeneratedTemplate] = useState('');
  const [form, setForm] = useState({ name: '', description: '', trigger: 'new_lead', action: 'send_email', delay_hours: 0, message_template: '', is_active: true });
  const qc = useQueryClient();

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ['automation_rules'],
    queryFn: () => base44.entities.AutomationRule.list('-created_date', 50),
  });

  const createRule = useMutation({
    mutationFn: (data) => base44.entities.AutomationRule.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['automation_rules'] }); setDialogOpen(false); toast.success('Automation rule created'); },
  });

  const updateRule = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AutomationRule.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['automation_rules'] }),
  });

  const deleteRule = useMutation({
    mutationFn: (id) => base44.entities.AutomationRule.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['automation_rules'] }); toast.success('Rule deleted'); },
  });

  const generateTemplate = async () => {
    setGenerating(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate a professional, concise message template for a local business automation.
Trigger: ${triggerLabels[form.trigger]}
Action: ${actionLabels[form.action]}
Rule name: ${form.name || 'Business automation'}

Write just the message template text (1-3 sentences). Use {{name}} for customer name placeholder. Be warm, professional, and clear about the next step. No quotes around it.`,
    });
    setGeneratedTemplate(result);
    setForm(f => ({ ...f, message_template: result }));
    setGenerating(false);
  };

  const allRules = rules.length === 0 ? defaultRules : rules;
  const activeCount = allRules.filter(r => r.is_active).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Automation Engine</h1>
          <p className="text-sm text-muted-foreground">Smart workflows that run your business on autopilot</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Rule
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active Rules', value: activeCount, icon: Zap, color: 'text-success bg-success/10' },
          { label: 'Total Rules', value: allRules.length, icon: GitBranch, color: 'text-primary bg-primary/10' },
          { label: 'Times Triggered', value: allRules.reduce((a, r) => a + (r.times_triggered || 0), 0), icon: CheckCircle, color: 'text-warning bg-warning/10' },
        ].map(s => (
          <Card key={s.label} className="p-4 border-border/60">
            <div className="flex items-center gap-3">
              <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", s.color)}>
                <s.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Rules */}
      <div className="space-y-3">
        {allRules.map((rule, i) => (
          <Card key={rule.id || i} className="border-border/60 hover:border-primary/20 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <p className="text-sm font-semibold">{rule.name}</p>
                    {rule.times_triggered > 0 && (
                      <Badge variant="secondary" className="text-[10px] h-4">{rule.times_triggered}× triggered</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{rule.description}</p>

                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-muted-foreground">When:</span>
                      <span className={cn("px-2 py-0.5 rounded-full font-medium", triggerColors[rule.trigger] || 'text-muted-foreground bg-muted')}>
                        {triggerLabels[rule.trigger]}
                      </span>
                    </div>
                    <span className="text-muted-foreground">→</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-muted-foreground">Do:</span>
                      <span className="px-2 py-0.5 rounded-full font-medium text-primary bg-primary/10">
                        {actionLabels[rule.action]}
                      </span>
                    </div>
                    {rule.delay_hours > 0 && (
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" /> after {rule.delay_hours}h
                      </span>
                    )}
                  </div>

                  {rule.message_template && (
                    <p className="mt-2 text-xs text-muted-foreground italic bg-muted/50 px-3 py-2 rounded-lg border-l-2 border-primary/30">
                      "{rule.message_template}"
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {rule.id && (
                    <>
                      <Switch
                        checked={rule.is_active}
                        onCheckedChange={(v) => updateRule.mutate({ id: rule.id, data: { is_active: v } })}
                      />
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteRule.mutate(rule.id)}>
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
                    </>
                  )}
                  {!rule.id && (
                    <Badge variant={rule.is_active ? "default" : "secondary"} className="text-xs">
                      {rule.is_active ? 'Active' : 'Paused'}
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Rule Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Create Automation Rule</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createRule.mutate(form); }} className="space-y-4">
            <div>
              <Label>Rule Name *</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Welcome New Lead" required />
            </div>
            <div>
              <Label>Description</Label>
              <Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What does this rule do?" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Trigger (When)</Label>
                <Select value={form.trigger} onValueChange={v => setForm({ ...form, trigger: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(triggerLabels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Action (Do)</Label>
                <Select value={form.action} onValueChange={v => setForm({ ...form, action: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(actionLabels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Delay (hours after trigger)</Label>
              <Input type="number" value={form.delay_hours} onChange={e => setForm({ ...form, delay_hours: Number(e.target.value) })} min={0} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label>Message Template</Label>
                <Button type="button" variant="ghost" size="sm" className="h-7 text-xs" onClick={generateTemplate} disabled={generating}>
                  {generating ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Sparkles className="h-3 w-3 mr-1" />}
                  AI Generate
                </Button>
              </div>
              <Textarea value={form.message_template} onChange={e => setForm({ ...form, message_template: e.target.value })} rows={3} placeholder="Use {{name}} for customer name" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Create Rule</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}