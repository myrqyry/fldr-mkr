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
import validator from 'validator';

dotenv.config();

const app = express();
// Configure CORS first so even parsing errors include CORS headers
const allowedOrigins =
  process.env.NODE_ENV === 'production'
    ? ['https://yourdomain.com', 'https://www.yourdomain.com']
    : [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:3000',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
        'http://127.0.0.1:3000',
      ];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: false,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

// Parse large JSON payloads (e.g., base64 images)
app.use(bodyParser.json({ limit: '25mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '25mb' }));

const PORT = process.env.PORT || 5174;
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY in environment. See .env.example');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const colorPaletteJsonSchema = {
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
};

function sanitizePrompt(input) {
  const trimmed = (input ?? '').toString().trim();
  if (!trimmed) {
    return 'Suggest 5-6 modern, harmonious hex colors suitable for a stylish folder icon.';
  }

  const withoutLow = validator.stripLow(trimmed, true);
  return validator.escape(withoutLow).substring(0, 2000);
}

async function extractStructuredJson(response) {
  if (!response) return null;

  const attemptParse = (value) => {
    if (!value) return null;
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return null;
      }
    }
    if (typeof value === 'object') {
      return value;
    }
    return null;
  };

  if (typeof response.text === 'string') {
    const parsed = attemptParse(response.text);
    if (parsed) return parsed;
  } else if (typeof response.text === 'function') {
    try {
      const textValue = await response.text();
      const parsed = attemptParse(textValue);
      if (parsed) return parsed;
    } catch (err) {
      console.warn('Gemini response text() failed', err);
    }
  }

  const candidateSources = [];
  if (Array.isArray(response.candidates)) {
    candidateSources.push(...response.candidates);
  }
  if (Array.isArray(response.response?.candidates)) {
    candidateSources.push(...response.response.candidates);
  }

  for (const candidate of candidateSources) {
    const parts = candidate?.content?.parts ?? [];
    for (const part of parts) {
      const partValue =
        part?.functionCall?.args ?? part?.json ?? (typeof part?.text === 'string' ? part.text : null);
      const parsed = attemptParse(partValue);
      if (parsed) return parsed;
    }
  }

  if (response.response && response.response !== response) {
    const nested = await extractStructuredJson(response.response);
    if (nested) return nested;
  }

  return null;
}

function extractHexColorsFromTexts(texts = []) {
  const hexRegex = /#[0-9a-fA-F]{6}\b/g;
  const found = new Set();
  for (const t of texts) {
    if (typeof t !== 'string') continue;
    const matches = t.match(hexRegex) || [];
    for (const m of matches) {
      if (found.size < 8) found.add(m);
    }
  }
  return Array.from(found);
}

async function extractAllTexts(response) {
  const texts = [];
  try {
    if (typeof response?.text === 'function') {
      const t = await response.text();
      if (t) texts.push(t);
    } else if (typeof response?.text === 'string') {
      texts.push(response.text);
    }
  } catch {}

  const candidates = [];
  if (Array.isArray(response?.candidates)) candidates.push(...response.candidates);
  if (Array.isArray(response?.response?.candidates)) candidates.push(...response.response.candidates);
  for (const c of candidates) {
    for (const part of c?.content?.parts ?? []) {
      if (typeof part?.text === 'string') texts.push(part.text);
      else if (part?.functionCall?.args) {
        try { texts.push(JSON.stringify(part.functionCall.args)); } catch {}
      }
    }
  }
  return texts;
}

