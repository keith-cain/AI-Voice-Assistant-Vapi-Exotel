"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Phone, PhoneIncoming, PhoneOutgoing } from 'lucide-react';
import { VapiButton } from '../components/VapiButton';

export default function CallCenter() {
  const [calling, setCalling] = useState(false);
  const [result, setResult] = useState<{call?: unknown; provider?: 'vapi' | 'exotel'; error?: string; message?: string} | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');

  const makeCall = async () => {
    if (!phoneNumber) {
      setResult({ error: 'Please enter a phone number' });
      return;
    }

    setCalling(true);
  setResult(null);

    try {
      const response = await fetch('/api/vapi/call/outbound', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerPhone: phoneNumber,
          customerName: customerName || 'Customer'
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to make call');
      }

  setResult({ call: data, provider: 'vapi' });
      setPhoneNumber('');
      setCustomerName('');
    } catch (err: unknown) {
      setResult({ error: (err as Error).message });
    } finally {
      setCalling(false);
    }
  };

  const makeExotelCall = async () => {
    if (!phoneNumber) {
      setResult({ error: 'Please enter a phone number' });
      return;
    }

    setCalling(true);
    setResult(null);

    try {
      const response = await fetch('/api/exotel/call/outbound', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerPhone: phoneNumber,
          customerName: customerName || 'Customer',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.details?.message || data.error || 'Failed to make Exotel call');
      }

      setResult({ call: data, provider: 'exotel', message: data.message });
      setPhoneNumber('');
      setCustomerName('');
    } catch (err: unknown) {
      setResult({ error: (err as Error).message });
    } finally {
      setCalling(false);
    }
  };

  return (
  <main className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center py-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <Phone className="w-10 h-10 text-emerald-400" />
            <h1 className="text-4xl font-bold text-slate-50">Logician Call Center</h1>
          </div>
          <p className="text-slate-300">AI Voice Assistant - Kannada Default | Multilingual Support</p>
          <p className="text-sm text-slate-400 mt-2">Phone: +17659452629</p>
        </div>

        {/* Status Cards */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="bg-emerald-900/20 border-emerald-600">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-emerald-400">✓ Active</div>
                <p className="text-sm text-slate-300 mt-2">System Ready</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-blue-900/20 border-blue-600">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-400">5 Languages</div>
                <p className="text-sm text-slate-300 mt-2">Kannada · English · Tamil · Telugu · Punjabi</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-purple-900/20 border-purple-600">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-400">24/7</div>
                <p className="text-sm text-slate-300 mt-2">Always Available</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Outbound Calls */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <div className="flex items-center gap-2">
                <PhoneOutgoing className="w-5 h-5 text-emerald-400" />
                <CardTitle className="text-emerald-400">Make Outbound Call</CardTitle>
              </div>
              <CardDescription className="text-slate-400">
                Call any number with Logician AI assistant
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-slate-300">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+919876543210"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-slate-100"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-300">Name (Optional)</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Customer Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Button 
                  onClick={makeCall}
                  disabled={calling || !phoneNumber}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-lg py-6"
                >
                  {calling ? 'Calling...' : '📞 Call via Vapi' }
                </Button>

                <Button 
                  onClick={makeExotelCall}
                  disabled={calling || !phoneNumber}
                  className="w-full bg-blue-500 hover:bg-blue-400 text-slate-950 text-lg py-6"
                >
                  {calling ? 'Calling...' : '🇮🇳 Call via Exotel'}
                </Button>
              </div>

              {typeof result?.call !== 'undefined' && (
                <Alert className="bg-emerald-900/20 border-emerald-600">
                  <AlertDescription className="text-sm text-emerald-400">
                    ✓ Call initiated via {result.provider === 'exotel' ? 'Exotel' : 'Vapi'} {result.message ? `— ${result.message}` : ''}
                  </AlertDescription>
                </Alert>
              )}

              {result?.error && (
                <Alert className="bg-red-900/20 border-red-600">
                  <AlertDescription className="text-sm text-red-400">
                    {result.error}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Inbound Calls */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <div className="flex items-center gap-2">
                <PhoneIncoming className="w-5 h-5 text-blue-400" />
                <CardTitle className="text-blue-400">Receive Inbound Calls</CardTitle>
              </div>
              <CardDescription className="text-slate-400">
                Your number is ready to receive calls
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-6 bg-slate-950 rounded-lg border border-slate-700 text-center">
                <p className="text-2xl font-bold text-blue-400 mb-2">+1 765 945 2629</p>
                <p className="text-sm text-slate-400">Call this number to talk with the AI assistant</p>
              </div>

              <div className="space-y-2 text-sm text-slate-300">
                <p className="font-semibold text-slate-200">When someone calls:</p>
                <ul className="space-y-1 text-slate-400">
                  <li>• Greets in Kannada automatically</li>
                  <li>• Detects caller&apos;s language</li>
                  <li>• Answers training program questions</li>
                  <li>• Explains pricing & EMI options</li>
                  <li>• Captures lead information</li>
                  <li>• Schedules discovery calls</li>
                </ul>
              </div>

              <Alert className="bg-blue-900/20 border-blue-600">
                <AlertDescription className="text-sm text-blue-400">
                  ✓ Inbound calling is active and ready
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>

        {/* Web Test */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-purple-400">Test via Browser</CardTitle>
            <CardDescription className="text-slate-400">
              Try the assistant directly from your browser (uses microphone)
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 py-6">
            <VapiButton className="rounded-lg bg-purple-500 hover:bg-purple-400 px-12 py-6 text-xl font-medium text-slate-950 transition" />
            <p className="text-xs text-slate-400">Click to start, speak naturally, click again to end</p>
          </CardContent>
        </Card>

        {/* Info */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200">System Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-400 mb-2"><strong className="text-slate-300">Assistant:</strong> Logician Digital Expert</p>
                <p className="text-slate-400 mb-2"><strong className="text-slate-300">Default Voice:</strong> Kannada (kn-IN-SapnaNeural)</p>
                <p className="text-slate-400 mb-2"><strong className="text-slate-300">Provider:</strong> Twilio via Vapi</p>
                <p className="text-slate-400 mb-2"><strong className="text-slate-300">Recording:</strong> Enabled</p>
              </div>
              <div>
                <p className="text-slate-400 mb-2"><strong className="text-slate-300">Max Duration:</strong> 30 minutes</p>
                <p className="text-slate-400 mb-2"><strong className="text-slate-300">Lead Capture:</strong> MongoDB</p>
                <p className="text-slate-400 mb-2"><strong className="text-slate-300">Webhook:</strong> Active</p>
                <p className="text-slate-400 mb-2"><strong className="text-slate-300">Status:</strong> Production Ready ✓</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
