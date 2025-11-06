# Exotel SIP Trunk + VAPI Integration Guide

## Prerequisites
1. Exotel account with SIP Trunk enabled (contact support@exotel.com)
2. VAPI account with SIP trunk feature (available on paid plans)

## Exotel SIP Trunk Setup

### Step 1: Get SIP Credentials from Exotel
Contact Exotel support and request:
- SIP Trunk / Elastic SIP feature
- They'll provide:
  - SIP Domain (e.g., sip.exotel.com or your-account.sip.exotel.com)
  - SIP Username
  - SIP Password
  - Allowed IP addresses for your SIP endpoint

### Step 2: Configure VAPI SIP Trunk

1. Go to VAPI Dashboard: https://dashboard.vapi.ai
2. Navigate to Phone Numbers → SIP Configuration
3. Add new SIP Trunk with Exotel details:
   ```
   Provider: Custom
   SIP Domain: your-account.sip.exotel.com
   Username: [from Exotel]
   Password: [from Exotel]
   Transport: UDP (or TCP if Exotel requires)
   ```

### Step 3: Configure Exotel to Forward to VAPI

In Exotel Dashboard:
1. Go to your ExoPhone settings
2. Set "Answer URL" or "Call Flow" to use SIP forwarding
3. Point to VAPI's SIP endpoint (VAPI will provide this after you set up the trunk)
4. Format: `sip:assistant-id@vapi-sip-endpoint.com`

### Step 4: Update Your Code

Add SIP trunk support to your outbound calls:

```typescript
// In your .env.local
EXOTEL_SIP_ENABLED=true
EXOTEL_SIP_DOMAIN=your-account.sip.exotel.com
EXOTEL_SIP_USERNAME=your_sip_username
EXOTEL_SIP_PASSWORD=your_sip_password
VAPI_SIP_ENDPOINT=your-assistant@vapi-sip.ai
```

## Benefits of SIP Trunk:
✅ Direct audio connection (no international bridge needed)
✅ Better call quality
✅ Lower latency
✅ No ISD restrictions
✅ True Indian number with AI assistant

## Costs:
- Exotel SIP Trunk: Contact Exotel (usually enterprise pricing)
- VAPI SIP: Available on Business/Enterprise plans
- Per-minute charges for calls

## Alternative: Exotel Passthru API

If SIP Trunk is too expensive, use Exotel's Passthru API:

### How Passthru Works:
1. Customer calls your ExoPhone
2. Exotel sends webhook to your server
3. Your server streams audio to/from VAPI
4. You relay the audio back to Exotel

This requires a media server (we can build this with Node.js + WebRTC)

## Which Solution Do You Want?

**Option A: SIP Trunk (Enterprise)**
- Contact Exotel for SIP pricing
- I'll help you configure it once you have credentials
- Best quality, but might be expensive

**Option B: Passthru + Media Server (DIY)**
- I can build a Node.js media server
- Host it on a VPS (DigitalOcean, AWS)
- More complex but full control
- Lower cost

**Option C: Just use Vonage number (Recommended)**
- Simplest solution
- Works immediately
- ~₹150/month + call charges
- No Twilio, no complex setup

Tell me which option you prefer and I'll help you set it up!
