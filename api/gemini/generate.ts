import { bad, ok, parseJsonBody, callGeminiREST, getApiKey } from './_shared';

export const config = { 
  runtime: 'nodejs',
  maxDuration: 60
};

export default async function handler(req: any, res: any) {
  if (req.method && req.method !== 'POST') return bad(res, 405, 'Method Not Allowed');
  try {
    console.log('Generate: starting handler');
    const apiKey = getApiKey();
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

    const requestParts: any[] = [];
    for (const b64 of images) {
      let mime = 'image/png';
      let data = b64;
      const match = /^data:(.+);base64,(.+)$/.exec(b64);
      if (match) { mime = match[1]; data = match[2]; }
      requestParts.push({ inlineData: { mimeType: mime, data } });
    }
    if (typeof prompt === 'string') requestParts.push({ text: prompt });
    else for (const p of prompt) requestParts.push({ text: String(p) });

    const generationConfig: any = { ...(opts.config || {}) };
    if (!generationConfig.responseMimeType) {
      generationConfig.responseMimeType = 'image/png';
    }

    console.log('Generate: calling Gemini REST API');
    const response = await callGeminiREST(apiKey, {
      model: opts.model || 'gemini-2.0-flash-exp',
      contents: [{ parts: requestParts }],
      generationConfig,
    });
    console.log('Generate: got response from Gemini');

    const responseParts = response.candidates?.[0]?.content?.parts || [];
    const imagesOut: string[] = [];
    const texts: string[] = [];
    for (const part of responseParts) {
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
