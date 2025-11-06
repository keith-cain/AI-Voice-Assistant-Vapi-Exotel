"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle, XCircle, Phone } from 'lucide-react';

type Result = {
  success?: boolean;
  data?: Record<string, unknown>;
  error?: string;
  step?: string;
} | null;

export default function VonageSetupPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [credentialId, setCredentialId] = useState<string>('');

  const setupVonage = async () => {
    setLoading(true);
    setResult(null);

    try {
      // Step 1: Create credential
      setResult({ step: 'Creating Vonage credential in VAPI...' });
      const credResponse = await fetch('/api/vapi/credentials/create-vonage', {
        method: 'POST',
      });

      const credData = await credResponse.json();

      if (!credResponse.ok) {
        throw new Error(`Step 1 Failed: ${JSON.stringify(credData, null, 2)}`);
      }

      const newCredId = credData.credentialId;
      setCredentialId(newCredId);

      // Step 2: Import number
      setResult({ step: 'Importing Vonage number to VAPI...', data: { credentialId: newCredId } });
      const importResponse = await fetch('/api/vapi/phone/import-vonage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credentialId: newCredId }),
      });

      const importData = await importResponse.json();

      if (!importResponse.ok) {
        throw new Error(`Step 2 Failed: ${JSON.stringify(importData, null, 2)}`);
      }

      setResult({ success: true, data: importData });
    } catch (err) {
      setResult({ error: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 flex items-center justify-center">
      <Card className="w-full max-w-2xl bg-slate-900/90 border-slate-700">
        <CardHeader>
          <CardTitle className="text-2xl text-slate-50 flex items-center gap-2">
            <Phone className="w-6 h-6" />
            Vonage Number Setup
          </CardTitle>
          <CardDescription className="text-slate-400">
            Import your Vonage number to VAPI (2-step process)
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="space-y-2 text-sm text-slate-300">
            <p><strong>Vonage Number:</strong> +1 (213) 498-1083</p>
            <p><strong>API Key:</strong> ee1651e2</p>
            <p><strong>Application ID:</strong> 401a5110-debc-47a2-944a-e95a81c452f0</p>
          </div>

          <div className="space-y-2 text-xs text-slate-400 bg-slate-800/50 p-4 rounded-lg">
            <p className="font-semibold text-slate-300">Setup Process:</p>
            <p>1. Create Vonage credential in VAPI</p>
            <p>2. Import phone number using credential</p>
          </div>

          <Button 
            onClick={setupVonage}
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-6"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Setting up...
              </>
            ) : (
              <>
                <Phone className="w-5 h-5 mr-2" />
                Setup Vonage Integration
              </>
            )}
          </Button>

          {result?.step && !result.success && !result.error && (
            <Alert className="bg-blue-900/20 border-blue-600">
              <Loader2 className="h-4 w-4 text-blue-400 animate-spin" />
              <AlertDescription className="text-sm text-blue-400">
                {result.step}
              </AlertDescription>
            </Alert>
          )}

          {result?.success && (
            <Alert className="bg-emerald-900/20 border-emerald-600">
              <CheckCircle className="h-4 w-4 text-emerald-400" />
              <AlertDescription className="text-sm text-emerald-400">
                <div className="space-y-2">
                  <p className="font-semibold">✓ Vonage number setup complete!</p>
                  {credentialId && (
                    <div className="bg-slate-800 p-2 rounded text-xs">
                      <p><strong>Credential ID:</strong> {credentialId}</p>
                    </div>
                  )}
                  {result.data?.phoneNumberId && (
                    <div className="bg-slate-800 p-2 rounded text-xs">
                      <p><strong>Phone Number ID:</strong> {result.data.phoneNumberId as string}</p>
                    </div>
                  )}
                  <p className="text-xs mt-2">
                    Copy the Phone Number ID to VAPI_PHONE_NUMBER_ID in .env.local
                  </p>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {result?.error && (
            <Alert className="bg-red-900/20 border-red-600">
              <XCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-sm text-red-400">
                <pre className="whitespace-pre-wrap text-xs">{result.error}</pre>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
