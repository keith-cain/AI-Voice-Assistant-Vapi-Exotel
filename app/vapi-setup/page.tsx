"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { VapiButton } from '../components/VapiButton';

export default function VapiSetupPage() {
  const [creating, setCreating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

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
        throw new Error(data.error || 'Failed to create assistant');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center py-8">
          <h1 className="text-4xl font-bold mb-2">Logician AI Voice Assistant</h1>
          <p className="text-slate-300">Setup and test your multilingual voice assistant</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Setup Card */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-emerald-400">1. Create Assistant</CardTitle>
              <CardDescription className="text-slate-400">
                Create a new Vapi assistant configured for Logician with Kannada as default language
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

              {result && (
                <Alert className="bg-emerald-900/20 border-emerald-600">
                  <AlertDescription className="text-sm space-y-2">
                    <p className="font-semibold text-emerald-400">✓ Assistant Created!</p>
                    <p className="break-all">
                      <strong>ID:</strong> {result.assistantId}
                    </p>
                    <p className="text-xs text-slate-400">
                      Copy this ID to your .env.local as NEXT_PUBLIC_VAPI_ASSISTANT_ID
                    </p>
                  </AlertDescription>
                </Alert>
              )}

              {error && (
                <Alert className="bg-red-900/20 border-red-600">
                  <AlertDescription className="text-sm text-red-400">
                    {error}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Test Card */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-emerald-400">2. Test Voice Call</CardTitle>
              <CardDescription className="text-slate-400">
                Make a test call to your assistant (make sure to update .env.local first)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center py-4">
                <VapiButton className="rounded-lg bg-emerald-500 px-8 py-4 text-lg font-medium text-slate-950 transition hover:bg-emerald-400" />
              </div>
              <div className="text-xs text-slate-400 space-y-1">
                <p>• Allow microphone access when prompted</p>
                <p>• Assistant will greet you in Kannada</p>
                <p>• Speak in any supported language</p>
                <p>• Click again to end the call</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-sm text-emerald-400">Languages</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>• Kannada (default)</li>
                <li>• English</li>
                <li>• Tamil</li>
                <li>• Telugu</li>
                <li>• Punjabi</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-sm text-emerald-400">Capabilities</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>• Training inquiries</li>
                <li>• Business services</li>
                <li>• Schedule calls</li>
                <li>• Lead capture</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-sm text-emerald-400">Features</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>• Call recording</li>
                <li>• Transcription</li>
                <li>• Lead storage</li>
                <li>• Multi-language</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Setup Instructions */}
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-emerald-400">Setup Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-300">
            <div>
              <p className="font-semibold mb-2">Required Environment Variables:</p>
              <pre className="bg-slate-950 p-4 rounded border border-slate-700 overflow-x-auto">
{`NEXT_PUBLIC_VAPI_PUBLIC_KEY=your-public-key
NEXT_PUBLIC_VAPI_ASSISTANT_ID=your-assistant-id
VAPI_API_KEY=your-api-key
MONGODB_URI=mongodb://localhost:27017/vapi`}
              </pre>
            </div>
            <div>
              <p className="font-semibold mb-2">Steps:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Add your Vapi API key to .env.local (get it from dashboard.vapi.ai)</li>
                <li>Click "Create Logician Assistant" button above</li>
                <li>Copy the generated assistant ID to .env.local</li>
                <li>Restart your dev server: <code className="bg-slate-950 px-2 py-0.5 rounded">bun dev</code></li>
                <li>Test the voice call using the button above</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