async function requestColorPalette({ prompt, imageBase64 }) {
  const contents = [];

  if (imageBase64) {
    const match = /^data:(.+);base64,(.+)$/.exec(imageBase64);
    const mimeType = match ? match[1] : 'image/jpeg';
    const data = match ? match[2] : imageBase64;
    contents.push({
      inlineData: {
        data,
        mimeType,
      },
    });
  }

  const sanitizedPrompt = sanitizePrompt(prompt);
  contents.push({ text: sanitizedPrompt });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents,
    config: {
      responseMimeType: 'application/json',
      responseJsonSchema: colorPaletteJsonSchema,
      maxOutputTokens: 200,
      temperature: 0.4,
    },
  });

  const parsed = await extractStructuredJson(response);
  if (parsed && Array.isArray(parsed.colors)) {
    const colors = parsed.colors.filter((color) => /^#[0-9A-Fa-f]{6}$/.test(color));
    if (colors.length) {
      return { colors, reasoning: parsed.reasoning || '' };
    }
  }

  // Fallback: attempt to extract hex codes from any textual output
  const texts = await extractAllTexts(response);
  const fallbackColors = extractHexColorsFromTexts(texts).slice(0, 6);
  if (fallbackColors.length) {
    return { colors: fallbackColors, reasoning: 'Extracted from textual output (fallback).' };
  }

  throw new Error('Gemini response missing colors array');
}

app.get('/api/gemini/config', (_req, res) => {
  res.json({ hasApiKey: Boolean(API_KEY) });
});

// POST /api/gemini/generate
// body: { prompt: string | Array, mode?: 'generate'|'edit', images?: [base64 strings], opts?: {} }
app.post('/api/gemini/generate', async (req, res) => {
  try {
    const { prompt, mode = 'generate', images = [], opts = {} } = req.body || {};

    // Validate inputs
    if (!prompt || (typeof prompt !== 'string' && !Array.isArray(prompt))) {
      return res.status(400).json({ error: 'Invalid prompt format' });
    }

    // Sanitize string prompts
    const sanitizedPrompt =
      typeof prompt === 'string'
        ? validator.escape(prompt).substring(0, 2000)
        : prompt.map((p) => validator.escape(String(p)).substring(0, 500));

    // Validate mode
    const allowedModes = ['generate', 'edit'];
    if (!allowedModes.includes(mode)) {
      return res.status(400).json({ error: 'Invalid mode' });
    }

    // Validate images array
    if (!Array.isArray(images) || images.length > 5) {
      return res.status(400).json({ error: 'Invalid images format or too many images' });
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
    if (typeof sanitizedPrompt === 'string') {
      contents.push({ text: sanitizedPrompt });
    } else if (Array.isArray(sanitizedPrompt)) {
      for (const p of sanitizedPrompt) contents.push({ text: p });
    }

    // Call Gemini
    const config = { ...(opts.config || {}) };
    if (opts.aspectRatio) {
      const imageGeneration = { ...(config.imageGeneration || {}) };
      imageGeneration.aspectRatio = opts.aspectRatio;
      config.imageGeneration = imageGeneration;
    }

    const response = await ai.models.generateContent({
      model: opts.model || 'gemini-2.5-flash-image-preview',
      contents,
      ...(Object.keys(config).length ? { config } : {}),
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

app.post('/api/gemini/colors/from-image', async (req, res) => {
  if (!API_KEY) {
    return res.status(503).json({ error: 'Gemini API key not configured on server' });
  }

  const { imageBase64 } = req.body || {};
  if (!imageBase64 || typeof imageBase64 !== 'string') {
    return res.status(400).json({ error: 'imageBase64 must be a base64 encoded string' });
  }

  try {
    const result = await requestColorPalette({ imageBase64 });
    return res.json(result);
  } catch (err) {
    console.error('Gemini color image error', err?.message || err);
    return res.status(500).json({ error: String(err?.message || err) });
  }
});

app.post('/api/gemini/colors/from-prompt', async (req, res) => {
  if (!API_KEY) {
    return res.status(503).json({ error: 'Gemini API key not configured on server' });
  }

  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'prompt must be a non-empty string' });
  }

  try {
    const result = await requestColorPalette({ prompt });
    return res.json(result);
  } catch (err) {
    console.error('Gemini color prompt error', err?.message || err);
    return res.status(500).json({ error: String(err?.message || err) });
  }
});

// simple static route for health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Gemini proxy listening on http://localhost:${PORT}`);
});
