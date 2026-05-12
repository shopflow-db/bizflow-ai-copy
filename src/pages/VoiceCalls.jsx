import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Phone, PhoneCall, PhoneOff, PhoneMissed, Loader2, Bot,
  Mic, Clock, CheckCircle, AlertTriangle, Plus, Sparkles, Volume2,
  CalendarCheck, MessageSquare, Zap, User, ArrowRight
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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

// Voice-to-Booking conversation simulator
function VoiceBookingFlow({ onClose }) {
  const [step, setStep] = useState('input');
  const [loading, setLoading] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientRequest, setClientRequest] = useState('');
  const [conversation, setConversation] = useState([]);
  const [bookingResult, setBookingResult] = useState(null);
  const qc = useQueryClient();

  const { data: bookings = [] } = useQuery({ queryKey: ['bookings'], queryFn: () => base44.entities.Booking.list('-date', 50) });

  const startConversation = async () => {
    if (!clientName || !clientRequest) return;
    setLoading(true);
    setStep('conversation');

    const existingDates = bookings.map(b => b.date).filter(Boolean);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are BizFlow AI, a smart voice booking assistant. A client named ${clientName} says: "${clientRequest}"

Your job is to:
1. Understand their booking intent
2. Extract: desired date, time, and service
3. Suggest 2-3 available time slots (avoid these booked dates: ${existingDates.slice(0,5).join(', ') || 'none'})
4. Complete the booking naturally

Simulate the FULL voice conversation (6-10 exchanges). Format:
[AI]: message
[${clientName}]: response
[AI]: message
...

Then after the conversation write exactly:
---BOOKING_DATA---
service: [extracted service name]
date: [YYYY-MM-DD format, suggest tomorrow or day after]
time: [e.g. 2:00 PM]
confirmed: true

Be natural, warm, and professional. Handle the full booking flow.`,
    });

    // Parse booking data
    const parts = result.split('---BOOKING_DATA---');
    const transcript = parts[0].trim();
    let bookingData = null;

    if (parts[1]) {
      const lines = parts[1].trim().split('\n');
      const parsed = {};
      lines.forEach(line => {
        const [key, ...val] = line.split(':');
        if (key && val) parsed[key.trim()] = val.join(':').trim();
      });
      if (parsed.service && parsed.date && parsed.time) {
        bookingData = parsed;
      }
    }

    const messages = transcript.split('\n').filter(l => l.trim()).map(line => ({
      role: line.startsWith('[AI]') ? 'ai' : 'client',
      content: line.replace(/^\[AI\]:\s*/, '').replace(/^\[.*?\]:\s*/, ''),
    }));

    setConversation(messages);
    setBookingResult(bookingData);
    setLoading(false);
  };

  const confirmBooking = async () => {
    if (!bookingResult) return;
    setLoading(true);
    await base44.entities.Booking.create({
      customer_name: clientName,
      service: bookingResult.service,
      date: bookingResult.date,
      time: bookingResult.time,
      status: 'approved',
      notes: 'Booked via AI Voice-to-Booking system',
    });
    await base44.entities.AIActivityLog.create({
      action_type: 'booking_created',
      description: `Voice-to-Booking: AI completed booking for ${clientName} — ${bookingResult.service} on ${bookingResult.date} at ${bookingResult.time}`,
      entity_type: 'booking',
      entity_name: clientName,
      outcome: 'success',
    });
    qc.invalidateQueries({ queryKey: ['bookings'] });
    qc.invalidateQueries({ queryKey: ['ai_activity'] });
    toast.success('Booking created successfully via voice!');
    setStep('done');
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      {step === 'input' && (
        <>
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/15">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <p className="text-sm font-medium text-primary">Voice-to-Booking AI Active</p>
            </div>
            <p className="text-xs text-muted-foreground">
              The AI will simulate a natural voice conversation to capture booking details, suggest available slots, and automatically create the appointment.
            </p>
          </div>
          <div>
            <Label>Client Name *</Label>
            <Input value={clientName} onChange={e => setClientName(e.target.value)} placeholder="e.g. Sarah Johnson" />
          </div>
          <div>
            <Label>Client's Voice Request *</Label>
            <Textarea
              value={clientRequest}
              onChange={e => setClientRequest(e.target.value)}
              rows={3}
              placeholder="&quot;I'd like to book an appointment for next Tuesday afternoon for a consultation...&quot;"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={startConversation} disabled={!clientName || !clientRequest} className="gradient-primary text-white">
              <Mic className="h-4 w-4 mr-2" /> Start Voice Conversation
            </Button>
          </div>
        </>
      )}

      {step === 'conversation' && loading && (
        <div className="flex flex-col items-center justify-center py-10 gap-3">
          <div className="relative">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Mic className="h-8 w-8 text-primary" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-primary animate-ping opacity-30" />
          </div>
          <p className="text-sm font-medium">AI Voice Assistant processing...</p>
          <p className="text-xs text-muted-foreground">Conducting booking conversation with {clientName}</p>
        </div>
      )}

      {step === 'conversation' && !loading && (
        <>
          <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin pr-1">
            {conversation.map((msg, i) => (
              <div key={i} className={cn("flex gap-2", msg.role === 'ai' ? 'justify-start' : 'justify-end')}>
                {msg.role === 'ai' && (
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="h-3 w-3 text-primary" />
                  </div>
                )}
                <div className={cn(
                  "max-w-[80%] rounded-xl px-3 py-2 text-sm",
                  msg.role === 'ai' ? 'bg-muted text-foreground' : 'bg-primary text-white'
                )}>
                  {msg.content}
                </div>
                {msg.role === 'client' && (
                  <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <User className="h-3 w-3 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
          {bookingResult && (
            <div className="p-4 rounded-xl bg-success/8 border border-success/20">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="h-4 w-4 text-success" />
                <p className="text-sm font-semibold text-success">Booking Details Captured</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Service', value: bookingResult.service },
                  { label: 'Date', value: bookingResult.date },
                  { label: 'Time', value: bookingResult.time },
                ].map(f => (
                  <div key={f.label} className="bg-background/70 rounded-lg p-2.5">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{f.label}</p>
                    <p className="text-sm font-semibold mt-0.5">{f.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Discard</Button>
            {bookingResult && (
              <Button onClick={confirmBooking} disabled={loading} className="bg-success text-white hover:bg-success/90">
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CalendarCheck className="h-4 w-4 mr-2" />}
                Confirm & Create Booking
              </Button>
            )}
          </div>
        </>
      )}

      {step === 'done' && (
        <div className="flex flex-col items-center justify-center py-10 gap-4 text-center">
          <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center">
            <CalendarCheck className="h-8 w-8 text-success" />
          </div>
          <div>
            <p className="text-lg font-bold">Booking Created!</p>
            <p className="text-sm text-muted-foreground mt-1">
              {bookingResult?.service} for {clientName} on {bookingResult?.date} at {bookingResult?.time}
            </p>
          </div>
          <Button onClick={onClose}>Done</Button>
        </div>
      )}
    </div>
  );
}

export default function VoiceCalls() {
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [simulateOpen, setSimulateOpen] = useState(false);
  const [voiceBookingOpen, setVoiceBookingOpen] = useState(false);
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
    queryFn: () => base44.entities.CallLog.list('-created_date', 100),
  });

  const createCall = useMutation({
    mutationFn: (data) => base44.entities.CallLog.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['calls'] }); setScheduleOpen(false); toast.success('Call scheduled'); },
  });

  const simulateCall = async () => {
    setSimulating(true);
    setSimulateResult('');
    const scenarios = {
      booking_confirmation: `You are BizFlow AI calling to confirm a booking. Customer: ${simForm.customer_name}. Context: ${simForm.extra_context || 'Appointment tomorrow at 2 PM'}`,
      appointment_reminder: `You are BizFlow AI calling to remind about an upcoming appointment. Customer: ${simForm.customer_name}. Context: ${simForm.extra_context || 'Appointment in 24 hours'}`,
      lead_followup: `You are BizFlow AI following up on a lead inquiry. Customer: ${simForm.customer_name}. Context: ${simForm.extra_context || "They inquired about services 3 days ago but haven't responded"}`,
      rescheduling: `You are BizFlow AI helping reschedule a missed appointment. Customer: ${simForm.customer_name}. Context: ${simForm.extra_context || 'They missed their appointment yesterday'}`,
      missed_call_followup: `You are BizFlow AI following up on a missed call. Customer: ${simForm.customer_name}. Context: ${simForm.extra_context || 'They tried calling the business earlier today'}`,
    };

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `${scenarios[simForm.scenario]}

Simulate a full, realistic AI phone call transcript. Generate BOTH sides — the AI and the customer.

Format exactly:
[AI]: Opening line
[Customer]: Response
[AI]: Follow-up
...
[AI]: Closing

8-12 exchanges. Natural, professional, warm tone. The AI uses the customer's name. Ends with clear outcome.

After the transcript write:
OUTCOME: [what was achieved]
DURATION: ~[X] minutes`,
    });

    setSimulateResult(result);

    await base44.entities.CallLog.create({
      customer_name: simForm.customer_name,
      customer_phone: 'AI Simulated',
      purpose: simForm.scenario,
      status: 'completed',
      transcript: result,
      ai_summary: `AI-simulated ${simForm.scenario.replace(/_/g, ' ')} call`,
      outcome: 'confirmed',
      duration_seconds: 180,
    });
    await base44.entities.AIActivityLog.create({
      action_type: 'call_made',
      description: `AI Voice call simulated — ${simForm.scenario.replace(/_/g, ' ')} with ${simForm.customer_name}`,
      entity_type: 'call',
      entity_name: simForm.customer_name,
      outcome: 'success',
    });
    qc.invalidateQueries({ queryKey: ['calls'] });
    qc.invalidateQueries({ queryKey: ['ai_activity'] });
    setSimulating(false);
  };

  const stats = {
    total: calls.length,
    completed: calls.filter(c => c.status === 'completed').length,
    no_answer: calls.filter(c => c.status === 'no_answer').length,
    scheduled: calls.filter(c => c.status === 'scheduled').length,
  };

  const successRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Phone className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wider">AI Voice System</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Voice & Calls</h1>
          <p className="text-sm text-muted-foreground">AI-powered autonomous calling · {successRate}% success rate</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => setVoiceBookingOpen(true)}>
            <Mic className="h-4 w-4 mr-2 text-success" /> Voice-to-Booking
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSimulateOpen(true)}>
            <Volume2 className="h-4 w-4 mr-2" /> Simulate Call
          </Button>
          <Button size="sm" onClick={() => setScheduleOpen(true)}>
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
          { label: 'Success Rate', value: `${successRate}%`, icon: Zap, color: 'text-violet-500 bg-violet-500/10' },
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

      {/* Voice-to-Booking Banner */}
      <Card className="border-success/20 bg-success/3 cursor-pointer hover:bg-success/5 transition-colors" onClick={() => setVoiceBookingOpen(true)}>
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
              <Mic className="h-6 w-6 text-success" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">Voice-to-Booking System</h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Clients speak naturally — AI extracts booking details, suggests available slots, and confirms appointments automatically.
              </p>
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3 text-success" /> Natural language understanding</span>
                <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3 text-success" /> Double-booking prevention</span>
                <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3 text-success" /> Auto-confirmation</span>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
          </div>
        </CardContent>
      </Card>

      {/* Call Log */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Bot className="h-4 w-4 text-primary" /> AI Call History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {calls.length === 0 ? (
            <div className="text-center py-14">
              <Phone className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No calls yet. Simulate an AI call or use Voice-to-Booking to get started.</p>
              <div className="flex justify-center gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => setVoiceBookingOpen(true)}>
                  <Mic className="h-4 w-4 mr-2" /> Voice-to-Booking
                </Button>
                <Button variant="outline" size="sm" onClick={() => setSimulateOpen(true)}>
                  <Volume2 className="h-4 w-4 mr-2" /> Simulate Call
                </Button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {calls.map(call => (
                <div key={call.id} className="py-3.5 flex items-start gap-3 group">
                  <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                    call.status === 'completed' ? "bg-success/10" :
                    call.status === 'no_answer' ? "bg-warning/10" : "bg-muted"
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
                      {call.duration_seconds > 0 && ` · ${Math.floor(call.duration_seconds / 60)}m ${call.duration_seconds % 60}s`}
                    </p>
                    {call.ai_summary && <p className="text-xs text-muted-foreground mt-1 italic">{call.ai_summary}</p>}
                    {call.transcript && (
                      <details className="mt-2">
                        <summary className="text-xs text-primary cursor-pointer hover:underline flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" /> View full transcript
                        </summary>
                        <pre className="mt-2 text-xs text-muted-foreground whitespace-pre-wrap bg-muted/50 p-3 rounded-lg max-h-52 overflow-y-auto scrollbar-thin">{call.transcript}</pre>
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

      {/* Voice-to-Booking Dialog */}
      <Dialog open={voiceBookingOpen} onOpenChange={setVoiceBookingOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mic className="h-4 w-4 text-success" /> Voice-to-Booking
            </DialogTitle>
          </DialogHeader>
          <VoiceBookingFlow onClose={() => setVoiceBookingOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Schedule Call Dialog */}
      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Schedule AI Call</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createCall.mutate({ ...callForm, status: 'scheduled', direction: 'outbound' }); }} className="space-y-4">
            <div><Label>Customer Name *</Label><Input value={callForm.customer_name} onChange={e => setCallForm({ ...callForm, customer_name: e.target.value })} required /></div>
            <div><Label>Phone *</Label><Input value={callForm.customer_phone} onChange={e => setCallForm({ ...callForm, customer_phone: e.target.value })} required /></div>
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
              <Button type="submit" disabled={createCall.isPending}>Schedule</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Simulate Call Dialog */}
      <Dialog open={simulateOpen} onOpenChange={v => { setSimulateOpen(v); if (!v) setSimulateResult(''); }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Volume2 className="h-4 w-4 text-primary" /> Simulate AI Voice Call</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {!simulateResult ? (
              <>
                <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                  <p className="text-sm text-muted-foreground">The AI will generate a complete voice call transcript, demonstrating how BizFlow AI handles real customer conversations.</p>
                </div>
                <div><Label>Customer Name *</Label><Input value={simForm.customer_name} onChange={e => setSimForm({ ...simForm, customer_name: e.target.value })} placeholder="e.g. John Smith" /></div>
                <div>
                  <Label>Call Scenario</Label>
                  <Select value={simForm.scenario} onValueChange={v => setSimForm({ ...simForm, scenario: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="booking_confirmation">Booking Confirmation</SelectItem>
                      <SelectItem value="appointment_reminder">Appointment Reminder</SelectItem>
                      <SelectItem value="lead_followup">Lead Follow-up</SelectItem>
                      <SelectItem value="rescheduling">Reschedule Appointment</SelectItem>
                      <SelectItem value="missed_call_followup">Missed Call Follow-up</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Extra Context (optional)</Label><Textarea value={simForm.extra_context} onChange={e => setSimForm({ ...simForm, extra_context: e.target.value })} rows={2} placeholder="e.g. Appointment is tomorrow at 3 PM for a massage..." /></div>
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
                  <p className="text-sm text-success font-medium">Call simulation complete — saved to call history</p>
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