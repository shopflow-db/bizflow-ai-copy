import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Settings as SettingsIcon, Building2, Globe, Code } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
  const [embedCode] = useState(
`<!-- AutoFlow Lead Capture Form -->
<iframe 
  src="${window.location.origin}/embed/lead-form" 
  style="width:100%;max-width:500px;height:450px;border:none;border-radius:12px;"
  title="Contact Form">
</iframe>`
  );

  const copyCode = () => {
    navigator.clipboard.writeText(embedCode);
    toast.success('Embed code copied to clipboard');
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure your business automation platform</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            Business Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Business Name</Label>
              <Input placeholder="Your Business Name" />
            </div>
            <div>
              <Label>Phone</Label>
              <Input placeholder="+1 (555) 000-0000" />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" placeholder="hello@yourbusiness.com" />
            </div>
            <div>
              <Label>Website</Label>
              <Input placeholder="https://yourbusiness.com" />
            </div>
          </div>
          <div>
            <Label>Address</Label>
            <Input placeholder="123 Main St, City, State" />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea placeholder="Brief description of your business..." rows={3} />
          </div>
          <Button>Save Changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Code className="h-4 w-4 text-primary" />
            Lead Capture Embed Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Copy this code and paste it into your website to capture leads directly into AutoFlow.
          </p>
          <div className="relative">
            <pre className="bg-muted rounded-lg p-4 text-xs overflow-x-auto">
              <code>{embedCode}</code>
            </pre>
          </div>
          <Button variant="outline" onClick={copyCode}>Copy Embed Code</Button>
        </CardContent>
      </Card>
    </div>
  );
}