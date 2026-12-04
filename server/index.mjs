import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { loadEnvFile } from './env.mjs';
import {
  DEFAULT_TELEGRAM_CHANNEL_ID,
  sendTelegramOrderNotification,
  validateOrderPayload,
} from './telegram.mjs';

loadEnvFile();

const MAX_BODY_BYTES = 64 * 1024;
const PLACEHOLDER_TOKENS = new Set(['', 'your_telegram_bot_token_here', 'CHANGE_ME']);

function getAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function setCorsHeaders(req, res) {
  const allowedOrigins = getAllowedOrigins();
  const origin = req.headers.origin;

  if (origin && (allowedOrigins.includes('*') || allowedOrigins.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else if (allowedOrigins.length > 0 && !origin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigins[0]);
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        const err = new Error('Request payload too large.');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        const err = new Error('Request body is empty.');
        err.statusCode = 400;
        reject(err);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error('Invalid JSON payload.');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

export function createApiServer(options = {}) {
  const notifyFn = options.notifyFn ?? sendTelegramOrderNotification;

  return http.createServer(async (req, res) => {
    setCorsHeaders(req, res);

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    const urlPath = (req.url || '/').split('?')[0];

    if (req.method === 'GET' && urlPath === '/api/health') {
      const token = String(process.env.TELEGRAM_BOT_TOKEN ?? '').trim();
      const channelId = String(
        process.env.TELEGRAM_CHANNEL_ID ?? DEFAULT_TELEGRAM_CHANNEL_ID
      ).trim();

      sendJson(res, 200, {
        ok: true,
        telegramConfigured: !PLACEHOLDER_TOKENS.has(token),
        channelId,
      });
      return;
    }

    if (req.method === 'POST' && urlPath === '/api/orders/notify') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        sendJson(res, err.statusCode || 400, {
          ok: false,
          error: err.message || 'Invalid request body.',
        });
        return;
      }

      const validation = validateOrderPayload(body);
      if (!validation.valid) {
        sendJson(res, 400, { ok: false, error: validation.error });
        return;
      }

      try {
        const result = await notifyFn(validation.data);
        sendJson(res, 200, result);
      } catch (err) {
        const statusCode = err.statusCode || 500;
        console.error(`[telegram-notify] Failed for order ${validation.data.orderId}:`, err.message);
        sendJson(res, statusCode, {
          ok: false,
          error: err.message || 'Failed to send Telegram notification.',
        });
      }
      return;
    }

    sendJson(res, 404, { ok: false, error: 'Not found' });
  });
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const port = Number(process.env.API_PORT || 3001);
  const server = createApiServer();
  server.listen(port, () => {
    const token = String(process.env.TELEGRAM_BOT_TOKEN ?? '').trim();
    const configured = !PLACEHOLDER_TOKENS.has(token);
    console.log(
      `[api] Order notification server listening on http://localhost:${port} (Telegram configured: ${configured})`
    );
  });
}
