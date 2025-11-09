import { getApiKey, requestColorPalette, bad, ok, parseJsonBody } from '../_shared';

export const config = { runtime: 'nodejs' };

export default async function handler(req: any, res: any) {
  if (req.method && req.method !== 'POST') return bad(res, 405, 'Method Not Allowed');
  try {
    const body = await parseJsonBody(req);
    const { prompt } = (body ?? {});
    if (!prompt || typeof prompt !== 'string') return bad(res, 400, 'prompt must be a non-empty string');
    const apiKey = getApiKey();
    const result = await requestColorPalette(apiKey, { prompt });
    return ok(res, result);
  } catch (err: any) {
    console.error('colors/from-prompt error', err);
    return bad(res, 500, String(err?.message || err));
  }
}
