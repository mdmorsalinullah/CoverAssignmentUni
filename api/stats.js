// Visitor and download counter for Cover Assignment Uni.
// Stores only two numbers in a Redis database (Upstash). No personal data is saved.
//
// GET  /api/stats                      -> { visits, downloads }
// POST /api/stats  {"type":"visit"}    -> adds 1 to visits, returns both numbers
// POST /api/stats  {"type":"download"} -> adds 1 to downloads, returns both numbers

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

const KEY_VISITS = 'coverassignmentuni:visits';
const KEY_DOWNLOADS = 'coverassignmentuni:downloads';
const KEYS = { visit: KEY_VISITS, download: KEY_DOWNLOADS };

async function redis(commands) {
  const response = await fetch(REDIS_URL.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + REDIS_TOKEN,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(commands)
  });
  if (!response.ok) throw new Error('Redis request failed: ' + response.status);
  return response.json();
}

function toNumber(item) {
  const n = Number(item && item.result);
  return Number.isFinite(n) ? n : 0;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!REDIS_URL || !REDIS_TOKEN) {
    res.status(503).json({ error: 'Counter database is not connected.' });
    return;
  }

  try {
    let results;

    if (req.method === 'GET') {
      results = await redis([['GET', KEY_VISITS], ['GET', KEY_DOWNLOADS]]);
      res.status(200).json({ visits: toNumber(results[0]), downloads: toNumber(results[1]) });
      return;
    }

    if (req.method === 'POST') {
      let body = req.body || {};
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (e) { body = {}; }
      }
      const key = KEYS[body.type];
      if (!key) {
        res.status(400).json({ error: 'Unknown type.' });
        return;
      }
      results = await redis([['INCR', key], ['GET', KEY_VISITS], ['GET', KEY_DOWNLOADS]]);
      res.status(200).json({ visits: toNumber(results[1]), downloads: toNumber(results[2]) });
      return;
    }

    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ error: 'Method not allowed.' });
  } catch (error) {
    res.status(500).json({ error: 'Counter is unavailable right now.' });
  }
};
