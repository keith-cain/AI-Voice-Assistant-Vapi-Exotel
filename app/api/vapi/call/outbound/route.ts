import { NextRequest, NextResponse } from 'next/server';

const VAPI_API_KEY = process.env.VAPI_API_KEY;
const VAPI_PHONE_NUMBER_ID = process.env.VAPI_PHONE_NUMBER_ID;
const VAPI_ASSISTANT_ID = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

export async function POST(request: NextRequest) {
  if (!VAPI_API_KEY) {
    return NextResponse.json(
      { error: 'VAPI_API_KEY is not configured. Get your private API key from dashboard.vapi.ai' },
      { status: 500 }
    );
  }

  if (!VAPI_PHONE_NUMBER_ID) {
    return NextResponse.json(
      { error: 'VAPI_PHONE_NUMBER_ID is not configured. Purchase a phone number from dashboard.vapi.ai' },
      { status: 500 }
    );
  }

  try {
    const { customerPhone, customerName } = await request.json();

    if (!customerPhone) {
      return NextResponse.json(
        { error: 'Customer phone number is required' },
        { status: 400 }
      );
    }

    // Normalize phone number to E.164 format (remove spaces, ensure + prefix)
    let normalizedPhone = customerPhone.trim().replace(/\s+/g, '');
    
    // Add + if missing
    if (!normalizedPhone.startsWith('+')) {
      normalizedPhone = '+' + normalizedPhone;
    }

    console.log('Calling number:', normalizedPhone);

    const callConfig = {
      assistantId: VAPI_ASSISTANT_ID,
      phoneNumberId: VAPI_PHONE_NUMBER_ID,
      customer: {
        number: normalizedPhone,
        name: customerName || 'Customer'
      }
    };

    const response = await fetch('https://api.vapi.ai/call/phone', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${VAPI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(callConfig),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Vapi API Error:', JSON.stringify(data, null, 2));
      return NextResponse.json(
        { error: 'Failed to initiate call', details: data, message: data.message || 'Unknown error' },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      call: data,
      message: 'Outbound call initiated successfully!'
    });
  } catch (error) {
    console.error('Error initiating call:', error);
    return NextResponse.json(
      { error: 'Failed to initiate call', details: error },
      { status: 500 }
    );
  }
}
