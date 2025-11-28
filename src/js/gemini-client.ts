// Small client wrapper to call the local Gemini proxy,
// with fallback to direct SDK usage (API key from Advanced section or Vite env)
import { GoogleGenAI } from '@google/genai';
import { getGeminiApiKey } from './gemini-api.ts';
import { handleError, AppError, ErrorCode } from './error-handler';

function getProxyBase(): string | null {
  const override = (window as any).__GEMINI_PROXY_URL;
  if (override && typeof override === 'string') return override.replace(/\/$/, '');
  if (location.protocol === 'http:') return `http://${location.hostname}:5174`;
  if (location.protocol === 'https:') return window.location.origin;
  return null;
}


type GeneratePayload = { prompt: string | string[]; images?: string[]; opts?: any };

function getClientApiKey(): string | null {
  // Prefer saved key from Advanced section
  const stored = getGeminiApiKey();
  if (stored && stored.trim()) return stored;
  // Optional: allow Vite env fallback if provided at build time
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const envKey = import.meta?.env?.VITE_GEMINI_API_KEY as string | undefined;
  return envKey && envKey.trim() ? envKey : null;
}

async function directGenerateWithGemini(payload: GeneratePayload) {
  const apiKey = getClientApiKey();
  if (!apiKey) {
      throw new AppError(
          ErrorCode.API_KEY_MISSING,
          'No API key configured for direct Gemini usage. Please add your key in settings.'
      );
  }

  const ai = new GoogleGenAI({ apiKey });
  const { prompt, images = [], opts = {} } = payload;

  const contents: any[] = [];
  // Inline images first
  for (const b64 of images) {
    let mime = 'image/png';
    let data = b64;
    const match = /^data:(.+);base64,(.+)$/.exec(b64);
    if (match) {
      mime = match[1];
      data = match[2];
    }
    contents.push({ inlineData: { mimeType: mime, data } });
  }
  // Then prompt(s)
  if (typeof prompt === 'string') contents.push({ text: prompt });
  else if (Array.isArray(prompt)) for (const p of prompt) contents.push({ text: String(p) });

  // Build config similar to server proxy
  const config: any = { ...(opts.config || {}) };
  if (opts.aspectRatio) {
    const imageGeneration = { ...(config.imageGeneration || {}) };
    imageGeneration.aspectRatio = opts.aspectRatio;
    config.imageGeneration = imageGeneration;
  }

  try {
      const response = await ai.models.generateContent({
        model: opts.model || 'gemini-2.5-flash-image-preview',
        contents,
        ...(Object.keys(config).length ? { config } : {}),
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      const imagesOut: string[] = [];
      const texts: string[] = [];

      for (const part of parts) {
        if (part.text) texts.push(part.text);
        else if (part.inlineData && part.inlineData.data) {
          const data = part.inlineData.data;
          let b64: string | null = null;
          if (typeof data === 'string') b64 = data;
          else if ((data as any) instanceof Uint8Array || (data as any) instanceof ArrayBuffer) b64 = Buffer.from(data as any).toString('base64');
          else {
            try { b64 = Buffer.from(data as any).toString('base64'); } catch { b64 = String(data); }
          }
          imagesOut.push(b64);
        }
      }

      return { texts, images: imagesOut };
  } catch (error) {
      throw handleError(error);
  }
}

export async function generateWithGemini(payload: GeneratePayload) {
  // Only use proxy when available and safe for current protocol
  const base = getProxyBase();
  const url = base ? `${base}/api/gemini/generate` : null;

  if (url) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) return res.json();

      // On 5xx errors, try fallback to direct SDK usage if a client key exists
      if (res.status >= 500) {
        const key = getClientApiKey();
        if (key) return directGenerateWithGemini(payload);
      }

      const text = await res.text();
      throw new Error(`Gemini proxy error: ${res.status} ${text}`);
    } catch (err: any) {
      // Network error / connection refused -> fallback if possible
      const key = getClientApiKey();
      if (key) return directGenerateWithGemini(payload);

      throw handleError(err);
    }
  }

  // No proxy (HTTPS page with no HTTPS proxy override) -> direct
  const key = getClientApiKey();
  if (key) return directGenerateWithGemini(payload);

  throw new AppError(
      ErrorCode.API_KEY_MISSING,
      'Gemini proxy unavailable on HTTPS and no client API key is configured.',
      'Proxy unavailable and no API key found'
  );
}
