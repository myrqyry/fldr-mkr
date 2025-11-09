import { getApiKey, requestColorPalette, bad, ok, parseJsonBody } from '../_shared';

export const config = { runtime: 'nodejs' };

export default async function handler(req: any, res: any) {
  if (req.method && req.method !== 'POST') return bad(res, 405, 'Method Not Allowed');
  try {
    const body = await parseJsonBody(req);
    const { imageBase64 } = (body ?? {});
    if (!imageBase64 || typeof imageBase64 !== 'string') return bad(res, 400, 'imageBase64 must be a base64 string');
    const apiKey = getApiKey();
    const result = await requestColorPalette(apiKey, { imageBase64 });
    return ok(res, result);
  } catch (err: any) {
    console.error('colors/from-image error', err);
    return bad(res, 500, String(err?.message || err));
  }
}
