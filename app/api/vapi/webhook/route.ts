import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, call, message } = body;

    console.log('Webhook received:', { type, callId: call?.id });

    const client = await clientPromise;
    const db = client.db('vapi');
    const collection = db.collection('call_logs');

    // Store all events
    await collection.insertOne({
      eventType: type,
      callId: call?.id,
      timestamp: new Date(),
      data: body
    });

    // Handle specific events
    switch (type) {
      case 'end-of-call-report':
        // Extract lead information from the call
        const transcript = call?.transcript || '';
        const summary = call?.summary || '';
        const recordingUrl = call?.recordingUrl;
        
        // Save lead data
        const leadsCollection = db.collection('leads');
        await leadsCollection.insertOne({
          callId: call?.id,
          phoneNumber: call?.customer?.number,
          transcript,
          summary,
          recordingUrl,
          language: detectLanguage(transcript),
          intent: extractIntent(transcript),
          status: 'new',
          createdAt: new Date(),
          metadata: {
            duration: call?.endedAt && call?.startedAt 
              ? new Date(call.endedAt).getTime() - new Date(call.startedAt).getTime() 
              : 0,
            endReason: call?.endedReason
          }
        });
        
        console.log('Lead saved from call:', call?.id);
        break;

      case 'status-update':
        console.log('Call status:', call?.status);
        break;

      case 'transcript':
        console.log('Transcript update:', message);
        break;

      case 'hang':
        console.log('Call ended');
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

function detectLanguage(transcript: string): string {
  // Simple language detection based on script
  if (/[\u0C80-\u0CFF]/.test(transcript)) return 'kannada';
  if (/[\u0B80-\u0BFF]/.test(transcript)) return 'tamil';
  if (/[\u0C00-\u0C7F]/.test(transcript)) return 'telugu';
  if (/[\u0A00-\u0A7F]/.test(transcript)) return 'punjabi';
  return 'english';
}

function extractIntent(transcript: string): string {
  const lower = transcript.toLowerCase();
  
  if (lower.includes('training') || lower.includes('course') || lower.includes('program')) {
    return 'training_inquiry';
  }
  if (lower.includes('business') || lower.includes('outsourc') || lower.includes('hire')) {
    return 'business_inquiry';
  }
  if (lower.includes('schedule') || lower.includes('call') || lower.includes('appointment')) {
    return 'schedule_call';
  }
  
  return 'general_inquiry';
}
