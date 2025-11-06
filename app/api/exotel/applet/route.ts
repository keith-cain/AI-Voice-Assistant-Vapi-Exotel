import { NextResponse } from 'next/server';

/**
 * Exotel Applet XML endpoint
 * When Exotel connects a call, it requests this URL and follows the XML instructions
 * We'll use Passthru to forward the call to VAPI's assistant handling endpoint
 * 
 * Docs: https://developer.exotel.com/exoml/
 */
export async function GET() {
  // Get the assistant phone number or webhook URL from VAPI
  const vapiWebhookUrl = process.env.NEXT_PUBLIC_BASE_URL ? 
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/vapi/exotel-call` : 
    'https://ai-calling-agent.vercel.app/api/vapi/exotel-call';
  
  // ExoML XML response with Passthru to handle the call via our VAPI integration
  const exoml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Gather numDigits="1" timeout="60" finishOnKey="#">
        <Say>Connecting you to our AI assistant. Please wait.</Say>
        <Pause length="1"/>
    </Gather>
    <Redirect>${vapiWebhookUrl}</Redirect>
</Response>`;

  return new NextResponse(exoml, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}

export async function POST() {
  // Handle POST requests (some Exotel callbacks use POST)
  return GET();
}
