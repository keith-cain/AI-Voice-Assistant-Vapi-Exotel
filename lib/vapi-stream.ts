/**
 * Starter helper to open an AgentStream/WebSocket connection to VAPI and proxy audio.
 * This is a scaffold: production requires a media gateway (SIP<->WebSocket/RTP) to actually forward audio
 * from Exotel to VAPI. This code demonstrates how to open the socket and the expected flow.
 */
const VAPI_AGENTSTREAM_URL = process.env.VAPI_AGENTSTREAM_URL || process.env.VAPI_WS_URL || 'wss://api.vapi.ai/agent-stream';
const VAPI_API_KEY = process.env.VAPI_API_KEY;

async function getWebSocket() {
  // Prefer global WebSocket if available (in some runtimes), otherwise load 'ws'
  if (typeof (global as any).WebSocket !== 'undefined') {
    return (global as any).WebSocket;
  }
  // dynamic import to avoid adding hard dependency at require-time
  try {
    const wsMod = await import('ws');
    return wsMod.WebSocket;
  } catch {
    throw new Error('WebSocket implementation not available. Install `ws` (npm i ws) for server-side WebSocket support.');
  }
}

export async function startAgentStreamForCall({ callSid, from, to }: { callSid?: string; from?: string; to?: string; }) {
  if (!VAPI_API_KEY) throw new Error('VAPI_API_KEY required for AgentStream');

  const WebSocketImpl = await getWebSocket();

  // Construct a URL with assistant id and callSid (if available)
  const url = `${VAPI_AGENTSTREAM_URL}?assistantId=${encodeURIComponent(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID || '')}&callSid=${encodeURIComponent(String(callSid || ''))}`;

  const ws = new (WebSocketImpl as any)(url, {
    headers: {
      Authorization: `Bearer ${VAPI_API_KEY}`
    }
  });

  return new Promise<void>((resolve, reject) => {
    // onopen/onmessage handlers
    // Use `onopen` property for both browser and ws.WebSocket
    (ws as any).onopen = () => {
      console.log('VAPI AgentStream connected for call', callSid, from, to);
      resolve();
    };

    (ws as any).onmessage = (msg: unknown) => {
      // Handle messages (JSON events or audio chunks). Log for debugging.
      try {
        // Some servers send string JSON events
        if (typeof (msg as any).data === 'string') {
          const data = JSON.parse((msg as any).data);
          console.log('AgentStream message', data);
        } else {
          console.log('AgentStream binary message received');
        }
      } catch {
        console.log('AgentStream message parse error');
      }
    };

    (ws as any).onclose = (ev: unknown) => {
      console.log('AgentStream closed', ev);
    };

    (ws as any).onerror = (err: unknown) => {
      console.error('AgentStream error', err);
      reject(err);
    };
  });
}

