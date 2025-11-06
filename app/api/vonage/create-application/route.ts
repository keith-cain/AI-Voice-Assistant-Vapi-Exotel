import { NextResponse } from 'next/server';

const VONAGE_API_KEY = process.env.VONAGE_API_KEY;
const VONAGE_API_SECRET = process.env.VONAGE_API_SECRET;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://ai-calling-agent.vercel.app';

/**
 * Create a Vonage Voice Application
 * This is required before importing the number to VAPI
 */
export async function POST() {
  if (!VONAGE_API_KEY || !VONAGE_API_SECRET) {
    return NextResponse.json(
      { error: 'Vonage credentials not configured' },
      { status: 500 }
    );
  }

  try {
    // Create Voice Application in Vonage
    const response = await fetch('https://api.nexmo.com/v2/applications', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${VONAGE_API_KEY}:${VONAGE_API_SECRET}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Logician AI Voice Agent',
        capabilities: {
          voice: {
            webhooks: {
              answer_url: {
                address: `${BASE_URL}/api/vonage/answer`,
                http_method: 'GET'
              },
              event_url: {
                address: `${BASE_URL}/api/vonage/events`,
                http_method: 'POST'
              }
            }
          }
        }
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to create Vonage application', details: data },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      application: data,
      applicationId: data.id,
      message: 'Vonage application created successfully!',
      nextStep: 'Update VONAGE_APPLICATION_ID in .env.local with: ' + data.id
    });
  } catch (error) {
    console.error('Error creating Vonage application:', error);
    return NextResponse.json(
      { error: 'Failed to create application', details: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function GET() {
  if (!VONAGE_API_KEY || !VONAGE_API_SECRET) {
    return NextResponse.json(
      { error: 'Vonage credentials not configured' },
      { status: 500 }
    );
  }

  try {
    // List existing applications
    const response = await fetch('https://api.nexmo.com/v2/applications', {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${VONAGE_API_KEY}:${VONAGE_API_SECRET}`).toString('base64')}`,
      },
    });

    const data = await response.json();

    return NextResponse.json({
      success: true,
      applications: data._embedded?.applications || [],
      message: 'If you see an application named "Logician AI Voice Agent", copy its ID to VONAGE_APPLICATION_ID'
    });
  } catch (error) {
    console.error('Error listing applications:', error);
    return NextResponse.json(
      { error: 'Failed to list applications', details: (error as Error).message },
      { status: 500 }
    );
  }
}
