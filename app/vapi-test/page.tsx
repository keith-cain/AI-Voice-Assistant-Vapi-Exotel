"use client"
import { VapiButton } from "../components/VapiButton";

export default function VapiTestPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 text-slate-50 p-6">
      <h1 className="text-3xl font-semibold">Vapi Voice Assistant Test</h1>
      <p className="max-w-xl text-center text-sm text-slate-300">
        Make sure you&apos;ve added your Vapi keys to <code>.env.local</code> and restarted the dev server.
        Click the button below to start or end a voice session with the Logician assistant.
      </p>
      <VapiButton className="rounded-lg bg-emerald-500 px-6 py-3 text-base font-medium text-slate-950 transition hover:bg-emerald-400" />
    </main>
  );
}
