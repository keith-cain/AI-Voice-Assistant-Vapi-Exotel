"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Phone, Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function MakeCallPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [calling, setCalling] = useState(false);
  const [result, setResult] = useState<{ success?: boolean; message?: string; error?: string } | null>(null);

  const makeCall = async () => {
    if (!phoneNumber.trim()) {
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
          customerName: customerName || 'Customer'
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.details?.message || 'Failed to make call');
      }

      console.log('Call response:', data);

      setResult({ success: true, message: data.message || 'Call initiated successfully! The AI agent will speak when answered.' });
      setPhoneNumber('');
      setCustomerName('');
    } catch (err) {
      setResult({ error: (err as Error).message });
    } finally {
      setCalling(false);
    }
  };

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-blue-950 p-6 flex items-center justify-center">
      <Card className="w-full max-w-md bg-slate-900/90 border-slate-700 shadow-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-500/20 p-4 rounded-full">
              <Phone className="w-8 h-8 text-blue-400" />
            </div>
          </div>
          <CardTitle className="text-2xl text-slate-50">AI Voice Call</CardTitle>
          <CardDescription className="text-slate-400">
            Enter a phone number to start an AI-powered conversation via Exotel
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-slate-300">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+919876543210 or 9876543210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-500"
                disabled={calling}
              />
              <p className="text-xs text-slate-500">Include country code or enter 10-digit Indian number</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-300">Name (Optional)</Label>
              <Input
                id="name"
                type="text"
                placeholder="Customer Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-500"
                disabled={calling}
              />
            </div>
          </div>

          <Button 
            onClick={makeCall}
            disabled={calling || !phoneNumber.trim()}
            className="w-full bg-blue-500 hover:bg-blue-400 text-white text-lg py-6"
          >
            {calling ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Calling...
              </>
            ) : (
              <>
                <Phone className="w-5 h-5 mr-2" />
                Start AI Call
              </>
            )}
          </Button>

          {result?.success && (
            <Alert className="bg-emerald-900/20 border-emerald-600">
              <CheckCircle className="h-4 w-4 text-emerald-400" />
              <AlertDescription className="text-sm text-emerald-400">
                {result.message}
              </AlertDescription>
            </Alert>
          )}

          {result?.error && (
            <Alert className="bg-red-900/20 border-red-600">
              <XCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-sm text-red-400">
                {result.error}
              </AlertDescription>
            </Alert>
          )}

          <div className="pt-4 border-t border-slate-700">
            <h3 className="text-sm font-medium text-slate-300 mb-2">What happens next?</h3>
            <ul className="text-xs text-slate-400 space-y-1">
              <li>• The system will call the number you entered</li>
              <li>• AI agent greets in Kannada (adapts to caller language)</li>
              <li>• Agent answers questions about Logician training programs</li>
              <li>• Conversation is recorded and stored</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
