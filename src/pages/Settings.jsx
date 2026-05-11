import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Building2, Code, Bot, Zap, Bell, Globe, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function Settings() {
  const [copied, setCopied] = useState(false);
  const embedCode = `<!-- NexusAI Lead Capture -->
<iframe 
  src="${window.location.origin}/embed/lead-form" 
  style="width:100%;max-width:480px;height:480px;border:none;border-radius:16px;box-shadow:0 4px 24px rgba(0,0,0,0.1);"
  title="Contact Form">
</iframe>`;

  const copyCode = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    toast.success('Embed code copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const settingsSections = [
    {
      icon: Bot, title: 'AI Agent Settings',
      items: [
        { label: 'Auto-reply to messages', desc: 'AI automatically drafts replies to incoming messages', defaultOn: true },
        { label: 'AI lead scoring', desc: 'Automatically score and categorize leads as hot/warm/cold', defaultOn: true },
        { label: 'Proactive follow-ups', desc: 'AI follows up with leads that haven\'t responded', defaultOn: false },
        { label: 'Voice call simulation', desc: 'Enable AI voice call simulation feature', defaultOn: true },
      ]
    },
    {
      icon: Bell, title: 'Notifications',
      items: [
        { label: 'New lead alerts', desc: 'Get notified when a new lead is captured', defaultOn: true },
        { label: 'Booking reminders', desc: 'Receive reminders for upcoming bookings', defaultOn: true },
        { label: 'AI activity digest', desc: 'Daily summary of AI actions taken', defaultOn: false },
      ]
    },
  ];

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-slide-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure your NexusAI Business OS</p>
      </div>

      {/* Business Info */}
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" /> Business Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><Label>Business Name</Label><Input placeholder="Your Business Name" /></div>
            <div><Label>Phone</Label><Input placeholder="+1 (555) 000-0000" /></div>
            <div><Label>Email</Label><Input type="email" placeholder="hello@yourbusiness.com" /></div>
            <div><Label>Website</Label><Input placeholder="https://yourbusiness.com" /></div>
          </div>
          <div><Label>Address</Label><Input placeholder="123 Main St, City, State" /></div>
          <div><Label>Business Description (used by AI)</Label><Textarea placeholder="Describe your business for the AI to use in responses..." rows={3} /></div>
          <Button>Save Profile</Button>
        </CardContent>
      </Card>

      {/* AI Toggles */}
      {settingsSections.map(section => (
        <Card key={section.title} className="border-border/60">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <section.icon className="h-4 w-4 text-primary" /> {section.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {section.items.map((item, i) => (
              <div key={i} className="flex items-center justify-between py-1">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
                <Switch defaultChecked={item.defaultOn} />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      {/* Embed Code */}
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Code className="h-4 w-4 text-primary" /> Website Lead Capture
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Embed this on your website to automatically capture leads into NexusAI.</p>
          <div className="relative bg-muted/50 rounded-xl border border-border/60 overflow-hidden">
            <pre className="p-4 text-xs overflow-x-auto text-muted-foreground">{embedCode}</pre>
          </div>
          <Button variant="outline" onClick={copyCode} className="gap-2">
            {copied ? <CheckCircle className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Embed Code'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}