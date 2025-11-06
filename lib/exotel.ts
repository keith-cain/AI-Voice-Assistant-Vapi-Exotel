/**
 * Reusable Exotel REST API helper functions.
 * Uses Basic Auth with API key (username) and token (password).
 * Docs: https://developer.exotel.com/api/
 */
import fetch from 'node-fetch';

const EXOTEL_ACCOUNT_SID = process.env.EXOTEL_ACCOUNT_SID;
const EXOTEL_API_KEY = process.env.EXOTEL_API_KEY;
const EXOTEL_API_TOKEN = process.env.EXOTEL_API_TOKEN;
const EXOTEL_SUBDOMAIN = process.env.EXOTEL_SUBDOMAIN || 'api.exotel.com';

if (!EXOTEL_ACCOUNT_SID || !EXOTEL_API_KEY || !EXOTEL_API_TOKEN) {
  // Keep it lazy: allow import but throw at runtime when used.
}

function authHeader() {
  return 'Basic ' + Buffer.from(`${EXOTEL_API_KEY}:${EXOTEL_API_TOKEN}`).toString('base64');
}

export async function connectCall({ From, To, CallerId, TimeLimit = 1800, TimeOut = 30, StatusCallback, Url }: {
  From: string;
  To: string;
  CallerId: string;
  TimeLimit?: number;
  TimeOut?: number;
  StatusCallback?: string;
  Url?: string;
}) {
  if (!EXOTEL_ACCOUNT_SID) throw new Error('EXOTEL_ACCOUNT_SID missing');

  const url = `https://${EXOTEL_SUBDOMAIN}/v1/Accounts/${EXOTEL_ACCOUNT_SID}/Calls/connect.json`;
  const params = new URLSearchParams();
  params.set('From', From);
  params.set('To', To);
  params.set('CallerId', CallerId);
  params.set('CallType', 'trans');
  params.set('TimeLimit', String(TimeLimit));
  params.set('TimeOut', String(TimeOut));
  if (StatusCallback) params.set('StatusCallback', StatusCallback);
  if (Url) params.set('Url', Url);

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': authHeader(),
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  });

  const text = await res.text();
  try { return JSON.parse(text); } catch { return { raw: text }; }
}

export async function getCallDetails(callSid: string) {
  if (!EXOTEL_ACCOUNT_SID) throw new Error('EXOTEL_ACCOUNT_SID missing');
  const url = `https://${EXOTEL_SUBDOMAIN}/v1/Accounts/${EXOTEL_ACCOUNT_SID}/Calls/${callSid}.json`;
  const res = await fetch(url, { headers: { 'Authorization': authHeader() } });
  return res.json();
}

const exotelApi = { connectCall, getCallDetails };
export default exotelApi;
