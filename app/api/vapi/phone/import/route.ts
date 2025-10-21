import { NextRequest, NextResponse } from 'next/server';

const VAPI_API_KEY = process.env.VAPI_API_KEY;
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

export async function POST(request: NextRequest) {
  if (!VAPI_API_KEY) {
    return NextResponse.json(
      { error: 'VAPI_API_KEY is not configured' },
      { status: 500 }
    );
  }

  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
    return NextResponse.json(
      { error: 'Twilio credentials not configured' },
      { status: 500 }
    );
  }

  try {
    // Step 1: Import Twilio number to Vapi if not already done
    const importResponse = await fetch('https://api.vapi.ai/phone-number', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${VAPI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        provider: 'twilio',
        number: TWILIO_PHONE_NUMBER,
        twilioAccountSid: TWILIO_ACCOUNT_SID,
        twilioAuthToken: TWILIO_AUTH_TOKEN,
        name: 'Logician Twilio Number'
      }),
    });

    const phoneData = await importResponse.json();

    if (!importResponse.ok && importResponse.status !== 409) {
      // 409 means number already exists, which is fine
      return NextResponse.json(
        { error: 'Failed to import phone number', details: phoneData },
        { status: importResponse.status }
      );
    }

    return NextResponse.json({
      success: true,
      phoneNumber: phoneData,
      phoneNumberId: phoneData.id,
      message: 'Twilio number successfully imported to Vapi!',
      nextStep: 'Add VAPI_PHONE_NUMBER_ID to your .env.local'
    });
  } catch (error) {
    console.error('Error importing phone number:', error);
    return NextResponse.json(
      { error: 'Failed to import phone number', details: error },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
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
      { error: 'Failed to list phone numbers', details: error },
      { status: 500 }
    );
  }
}
