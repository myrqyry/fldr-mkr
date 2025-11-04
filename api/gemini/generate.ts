import { GoogleGenAI } from '@google/genai';
import { bad, ok, parseJsonBody } from './_shared';

export const config = { 
  runtime: 'nodejs',
  maxDuration: 60,
  // Vercel body size limit
  bodyParser: { sizeLimit: '10mb' }
};

export default async function handler(req: any, res: any) {
  if (req.method && req.method !== 'POST') return bad(res, 405, 'Method Not Allowed');
  try {
    console.log('Generate: starting handler');
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('Generate: GEMINI_API_KEY not set');
      return bad(res, 503, 'Gemini API key not configured on server');
    }

    console.log('Generate: parsing body');
    const body = await parseJsonBody(req);
    console.log('Generate: body parsed', { hasPrompt: !!body?.prompt, imageCount: body?.images?.length || 0 });
    const { prompt, images = [], opts = {} } = (body ?? {});

    if (!prompt || (typeof prompt !== 'string' && !Array.isArray(prompt))) {
      return bad(res, 400, 'Invalid prompt format');
    }
    if (!Array.isArray(images) || images.length > 5) {
      return bad(res, 400, 'Invalid images format or too many images');
    }

    console.log('Generate: initializing SDK');
    let ai;
    try {
      ai = new GoogleGenAI({ apiKey });
    } catch (sdkErr: any) {
      console.error('Generate: SDK initialization failed', sdkErr);
      return bad(res, 500, 'Failed to initialize AI SDK: ' + sdkErr.message);
    }
    const contents: any[] = [];

    for (const b64 of images) {
      let mime = 'image/png';
      let data = b64;
      const match = /^data:(.+);base64,(.+)$/.exec(b64);
      if (match) { mime = match[1]; data = match[2]; }
      contents.push({ inlineData: { mimeType: mime, data } });
    }

    if (typeof prompt === 'string') contents.push({ text: prompt });
    else for (const p of prompt) contents.push({ text: String(p) });

    const config: any = { ...(opts.config || {}) };
    if (!config.responseMimeType) {
      // Default to image/png so model returns inline image data when applicable
      config.responseMimeType = 'image/png';
    }
    if (opts.aspectRatio) {
      const imageGeneration = { ...(config.imageGeneration || {}) };
      imageGeneration.aspectRatio = opts.aspectRatio;
      config.imageGeneration = imageGeneration;
    }

    console.log('Generate: calling Gemini API', { model: opts.model || 'gemini-2.5-flash-image-preview', contentCount: contents.length });
    const response = await ai.models.generateContent({
      model: opts.model || 'gemini-2.5-flash-image-preview',
      contents,
      ...(Object.keys(config).length ? { config } : {}),
    });
    console.log('Generate: got response from Gemini');

    const parts = (response as any).candidates?.[0]?.content?.parts || [];
    const imagesOut: string[] = [];
    const texts: string[] = [];
    for (const part of parts) {
      if (part.text) texts.push(part.text);
      else if (part.inlineData && part.inlineData.data) {
        const data = part.inlineData.data;
        let b64: string | null = null;
        if (typeof data === 'string') b64 = data;
        else try { b64 = Buffer.from(data as any).toString('base64'); } catch { b64 = String(data); }
        imagesOut.push(b64);
      }
    }

    return ok(res, { texts, images: imagesOut });
  } catch (err: any) {
    console.error('generate function error', err);
    return bad(res, 500, String(err?.message || err));
  }
}
