import { NextRequest, NextResponse } from 'next/server';

const VAPI_API_KEY = process.env.VAPI_API_KEY!;

export async function POST(request: NextRequest) {
  try {
    const vonageApiKey = process.env.VONAGE_API_KEY;
    const vonageApiSecret = process.env.VONAGE_API_SECRET;
    const vonageApplicationId = process.env.VONAGE_APPLICATION_ID;

    if (!vonageApiKey || !vonageApiSecret || !vonageApplicationId) {
      return NextResponse.json(
        { error: 'Missing Vonage credentials in environment variables' },
        { status: 500 }
      );
    }

    // Create Vonage credential in VAPI
    const response = await fetch('https://api.vapi.ai/credential', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${VAPI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        provider: 'vonage',
        apiKey: vonageApiKey,
        apiSecret: vonageApiSecret,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('VAPI credential creation error:', data);
      return NextResponse.json(
        { error: 'Failed to create Vonage credential', details: data },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      credentialId: data.id,
      credential: data,
    });
  } catch (error) {
    console.error('Error creating Vonage credential:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: (error as Error).message },
      { status: 500 }
    );
  }
}

// GET endpoint to list existing credentials
export async function GET() {
  try {
    const response = await fetch('https://api.vapi.ai/credential', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${VAPI_API_KEY}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to list credentials', details: data },
        { status: response.status }
      );
    }

    return NextResponse.json({ credentials: data });
  } catch (error) {
    console.error('Error listing credentials:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: (error as Error).message },
      { status: 500 }
    );
  }
}
