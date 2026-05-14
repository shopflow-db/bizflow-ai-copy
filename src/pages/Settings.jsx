import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Building2, Bot, Bell, Copy, CheckCircle, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

function SettingRow({ label, desc, defaultOn }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-border/40 last:border-0">
      <div className="flex-1 pr-4">
        <p className="text-[13px] font-medium text-foreground">{label}</p>
        {desc && <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>}
      </div>
      <Switch checked={on} onCheckedChange={setOn} />
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border/40">
        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <p className="text-[13px] font-semibold text-foreground">{title}</p>
      </div>
      <div className="px-5">{children}</div>
    </div>
  );
}

export default function Settings() {
  const [copied, setCopied] = useState(false);
  const embedCode = `<iframe src="${window.location.origin}/embed/lead-form" style="width:100%;max-width:480px;height:480px;border:none;border-radius:16px;" title="Booking Form"></iframe>`;

  const copyCode = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-fade-up">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">Manage your business and AI preferences</p>
      </div>

      {/* Business Profile */}
      <Section icon={Building2} title="Business Profile">
        <div className="py-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-[12px] font-medium text-muted-foreground">Business Name</Label>
              <Input placeholder="My Barber Shop" className="mt-1 rounded-xl h-10" />
            </div>
            <div>
              <Label className="text-[12px] font-medium text-muted-foreground">Phone</Label>
              <Input placeholder="+1 (555) 000-0000" className="mt-1 rounded-xl h-10" />
            </div>
            <div>
              <Label className="text-[12px] font-medium text-muted-foreground">Email</Label>
              <Input type="email" placeholder="hello@yourbusiness.com" className="mt-1 rounded-xl h-10" />
            </div>
            <div>
              <Label className="text-[12px] font-medium text-muted-foreground">Business Type</Label>
              <Input placeholder="Barber Shop, Salon, Dental..." className="mt-1 rounded-xl h-10" />
            </div>
          </div>
          <div>
            <Label className="text-[12px] font-medium text-muted-foreground">Business Description</Label>
            <Textarea placeholder="Describe your business — the AI uses this to answer customer questions." rows={3} className="mt-1 rounded-xl resize-none" />
          </div>
          <button className="h-10 px-5 rounded-xl bg-primary text-[13px] font-semibold text-white hover:bg-primary/90 transition-colors">
            Save Changes
          </button>
        </div>
      </Section>

      {/* AI Settings */}
      <Section icon={Bot} title="AI Assistant">
        <div>
          <SettingRow label="Auto-confirm bookings" desc="AI automatically approves bookings within working hours" defaultOn={true} />
          <SettingRow label="Send appointment reminders" desc="Customers receive reminders 24h before their booking" defaultOn={true} />
          <SettingRow label="AI-generated replies" desc="AI drafts replies to customer messages" defaultOn={true} />
          <SettingRow label="Smart follow-ups" desc="Follow up with customers who haven't responded in 48h" defaultOn={false} />
        </div>
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title="Notifications">
        <div>
          <SettingRow label="New booking alerts" desc="Get notified when a customer books an appointment" defaultOn={true} />
          <SettingRow label="Daily summary" desc="Morning recap of today's schedule" defaultOn={true} />
          <SettingRow label="Payment received" desc="Alert when a payment is completed" defaultOn={false} />
        </div>
      </Section>

      {/* Embed */}
      <div className="bg-card border border-border/60 rounded-2xl p-5">
        <p className="text-[13px] font-semibold text-foreground mb-1">Booking Widget</p>
        <p className="text-[12px] text-muted-foreground mb-4">Embed a booking form on your website so customers can book 24/7.</p>
        <div className="bg-muted/40 rounded-xl border border-border/50 p-4 mb-3">
          <code className="text-[11px] text-muted-foreground break-all">{embedCode}</code>
        </div>
        <button
          onClick={copyCode}
          className="flex items-center gap-2 h-9 px-4 rounded-xl border border-border/60 text-[12px] font-medium text-foreground hover:bg-muted/60 transition-colors"
        >
          {copied ? <CheckCircle className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy Embed Code'}
        </button>
      </div>
    </div>
  );
}