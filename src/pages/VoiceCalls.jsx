import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Phone, PhoneCall, PhoneOff, PhoneMissed, Loader2, Bot,
  Mic, Clock, CheckCircle, AlertTriangle, Plus, Sparkles, Volume2
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import StatusBadge from '@/components/shared/StatusBadge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const CallStatusIcon = ({ status }) => {
  const map = {
    completed: { icon: CheckCircle, color: 'text-success' },
    no_answer: { icon: PhoneMissed, color: 'text-warning' },
    failed: { icon: PhoneOff, color: 'text-destructive' },
    in_progress: { icon: Phone, color: 'text-primary animate-pulse' },
    scheduled: { icon: Clock, color: 'text-muted-foreground' },
  };
  const { icon: Icon, color } = map[status] || map.scheduled;
  return <Icon className={cn("h-4 w-4", color)} />;
};

export default function VoiceCalls() {
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [simulateOpen, setSimulateOpen] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [simulateResult, setSimulateResult] = useState('');
  const [callForm, setCallForm] = useState({
    customer_name: '', customer_phone: '', customer_email: '',
    purpose: 'booking_confirmation', notes: ''
  });
  const [simForm, setSimForm] = useState({ customer_name: '', scenario: 'booking_confirmation', extra_context: '' });
  const qc = useQueryClient();

  const { data: calls = [], isLoading } = useQuery({
    queryKey: ['calls'],
    queryFn: () => base44.entities.CallLog.list('-created_date', 50),
  });

  const createCall = useMutation({
    mutationFn: (data) => base44.entities.CallLog.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['calls'] }); setScheduleOpen(false); toast.success('Call scheduled'); },
  });

  const updateCall = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CallLog.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['calls'] }),
  });

  const simulateCall = async () => {
    setSimulating(true);
    setSimulateResult('');
    const scenarios = {
      booking_confirmation: `You are an AI voice assistant calling to confirm a booking. The customer is ${simForm.customer_name}. Context: ${simForm.extra_context || 'Appointment tomorrow at 2 PM'}`,
      appointment_reminder: `You are an AI voice assistant calling to remind about an upcoming appointment. Customer: ${simForm.customer_name}. Context: ${simForm.extra_context || 'Appointment in 24 hours'}`,
      lead_followup: `You are an AI voice assistant following up on a lead inquiry. Customer: ${simForm.customer_name}. Context: ${simForm.extra_context || 'They inquired about services 3 days ago but haven\'t responded'}`,
      rescheduling: `You are an AI voice assistant helping reschedule a missed appointment. Customer: ${simForm.customer_name}. Context: ${simForm.extra_context || 'They missed their appointment yesterday'}`,
    };

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `${scenarios[simForm.scenario]}

Simulate a full, realistic AI phone call transcript. Generate BOTH sides of the conversation - the AI assistant and the customer.

Format it exactly like:
[AI]: Opening line
[Customer]: Response
[AI]: Follow-up
[Customer]: Response
...
[AI]: Closing

Make it 6-10 exchanges. Be natural, professional, and use a human-like conversational tone. The AI should achieve its goal (confirm/remind/follow-up/reschedule). End with a clear outcome.

After the transcript, write:
OUTCOME: [what was achieved]
DURATION: [estimated X minutes X seconds]`,
    });

    setSimulateResult(result);

    // Save the call log
    await base44.entities.CallLog.create({
      customer_name: simForm.customer_name,
      customer_phone: 'Simulated',
      purpose: simForm.scenario,
      status: 'completed',
      transcript: result,
      ai_summary: `AI-simulated ${simForm.scenario.replace(/_/g, ' ')} call`,
      outcome: 'confirmed',
      duration_seconds: 120,
    });
    qc.invalidateQueries({ queryKey: ['calls'] });
    setSimulating(false);
  };

  const stats = {
    total: calls.length,
    completed: calls.filter(c => c.status === 'completed').length,
    no_answer: calls.filter(c => c.status === 'no_answer').length,
    scheduled: calls.filter(c => c.status === 'scheduled').length,
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Voice & Calls</h1>
          <p className="text-sm text-muted-foreground">AI-powered automated calling system</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setSimulateOpen(true)}>
            <Mic className="h-4 w-4 mr-2" /> Simulate AI Call
          </Button>
          <Button onClick={() => setScheduleOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Schedule Call
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Calls', value: stats.total, icon: Phone, color: 'text-primary bg-primary/10' },
          { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'text-success bg-success/10' },
          { label: 'No Answer', value: stats.no_answer, icon: PhoneMissed, color: 'text-warning bg-warning/10' },
          { label: 'Scheduled', value: stats.scheduled, icon: Clock, color: 'text-muted-foreground bg-muted' },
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

      {/* Call Log */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Bot className="h-4 w-4 text-primary" /> Call Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          {calls.length === 0 ? (
            <div className="text-center py-12">
              <Phone className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No calls logged yet. Simulate an AI call to get started.</p>
              <Button variant="outline" className="mt-4" onClick={() => setSimulateOpen(true)}>
                <Mic className="h-4 w-4 mr-2" /> Simulate AI Call
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {calls.map(call => (
                <div key={call.id} className="py-3 flex items-start gap-3 group">
                  <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                    call.status === 'completed' ? "bg-success/10" :
                    call.status === 'no_answer' ? "bg-warning/10" :
                    "bg-muted"
                  )}>
                    <CallStatusIcon status={call.status} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium">{call.customer_name}</p>
                      <Badge variant="outline" className="text-[10px] h-4 capitalize">{call.purpose?.replace(/_/g, ' ')}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {call.customer_phone} · {call.created_date ? format(new Date(call.created_date), 'MMM d, h:mm a') : ''}
                      {call.duration_seconds > 0 && ` · ${Math.round(call.duration_seconds / 60)}m ${call.duration_seconds % 60}s`}
                    </p>
                    {call.ai_summary && <p className="text-xs text-muted-foreground mt-1">{call.ai_summary}</p>}
                    {call.transcript && (
                      <details className="mt-2">
                        <summary className="text-xs text-primary cursor-pointer hover:underline">View transcript</summary>
                        <pre className="mt-2 text-xs text-muted-foreground whitespace-pre-wrap bg-muted/50 p-3 rounded-lg max-h-48 overflow-y-auto">{call.transcript}</pre>
                      </details>
                    )}
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={call.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Schedule Call Dialog */}
      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Schedule AI Call</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createCall.mutate({ ...callForm, status: 'scheduled', direction: 'outbound' }); }} className="space-y-4">
            <div>
              <Label>Customer Name *</Label>
              <Input value={callForm.customer_name} onChange={e => setCallForm({ ...callForm, customer_name: e.target.value })} required />
            </div>
            <div>
              <Label>Phone *</Label>
              <Input value={callForm.customer_phone} onChange={e => setCallForm({ ...callForm, customer_phone: e.target.value })} required />
            </div>
            <div>
              <Label>Purpose</Label>
              <Select value={callForm.purpose} onValueChange={v => setCallForm({ ...callForm, purpose: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="booking_confirmation">Booking Confirmation</SelectItem>
                  <SelectItem value="appointment_reminder">Appointment Reminder</SelectItem>
                  <SelectItem value="lead_followup">Lead Follow-up</SelectItem>
                  <SelectItem value="rescheduling">Rescheduling</SelectItem>
                  <SelectItem value="missed_call_followup">Missed Call Follow-up</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setScheduleOpen(false)}>Cancel</Button>
              <Button type="submit">Schedule</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Simulate Call Dialog */}
      <Dialog open={simulateOpen} onOpenChange={setSimulateOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Volume2 className="h-4 w-4 text-primary" /> Simulate AI Voice Call</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {!simulateResult ? (
              <>
                <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                  <p className="text-sm text-muted-foreground">
                    The AI will simulate a complete voice call with a full transcript. This demonstrates how your AI employee would handle real customer calls.
                  </p>
                </div>
                <div>
                  <Label>Customer Name *</Label>
                  <Input value={simForm.customer_name} onChange={e => setSimForm({ ...simForm, customer_name: e.target.value })} placeholder="e.g. John Smith" required />
                </div>
                <div>
                  <Label>Call Scenario</Label>
                  <Select value={simForm.scenario} onValueChange={v => setSimForm({ ...simForm, scenario: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="booking_confirmation">Booking Confirmation</SelectItem>
                      <SelectItem value="appointment_reminder">Appointment Reminder</SelectItem>
                      <SelectItem value="lead_followup">Lead Follow-up</SelectItem>
                      <SelectItem value="rescheduling">Reschedule Missed Appointment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Additional Context (optional)</Label>
                  <Textarea value={simForm.extra_context} onChange={e => setSimForm({ ...simForm, extra_context: e.target.value })} rows={2} placeholder="e.g. Appointment is tomorrow at 3 PM for a haircut..." />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSimulateOpen(false)}>Cancel</Button>
                  <Button onClick={simulateCall} disabled={simulating || !simForm.customer_name}>
                    {simulating ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating...</> : <><Sparkles className="h-4 w-4 mr-2" />Simulate Call</>}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 p-3 bg-success/10 rounded-lg border border-success/20">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <p className="text-sm text-success font-medium">Call simulation complete — logged to call history</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Call Transcript</p>
                  <pre className="text-sm whitespace-pre-wrap bg-muted/50 p-4 rounded-xl leading-relaxed max-h-80 overflow-y-auto scrollbar-thin">{simulateResult}</pre>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setSimulateResult('')}>New Simulation</Button>
                  <Button onClick={() => { setSimulateOpen(false); setSimulateResult(''); }}>Done</Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}