"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VapiButton } from '../components/VapiButton';

export default function VapiDashboard() {
  const [creating, setCreating] = useState(false);
  const [calling, setCalling] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');

  const importTwilioNumber = async () => {
    setImporting(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/vapi/phone/import', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.details?.message || 'Failed to import number');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setImporting(false);
    }
  };

  const createAssistant = async () => {
    setCreating(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/vapi/assistant/create', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.details?.message || 'Failed to create assistant');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const makeOutboundCall = async () => {
    if (!phoneNumber) {
      setError('Please enter a phone number');
      return;
    }

    setCalling(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/vapi/call/outbound', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerPhone: phoneNumber,
          customerName: customerName || 'Customer'
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.details?.message || 'Failed to initiate call');
      }

      setResult(data);
      setPhoneNumber('');
      setCustomerName('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCalling(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-slate-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center py-8">
          <h1 className="text-4xl font-bold mb-2">Logician AI Voice Assistant</h1>
          <p className="text-slate-300">Multilingual calling agent for training & business inquiries</p>
        </div>

        <Tabs defaultValue="setup" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-slate-900">
            <TabsTrigger value="setup">Setup</TabsTrigger>
            <TabsTrigger value="call">Make Call</TabsTrigger>
            <TabsTrigger value="test">Web Test</TabsTrigger>
          </TabsList>

          {/* Setup Tab */}
          <TabsContent value="setup" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-emerald-400">Step 1: Get Vapi API Key</CardTitle>
                <CardDescription className="text-slate-400">
                  You need a private API key from Vapi dashboard
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ol className="list-decimal list-inside space-y-2 text-sm text-slate-300">
                  <li>Go to <a href="https://dashboard.vapi.ai" target="_blank" className="text-emerald-400 underline">dashboard.vapi.ai</a></li>
                  <li>Sign up or login to your account</li>
                  <li>Navigate to Settings → API Keys</li>
                  <li>Create a new private API key (starts with <code className="bg-slate-950 px-1">sk_...</code>)</li>
                  <li>Add it to your <code className="bg-slate-950 px-1">.env.local</code> as <code className="bg-slate-950 px-1">VAPI_API_KEY=sk_...</code></li>
                </ol>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-emerald-400">Step 2: Import Twilio Number</CardTitle>
                <CardDescription className="text-slate-400">
                  Your Twilio number (+17659452629) is already configured
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={importTwilioNumber}
                  disabled={importing}
                  className="w-full bg-blue-500 hover:bg-blue-400 text-white"
                >
                  {importing ? 'Importing Number...' : 'Import Twilio Number to Vapi'}
                </Button>
                <p className="text-xs text-slate-400">
                  This will connect your Twilio number (+17659452629) to Vapi for making calls
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-emerald-400">Step 3: Create Assistant</CardTitle>
                <CardDescription className="text-slate-400">
                  Create the Logician multilingual assistant
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={createAssistant}
                  disabled={creating}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                >
                  {creating ? 'Creating Assistant...' : 'Create Logician Assistant'}
                </Button>

                {result && result.assistantId && (
                  <Alert className="bg-emerald-900/20 border-emerald-600">
                    <AlertDescription className="text-sm space-y-2">
                      <p className="font-semibold text-emerald-400">✓ Assistant Created Successfully!</p>
                      <p className="break-all font-mono text-xs">
                        <strong>ID:</strong> {result.assistantId}
                      </p>
                      <p className="text-xs text-slate-400">
                        Update .env.local: <code className="bg-slate-950 px-1">NEXT_PUBLIC_VAPI_ASSISTANT_ID={result.assistantId}</code>
                      </p>
                    </AlertDescription>
                  </Alert>
                )}

                {error && (
                  <Alert className="bg-red-900/20 border-red-600">
                    <AlertDescription className="text-sm text-red-400">
                      <strong>Error:</strong> {error}
                      <p className="text-xs mt-2">Make sure you have added a valid private API key (starting with sk_) to .env.local</p>
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Make Call Tab */}
          <TabsContent value="call" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-emerald-400">Make Outbound Call</CardTitle>
                <CardDescription className="text-slate-400">
                  Call any phone number with the Logician AI assistant
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-slate-300">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+919964030568"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="bg-slate-950 border-slate-700 text-slate-100"
                  />
                  <p className="text-xs text-slate-400">Include country code (e.g., +91 for India)</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-slate-300">Customer Name (Optional)</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="bg-slate-950 border-slate-700 text-slate-100"
                  />
                </div>

                <Button 
                  onClick={makeOutboundCall}
                  disabled={calling || !phoneNumber}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-lg py-6"
                >
                  {calling ? 'Initiating Call...' : '📞 Call Now'}
                </Button>

                {result && result.call && (
                  <Alert className="bg-emerald-900/20 border-emerald-600">
                    <AlertDescription className="text-sm space-y-2">
                      <p className="font-semibold text-emerald-400">✓ Call Initiated!</p>
                      <p>Call ID: {result.call.id}</p>
                      <p>Status: {result.call.status}</p>
                    </AlertDescription>
                  </Alert>
                )}

                {error && (
                  <Alert className="bg-red-900/20 border-red-600">
                    <AlertDescription className="text-sm text-red-400">
                      <strong>Error:</strong> {error}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-sm text-emerald-400">What happens when you call?</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-slate-300 space-y-2">
                  <li>✓ Assistant greets in Kannada: "ನಮಸ್ಕಾರ! Logician Digital Expert ಗೆ ಸ್ವಾಗತ"</li>
                  <li>✓ Detects caller's language automatically</li>
                  <li>✓ Answers questions about training programs & pricing</li>
                  <li>✓ Explains business services</li>
                  <li>✓ Captures lead information</li>
                  <li>✓ Can schedule discovery calls</li>
                  <li>✓ Records & transcribes the conversation</li>
                  <li>✓ Stores leads in MongoDB database</li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Web Test Tab */}
          <TabsContent value="test" className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-emerald-400">Test via Web Browser</CardTitle>
                <CardDescription className="text-slate-400">
                  Test the assistant directly from your browser (uses microphone)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex justify-center py-8">
                  <VapiButton className="rounded-lg bg-emerald-500 px-12 py-6 text-xl font-medium text-slate-950 transition hover:bg-emerald-400" />
                </div>
                <div className="text-sm text-slate-400 space-y-2">
                  <p>• Allow microphone access when prompted</p>
                  <p>• Assistant greets you in Kannada first</p>
                  <p>• Speak in any supported language (Kannada, English, Tamil, Telugu, Punjabi)</p>
                  <p>• Ask about training programs, pricing, or business services</p>
                  <p>• Click the button again to end the call</p>
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-4">
              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm text-emerald-400">Try asking:</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm text-slate-300 space-y-1">
                    <li>"Tell me about AdOps training"</li>
                    <li>"What is the course fee?"</li>
                    <li>"Do you offer EMI?"</li>
                    <li>"How long is the program?"</li>
                    <li>"What tools will I learn?"</li>
                    <li>"Tell me about job placement"</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-slate-900/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-sm text-emerald-400">Supported Languages:</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm text-slate-300 space-y-1">
                    <li>🇮🇳 Kannada (ಕನ್ನಡ) - Default</li>
                    <li>🇬🇧 English</li>
                    <li>🇮🇳 Tamil (தமிழ்)</li>
                    <li>🇮🇳 Telugu (తెలుగు)</li>
                    <li>🇮🇳 Punjabi (ਪੰਜਾਬੀ)</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
