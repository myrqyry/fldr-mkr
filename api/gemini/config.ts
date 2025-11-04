export const config = { runtime: 'nodejs20.x' };

export default async function handler(_req: any, res: any) {
  const hasApiKey = Boolean(process.env.GEMINI_API_KEY);
  res.setHeader('Content-Type', 'application/json');
  res.status(200).send(JSON.stringify({ hasApiKey }));
}
