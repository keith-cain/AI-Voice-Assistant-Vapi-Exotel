import { NextResponse } from 'next/server';

/**
 * Import Exotel SIP Trunk to VAPI
 * This allows direct SIP connection between Exotel and VAPI without phone number bridging
 * 
 * Prerequisites:
 * 1. Exotel SIP Trunk enabled (contact support@exotel.com)
 * 2. VAPI SIP feature enabled (Business/Enterprise plan)
 */

const VAPI_API_KEY = process.env.VAPI_API_KEY;
const EXOTEL_SIP_DOMAIN = process.env.EXOTEL_SIP_DOMAIN;
const EXOTEL_SIP_USERNAME = process.env.EXOTEL_SIP_USERNAME;
const EXOTEL_SIP_PASSWORD = process.env.EXOTEL_SIP_PASSWORD;

export async function POST() {
  if (!VAPI_API_KEY) {
    return NextResponse.json(
      { error: 'VAPI_API_KEY is not configured' },
      { status: 500 }
    );
  }

  if (!EXOTEL_SIP_DOMAIN || !EXOTEL_SIP_USERNAME || !EXOTEL_SIP_PASSWORD) {
    return NextResponse.json(
      { 
        error: 'Exotel SIP credentials not configured',
        message: 'Contact Exotel support to enable SIP Trunk and get credentials',
        required: ['EXOTEL_SIP_DOMAIN', 'EXOTEL_SIP_USERNAME', 'EXOTEL_SIP_PASSWORD']
      },
      { status: 500 }
    );
  }

  try {
    // Configure SIP Trunk in VAPI
    // Note: This endpoint might vary based on VAPI's actual SIP API
    const response = await fetch('https://api.vapi.ai/sip-trunk', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${VAPI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        provider: 'custom',
        name: 'Exotel SIP Trunk',
        sipDomain: EXOTEL_SIP_DOMAIN,
        username: EXOTEL_SIP_USERNAME,
        password: EXOTEL_SIP_PASSWORD,
        transport: 'udp', // or 'tcp' depending on Exotel's requirement
        description: 'Exotel India SIP Trunk for AI calling'
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { 
          error: 'Failed to configure SIP trunk', 
          details: data,
          note: 'SIP Trunk feature might require VAPI Business/Enterprise plan'
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      sipTrunk: data,
      nextSteps: [
        '1. Copy the SIP endpoint from VAPI dashboard',
        '2. Configure Exotel to forward calls to this SIP endpoint',
        '3. In Exotel dashboard, set Answer URL to use SIP forwarding',
        '4. Test by calling your ExoPhone number'
      ],
      exotelConfig: {
        message: 'Configure this in Exotel Dashboard',
        answerURL: 'Use SIP forwarding option',
        sipEndpoint: `sip:${data.endpoint || 'assistant-id@vapi-sip.ai'}`,
        note: 'Replace assistant-id with your actual VAPI assistant ID'
      }
    });
  } catch (error) {
    console.error('Error configuring SIP trunk:', error);
    return NextResponse.json(
      { 
        error: 'Failed to configure SIP trunk', 
        details: (error as Error).message,
        helpfulInfo: 'Make sure you have VAPI Business/Enterprise plan with SIP trunk support'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Exotel SIP Trunk Configuration',
    status: 'Use POST method to configure',
    requirements: {
      exotel: [
        'Contact support@exotel.com',
        'Request SIP Trunk / Elastic SIP',
        'Get: SIP Domain, Username, Password'
      ],
      vapi: [
        'VAPI Business or Enterprise plan',
        'SIP Trunk feature enabled',
        'VAPI_API_KEY configured'
      ]
    },
    envVarsNeeded: [
      'EXOTEL_SIP_DOMAIN',
      'EXOTEL_SIP_USERNAME', 
      'EXOTEL_SIP_PASSWORD'
    ],
    documentation: 'See EXOTEL_SIP_GUIDE.md for detailed setup'
  });
}
