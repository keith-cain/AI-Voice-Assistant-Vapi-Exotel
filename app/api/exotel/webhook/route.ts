import { NextRequest, NextResponse } from 'next/server';
import client from '@/lib/db';
import { startAgentStreamForCall } from '@/lib/vapi-stream';

/**
 * Exotel will POST status updates and events to this endpoint.
 * We persist events and when a call is answered, we attempt to start a VAPI AgentStream session.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.formData().catch(async () => await request.json());

    // Exotel sometimes posts application/x-www-form-urlencoded, so normalize
    const payload: Record<string, unknown> = {};
    if (body && typeof (body as unknown as FormData).entries === 'function') {
      // formData
      for (const [k, v] of (body as unknown as FormData).entries()) payload[k] = v as unknown;
    } else if (typeof body === 'object') {
      Object.assign(payload, body as Record<string, unknown>);
    }

    await client.connect();
    const db = client.db();
    const events = db.collection('call_events');
    await events.insertOne({ receivedAt: new Date(), payload });

    // Common Exotel parameter: Status or CallStatus or Event
    const status = payload.Status || payload.CallStatus || payload.Event;

    // If call is answered/connected, try to start agent stream with VAPI
    if (String(status).toLowerCase().includes('in-progress') || String(status).toLowerCase().includes('answered') || String(status).toLowerCase().includes('connected')) {
      // Pass minimal info; vapi-stream will attempt to connect via WebSocket and handle audio routing
      try {
        await startAgentStreamForCall({ callSid: payload.Sid || payload.CallSid || payload.CallUUID, from: payload.From, to: payload.To });
      } catch (err) {
        console.error('Failed to start VAPI AgentStream:', err);
        await db.collection('call_errors').insertOne({ at: new Date(), error: String(err), payload });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Exotel webhook error', err);
    return NextResponse.json({ error: 'webhook failed', details: (err as Error).message }, { status: 500 });
  }
}
