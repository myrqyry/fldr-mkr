// Small client wrapper to call the local Gemini proxy,
// with fallback to direct SDK usage (API key from Advanced section or Vite env)
import { GoogleGenAI } from '@google/genai';
import { getGeminiApiKey } from './gemini-api.ts';
import { handleError, AppError, ErrorCode } from '../../core/error-handling/error-handler';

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
        model: opts.model || 'gemini-2.0-flash-exp', // Updated default model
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
  const loadingIndicator = document.getElementById('aiLoadingIndicator');
  if (loadingIndicator) loadingIndicator.classList.remove('hidden');

  try {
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

        if (res.ok) return await res.json();

        // On 5xx errors, try fallback to direct SDK usage if a client key exists
        if (res.status >= 500) {
          const key = getClientApiKey();
          if (key) return await directGenerateWithGemini(payload);
        }

        const text = await res.text();
        throw new Error(`Gemini proxy error: ${res.status} ${text}`);
      } catch (err: any) {
        // Network error / connection refused -> fallback if possible
        const key = getClientApiKey();
        if (key) return await directGenerateWithGemini(payload);

        throw handleError(err);
      }
    }

    // No proxy (HTTPS page with no HTTPS proxy override) -> direct
    const key = getClientApiKey();
    if (key) return await directGenerateWithGemini(payload);

    throw new AppError(
        ErrorCode.API_KEY_MISSING,
        'Gemini proxy unavailable on HTTPS and no client API key is configured.',
        'Proxy unavailable and no API key found'
    );
  } finally {
    if (loadingIndicator) loadingIndicator.classList.add('hidden');
  }
}

export async function suggestColorsFromImage(imageBase64: string) {
  const button = document.getElementById('suggestColorsFromImageButton') as HTMLButtonElement;
  const originalText = button?.textContent || '';

  try {
    // Show loading state
    if (button) {
      button.disabled = true;
      button.innerHTML = `
        <svg class="animate-spin h-5 w-5 inline-block" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span class="ml-2">Analyzing...</span>
      `;
    }

    // Call existing implementation but we need to import it or move logic here
    // For now, we assume this function is called by the UI handler which calls fetchColorSuggestions
    // But wait, the review snippet suggests adding this function to gemini-client.ts.
    // However, the actual logic for fetching is likely in gemini-api.ts or spread out.
    // Let's look at `src/features/ai/gemini-api.ts`.

    // Actually, `suggestColorsFromImage` seems to be implemented in `gemini-api.ts`.
    // We should modify THAT file to add the loading state.

    // I will return nothing here and modify gemini-api.ts instead.
    return;

  } finally {
    // Restore button state
    if (button) {
      button.disabled = false;
      button.textContent = originalText;
    }
  }
}
