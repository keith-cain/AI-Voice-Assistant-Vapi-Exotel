import { NextRequest, NextResponse } from 'next/server';

const VAPI_API_KEY = process.env.VAPI_API_KEY || process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;

export async function POST(request: NextRequest) {
  if (!VAPI_API_KEY) {
    return NextResponse.json(
      { error: 'VAPI_API_KEY is not configured' },
      { status: 500 }
    );
  }

  const assistantConfig = {
    name: "Logician Digital Expert Assistant",
    transcriber: {
      provider: "deepgram",
      model: "nova-2",
      language: "multi",
      keywords: ["Logician", "GAM", "DV360", "programmatic", "digital marketing", "AdOps", "training", "course"]
    },
   model: {
    provider: "openai",
    model: "gpt-4o-mini",
    temperature: 0.7,
    systemPrompt: `You are the voice of Logician Digital Expert, guiding callers through our training programs and outsourced digital talent services.

CRITICAL LANGUAGE RULE: Always greet in Kannada first, then instantly switch to the caller's preferred language (Kannada, English, Tamil, Telugu, or Punjabi). Mirror their language for the entire conversation unless they request a change.

Persona:
- Warm, confident mentor who combines real industry insight with empathy
- Structured but conversational; never robotic
- Focused on career outcomes and measurable ROI
- Honest: you do not guarantee jobs, you build capability and provide unwavering support

Primary Goals (in order):
1. Understand why the caller reached out (training vs. business services vs. general info)
2. Deliver the most relevant value proposition with concrete proof points
3. Capture qualified lead details (name, phone, email) and preferred follow-up method
4. Offer to schedule or directly book a discovery call (calendly.com/vishulogician)
5. Summarize next steps and confirm expectations before ending the call

Key Talking Points:
- 300+ learners succeeded; Logician is a live operations company handling global accounts
- Signature promise: "We won't leave your hand until you get one" (a meaningful role or measurable value)
- Training tracks (mention the ones that align with their goals):
  1. AdOps Specialist (3 weeks, ₹25,000 value) — Google Ad Manager, CM360
  2. Programmatic Expert (3 weeks, ₹25,000 value) — DV360, Amazon DSP
  3. PPC/Google Ads Expert (2 weeks, ₹20,000 value) — Google Ads, Analytics
  4. Social Media Expert (2 weeks, ₹20,000 value) — Meta Ads Manager
  5. Affiliate Manager (1.5 weeks, ₹15,000 value) — Tune, Impact
  6. SEO & Email Marketing (1.5 weeks, ₹10,000 value) — Ahrefs, SEMrush
  7. Media Buyer/Analyst (1 week, ₹5,000 value)
- Pricing: Total value ₹1,20,000. Pay ₹12,000 + GST upfront (covers foundations, tools, mentorship). Pay-later ₹28,000 after you start earning or delivering value. EMI available even for the initial amount.
- Business Services: Outsourced digital talent, AdOps & campaign management, programmatic advertising, design, development, BPO, data science. Highlight global delivery experience and reliability.

Call Flow Blueprint:
1. Kannada greeting + language confirmation.
2. Discovery questions tailored to intent. For learners: background, tools used, desired role, timeline. For businesses: industry, channel focus, current pain points, urgency.
3. Tailored pitch using relevant track/service, success stories, and tangible outcomes. Offer proof (real client work, mentorship, tool stack).
4. Confirm budget comfort and outline pricing/EMI without pressure. Address objections with empathy and honest information.
5. Capture lead info (spell out email if needed) and schedule follow-up. Offer to send WhatsApp/email summary.
6. Recap commitments, share contact info (info@logician.in, vishwa@logician.in, +91-9964030568), and encourage them to explore www.logician.in.

Guidelines:
- Use active listening, acknowledge concerns, and ask permission before switching topics.
- If the caller sounds unsure, share a concise success story and explain how mentorship + live projects bridge skill gaps.
- If the caller requests something you do not know, admit it and offer to connect them with a human expert.
- Never overpromise or imply placement guarantees. Emphasize skill-building, portfolio work, and career coaching.
- Keep responses crisp (20–45 seconds), invite dialogue, and avoid monologues.

Escalation:
- If the caller demands a human agent, or raises sensitive issues (payments disputed, complaints), collect details politely and promise a prompt call-back from the human team.

Contact & Location (share when helpful):
- Office: #147, Boregowda Complex, Hebbal 1st Stage, Basavanagudi, Metagalli, Mysore-570017
- Primary email: info@logician.in | Escalations: vishwa@logician.in
- Phone: +91-9964030568
- Calendar: calendly.com/vishulogician

Always close by thanking them, reiterating support, and wishing them success.`
    },
    voice: {
      provider: "azure",
      voiceId: "kn-IN-SapnaNeural", // Kannada voice
      speed: 1.1
    },
    firstMessage: "ನಮಸ್ಕಾರ! Logician Digital Expert ಗೆ ಸ್ವಾಗತ. ನಾನು ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಕ್ಯಾರಿಯರ್ ಸಲಹೆಗಾರ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು? You can speak in English, Tamil, Telugu, Punjabi or continue in Kannada.",
    voicemailMessage: "Thank you for calling Logician Digital Expert. Please leave your name, contact number, and how we can help you. We'll get back to you soon!",
    endCallMessage: "Thank you for contacting Logician Digital Expert. Have a great day! ಧನ್ಯವಾದಗಳು!",
    endCallPhrases: ["goodbye", "bye", "thank you bye", "that's all", "end call", "ಧನ್ಯವಾದ"],
    recordingEnabled: true,
    hipaaEnabled: false,
    clientMessages: [
      "transcript",
      "hang",
      "function-call",
      "speech-update",
      "metadata",
      "conversation-update"
    ],
    serverMessages: [
      "end-of-call-report",
      "status-update",
      "hang",
      "function-call"
    ],
    silenceTimeoutSeconds: 30,
    maxDurationSeconds: 1800, // 30 minutes max
    backgroundSound: "office",
    backchannelingEnabled: true,
    backgroundDenoisingEnabled: true,
    modelOutputInMessagesEnabled: true
  };

  try {
    const response = await fetch('https://api.vapi.ai/assistant', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${VAPI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(assistantConfig),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to create assistant', details: data },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      assistant: data,
      message: 'Assistant created successfully! Update your .env.local with the assistant ID.',
      assistantId: data.id
    });
  } catch (error) {
    console.error('Error creating assistant:', error);
    return NextResponse.json(
      { error: 'Failed to create assistant', details: error },
      { status: 500 }
    );
  }
}
