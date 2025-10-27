#!/usr/bin/env node
/*
 Simple Gemini proxy for local development.

 Usage:
 1. npm install express dotenv
 2. Create a .env with GEMINI_API_KEY and optional PORT
 3. node server/gemini-proxy.js

 Security: keep your GEMINI_API_KEY secret. Run this only on a trusted machine
 or behind proper authentication when exposed to the internet.
*/
import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(bodyParser.json({ limit: '10mb' }));
app.use(cors());

const PORT = process.env.PORT || 5174;
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY in environment. See .env.example');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// POST /api/gemini/generate
// body: { prompt: string | Array, mode?: 'generate'|'edit', images?: [base64 strings], opts?: {} }
app.post('/api/gemini/generate', async (req, res) => {
  try {
    const { prompt, mode = 'generate', images = [], opts = {} } = req.body || {};

    if (!prompt || (typeof prompt !== 'string' && !Array.isArray(prompt))) {
      return res.status(400).json({ error: 'prompt is required (string or array)' });
    }

    // Build contents per the examples: inline images are objects with inlineData
    const contents = [];

    // If images provided, push them first as inlineData parts
    for (const b64 of images) {
      // allow full data: data:<mime>;base64,<data> or raw base64
      let mime = 'image/png';
      let data = b64;
      const match = /^data:(.+);base64,(.+)$/.exec(b64);
      if (match) {
        mime = match[1];
        data = match[2];
      }
      contents.push({ inlineData: { mimeType: mime, data } });
    }

    // Then the textual prompt
    if (typeof prompt === 'string') {
      contents.push({ text: prompt });
    } else if (Array.isArray(prompt)) {
      for (const p of prompt) contents.push({ text: p });
    }

    // Call Gemini
    const response = await ai.models.generateContent({
      model: opts.model || 'gemini-2.5-flash-image-preview',
      contents,
    });

    // Extract inline images (base64) and any returned text
    const parts = response.candidates?.[0]?.content?.parts || [];
    const imagesOut = [];
    const texts = [];

    for (const part of parts) {
      if (part.text) texts.push(part.text);
      else if (part.inlineData && part.inlineData.data) {
        const data = part.inlineData.data;
        let b64 = null;
        if (typeof data === 'string') {
          b64 = data; // assume it's base64 already
        } else if (data instanceof Uint8Array || data instanceof ArrayBuffer) {
          b64 = Buffer.from(data).toString('base64');
        } else {
          try { b64 = Buffer.from(data).toString('base64'); } catch (e) { b64 = String(data); }
        }
        imagesOut.push(b64);
      }
    }

    return res.json({ texts, images: imagesOut });
  } catch (err) {
    console.error('Gemini proxy error', err?.message || err);
    return res.status(500).json({ error: String(err?.message || err) });
  }
});

// simple static route for health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Gemini proxy listening on http://localhost:${PORT}`);
});
