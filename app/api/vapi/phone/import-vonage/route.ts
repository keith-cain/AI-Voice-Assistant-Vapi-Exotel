import { NextRequest, NextResponse } from 'next/server';

const VAPI_API_KEY = process.env.VAPI_API_KEY;
const VONAGE_PHONE_NUMBER = process.env.VONAGE_PHONE_NUMBER;
const VONAGE_APPLICATION_ID = process.env.VONAGE_APPLICATION_ID;

export async function POST(request: NextRequest) {
  if (!VAPI_API_KEY) {
    return NextResponse.json(
      { error: 'VAPI_API_KEY is not configured' },
      { status: 500 }
    );
  }

  // Get credentialId from request body or env
  const body = await request.json().catch(() => ({}));
  const credentialId = body.credentialId || process.env.VAPI_VONAGE_CREDENTIAL_ID;

  if (!credentialId) {
    return NextResponse.json(
      { error: 'Missing credentialId. Please create Vonage credential first via /api/vapi/credentials/create-vonage' },
      { status: 400 }
    );
  }

  if (!VONAGE_PHONE_NUMBER) {
    return NextResponse.json(
      { error: 'VONAGE_PHONE_NUMBER not configured in .env.local' },
      { status: 500 }
    );
  }

  if (!VONAGE_APPLICATION_ID) {
    return NextResponse.json(
      { error: 'VONAGE_APPLICATION_ID not configured in .env.local' },
      { status: 500 }
    );
  }

  try {
    // Import Vonage number to Vapi using credentialId
    const importResponse = await fetch('https://api.vapi.ai/phone-number', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${VAPI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        provider: 'vonage',
        number: VONAGE_PHONE_NUMBER,
        credentialId: credentialId,
        name: 'Logician AI Voice Agent (Vonage)'
      }),
    });

    const phoneData = await importResponse.json();

    if (!importResponse.ok && importResponse.status !== 409) {
      // 409 means number already exists
      return NextResponse.json(
        { error: 'Failed to import Vonage number', details: phoneData },
        { status: importResponse.status }
      );
    }

    return NextResponse.json({
      success: true,
      phoneNumber: phoneData,
      phoneNumberId: phoneData.id,
      message: 'Vonage number successfully imported to VAPI!',
      nextSteps: [
        '1. Copy the phoneNumberId above',
        '2. Update VAPI_PHONE_NUMBER_ID in your .env.local',
        '3. Link this number to your assistant in VAPI dashboard',
        '4. Start making calls!'
      ]
    });
  } catch (error) {
    console.error('Error importing Vonage number:', error);
    return NextResponse.json(
      { error: 'Failed to import phone number', details: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function GET() {
  if (!VAPI_API_KEY) {
    return NextResponse.json(
      { error: 'VAPI_API_KEY is not configured' },
      { status: 500 }
    );
  }

  try {
    // List all phone numbers in Vapi
    const response = await fetch('https://api.vapi.ai/phone-number', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${VAPI_API_KEY}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to list phone numbers', details: data },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      phoneNumbers: data
    });
  } catch (error) {
    console.error('Error listing phone numbers:', error);
    return NextResponse.json(
      { error: 'Failed to list phone numbers', details: (error as Error).message },
      { status: 500 }
    );
  }
}
