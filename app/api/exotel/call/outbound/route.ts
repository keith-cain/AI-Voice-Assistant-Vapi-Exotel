import { NextRequest, NextResponse } from 'next/server';
import exotel from '@/lib/exotel';
import client from '@/lib/db';

function toE164(input: string): string {
  if (!input) return input;
  let n = input.trim().replace(/\s+/g, '');
  if (!n.startsWith('+')) {
    // If it looks like an Indian number without country code, assume +91
    if (/^0?\d{10}$/.test(n)) {
      n = n.replace(/^0/, '');
      n = `+91${n}`;
    } else {
      n = `+${n}`;
    }
  }
  return n;
}

export async function POST(request: NextRequest) {
  try {
    const { customerPhone, customerName } = await request.json();

    if (!customerPhone) {
      return NextResponse.json({ error: 'Customer phone number is required' }, { status: 400 });
    }

    const customerNumber = toE164(customerPhone);
    const exophone = process.env.EXOTEL_CALLER_ID || '08047360349';

    console.log('Initiating Exotel → VAPI call:', { customerNumber, exophone });

    // IMPORTANT: To connect Exotel to VAPI without Twilio, you need:
    // Option 1: Get a VAPI-supported number (Vonage, Telnyx, etc.) and use that as the bridge
    // Option 2: Use VAPI's SIP trunk feature (if available) 
    // Option 3: Keep using Twilio number (simplest)
    
    // For now, using the existing VAPI phone number as bridge
    // This is the ONLY way to connect PSTN (Exotel) to VAPI's AI
    const vapiPhoneNumber = process.env.TWILIO_PHONE_NUMBER || process.env.VAPI_PHONE_NUMBER || '+12317902852';
    
    if (!vapiPhoneNumber) {
      return NextResponse.json({
        error: 'No VAPI phone number configured. You need a phone number (Twilio/Vonage/Telnyx) to bridge Exotel to VAPI.',
        solution: 'Either use TWILIO_PHONE_NUMBER or get a Vonage/Telnyx number and import to VAPI'
      }, { status: 500 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    
    // Exotel will call customer, then connect to VAPI phone number
    const result = await exotel.connectCall({ 
      From: customerNumber,
      To: vapiPhoneNumber, // Bridge to VAPI's phone number
      CallerId: exophone,
      StatusCallback: `${baseUrl}/api/exotel/webhook`
    });

    console.log('Exotel response:', result);

    if (result.RestException) {
      // Check if it's ISD restriction
      if (result.RestException.Message?.includes('ISD') || result.RestException.Message?.includes('Forbidden')) {
        return NextResponse.json({
          error: 'International calling blocked by Exotel',
          details: result.RestException,
          solution: 'You need to either: 1) Enable ISD on Exotel account, 2) Use a VAPI number in India, or 3) Use VAPI direct (without Exotel)'
        }, { status: 400 });
      }
      
      return NextResponse.json({ 
        error: 'Exotel API error', 
        details: result.RestException 
      }, { status: 400 });
    }

    // Save call record
    await client.connect();
    const db = client.db();
    await db.collection('calls').insertOne({ 
      createdAt: new Date(), 
      provider: 'exotel-vapi-bridge',
      customerPhone: customerNumber, 
      customerName,
      vapiPhoneNumber,
      result 
    });

    return NextResponse.json({ 
      success: true, 
      result,
      message: `Call initiated! Customer will receive call from ${exophone}, then connected to AI assistant.` 
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Failed to initiate call', details: (error as Error).message },
      { status: 500 }
    );
  }
}

