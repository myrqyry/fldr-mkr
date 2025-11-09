// Shared helpers for Vercel serverless functions
import validator from 'validator';
import { GoogleGenAI } from '@google/genai';

export function getApiKey() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');
  return apiKey;
}

export async function callGeminiREST(apiKey: string, payload: any) {
  const ai = new GoogleGenAI({ apiKey });
  const model = payload.model || 'gemini-2.5-flash-image';

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: payload.contents,
      generationConfig: payload.generationConfig,
    });
    return response;
  } catch (error: any) {
    throw new Error(`Gemini API error: ${error.message || error}`);
  }
}

export const colorPaletteJsonSchema = {
  type: 'object',
  properties: {
    colors: {
      type: 'array',
      items: { type: 'string' },
      description: 'Array of 5-6 hex color codes (including # symbol)',
    },
    reasoning: {
      type: 'string',
      description: 'Brief explanation of why these colors work together',
    },
  },
  required: ['colors'],
  additionalProperties: false,
} as const;

export function sanitizePrompt(input?: string) {
  const trimmed = (input ?? '').toString().trim();
  if (!trimmed) return 'Suggest 5-6 modern, harmonious hex colors suitable for a stylish folder icon.';
  const withoutLow = validator.stripLow(trimmed, true);
  return validator.escape(withoutLow).substring(0, 2000);
}

export async function extractStructuredJson(response: any) {
  if (!response) return null;
  const attemptParse = (value: unknown) => {
    if (!value) return null;
    if (typeof value === 'string') {
      try { return JSON.parse(value); } catch { return null; }
    }
    if (typeof value === 'object') return value as any;
    return null;
  };

  // Handle SDK response where text is a method
  if (typeof response?.text === 'function') {
    try {
      const textValue = await response.text();
      const parsed = attemptParse(textValue);
      if (parsed) return parsed;
    } catch (err) {
      console.warn('Gemini SDK response text() failed', err);
    }
  } else if (typeof response?.text === 'string') {
    const parsed = attemptParse(response.text);
    if (parsed) return parsed;
  }

  const sources: any[] = [];
  if (Array.isArray(response?.candidates)) sources.push(...response.candidates);
  // Some SDK shapes may differ; ignore unknown containers
  for (const c of sources) {
    const parts = c?.content?.parts ?? [];
    for (const part of parts) {
      const partValue = part?.functionCall?.args ?? part?.json ?? (typeof part?.text === 'string' ? part.text : null);
      const parsed = attemptParse(partValue);
      if (parsed) return parsed;
    }
  }
  // No further nested containers handled
  return null;
}

export async function requestColorPalette(apiKey: string, { prompt, imageBase64 }: { prompt?: string, imageBase64?: string }) {
  const parts: any[] = [];
  if (imageBase64) {
    const match = /^data:(.+);base64,(.+)$/.exec(imageBase64);
    const mimeType = match ? match[1] : 'image/jpeg';
    const data = match ? match[2] : imageBase64;
    parts.push({ inlineData: { mimeType, data } });
  }
  if (prompt) parts.push({ text: sanitizePrompt(prompt) });

  const response = await callGeminiREST(apiKey, {
    model: 'gemini-2.5-flash-image',
    contents: [{ parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: colorPaletteJsonSchema,
      maxOutputTokens: 200,
      temperature: 0.4,
    },
  });

  const parsed = await extractStructuredJson(response);
  if (parsed && Array.isArray(parsed.colors)) {
    const colors = parsed.colors.filter((c: string) => /^#[0-9A-Fa-f]{6}$/.test(c));
    if (colors.length) return { colors, reasoning: parsed.reasoning || '' };
  }
  // Fallback: try to pull hex codes from text
  const texts: string[] = [];
  if (typeof response?.text === 'string') { texts.push(response.text); }
  const candidates: any[] = [];
  if (Array.isArray(response?.candidates)) candidates.push(...response.candidates);
  for (const c of candidates) {
    for (const p of c?.content?.parts ?? []) {
      if (typeof p?.text === 'string') texts.push(p.text);
    }
  }
  const unique = new Set<string>();
  for (const t of texts) for (const m of (t.match(/#[0-9a-fA-F]{6}\b/g) || [])) { if (unique.size < 6) unique.add(m); }
  if (unique.size) return { colors: Array.from(unique), reasoning: 'Extracted from textual output (fallback).' };
  throw new Error('Gemini response missing colors array');
}

export function ok(res: any, data: any) {
  res.setHeader('Content-Type', 'application/json');
  res.status(200).send(JSON.stringify(data));
}

export function bad(res: any, code: number, message: string) {
  res.setHeader('Content-Type', 'application/json');
  res.status(code).send(JSON.stringify({ error: message }));
}

export async function parseJsonBody(req: any): Promise<any> {
  // In Vercel Node functions, req.body is usually already parsed
  if (req.body && typeof req.body === 'object') {
    console.log('Using pre-parsed req.body');
    return req.body;
  }
  // Fallback: manual stream parsing
  console.log('Manually parsing request body');
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try { 
        const parsed = JSON.parse(raw);
        resolve(parsed);
      } catch (err) {
        console.error('JSON parse error', err);
        resolve({});
      }
    });
    req.on('error', (err: any) => {
      console.error('Request stream error', err);
      reject(err);
    });
  });
}
