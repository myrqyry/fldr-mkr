// Small client wrapper to call the local Gemini proxy
export async function generateWithGemini(payload: { prompt: string | string[]; images?: string[]; opts?: any }) {
  // Default to localhost:5174 for the proxy. If you run the proxy on a different
  // port or host, set window.__GEMINI_PROXY_URL = 'http://host:port' before app init.
  const base = (window as any).__GEMINI_PROXY_URL || `http://${location.hostname}:5174`;
  const url = `${base.replace(/\/$/, '')}/api/gemini/generate`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini proxy error: ${res.status} ${text}`);
  }

  return res.json();
}
