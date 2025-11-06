import { NextRequest, NextResponse } from 'next/server';
import client from '@/lib/db';

/**
 * Handle incoming calls from Exotel and connect them to VAPI assistant
 * This endpoint receives call parameters from Exotel and returns ExoML to play AI responses
 */

const VAPI_API_KEY = process.env.VAPI_API_KEY;
const VAPI_ASSISTANT_ID = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

export async function POST(request: NextRequest) {
  try {
    // Parse Exotel's form data
    const formData = await request.formData();
    const callSid = formData.get('CallSid') || formData.get('CallUUID');
    const from = formData.get('From');
    const to = formData.get('To');
    const callStatus = formData.get('CallStatus');

    console.log('Exotel call received:', { callSid, from, to, callStatus });

    // Store call info
    await client.connect();
    const db = client.db();
    await db.collection('exotel_calls').insertOne({
      createdAt: new Date(),
      callSid,
      from,
      to,
      callStatus,
      provider: 'exotel'
    });

    // Start a VAPI call session
    // Since we can't directly stream audio from Exotel to VAPI in a serverless function,
    // we'll use VAPI's phone API to have VAPI call back through a phone number
    
    // For now, return ExoML that plays the assistant's greeting
    const greeting = await getAssistantGreeting();
    
    const exoml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="woman">${greeting}</Say>
    <Gather input="speech" timeout="10" speechTimeout="3" action="${process.env.NEXT_PUBLIC_BASE_URL}/api/vapi/exotel-response">
        <Say voice="woman">Please tell me how I can help you today.</Say>
    </Gather>
    <Say voice="woman">Thank you for calling. Goodbye!</Say>
</Response>`;

    return new NextResponse(exoml, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  } catch (error) {
    console.error('Error handling Exotel call:', error);
    
    const errorExoml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="woman">Sorry, we are experiencing technical difficulties. Please try again later.</Say>
    <Hangup/>
</Response>`;

    return new NextResponse(errorExoml, {
      headers: {
        'Content-Type': 'application/xml',
      },
      status: 200, // Return 200 even on error so Exotel can play the message
    });
  }
}

async function getAssistantGreeting(): Promise<string> {
  // Fetch the first message from VAPI assistant config
  // For now, return default Kannada greeting
  return "ನಮಸ್ಕಾರ! Logician Digital Expert ಗೆ ಸ್ವಾಗತ. ನಾನು ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಕ್ಯಾರಿಯರ್ ಸಲಹೆಗಾರ.";
}

export async function GET(request: NextRequest) {
  // Handle GET requests for testing
  return POST(request);
}
