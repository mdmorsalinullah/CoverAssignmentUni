// Star rating for Cover Assignment Uni. Stores only two numbers: how many ratings, and their total.
// GET  /api/rating               -> { count, average }
// POST /api/rating  {"stars":5}  -> adds one rating, returns { count, average }
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const KEY_COUNT = 'coverassignmentuni:rating:count';
const KEY_SUM = 'coverassignmentuni:rating:sum';

async function redis(commands) {
  const response = await fetch(REDIS_URL.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands)
  });
  if (!response.ok) throw new Error('Redis request failed: ' + response.status);
  return response.json();
}

function result(count, sum) {
  const c = Number(count && count.result) || 0;
  const s = Number(sum && sum.result) || 0;
  return { count: c, average: c ? Math.round((s / c) * 10) / 10 : 0 };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!REDIS_URL || !REDIS_TOKEN) {
    res.status(503).json({ error: 'Rating database is not connected.' });
    return;
  }
  try {
    if (req.method === 'GET') {
      const r = await redis([['GET', KEY_COUNT], ['GET', KEY_SUM]]);
      res.status(200).json(result(r[0], r[1]));
      return;
    }
    if (req.method === 'POST') {
      let body = req.body || {};
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (e) { body = {}; }
      }
      const stars = body.stars;
      if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
        res.status(400).json({ error: 'Stars must be a whole number from 1 to 5.' });
        return;
      }
      const r = await redis([['INCR', KEY_COUNT], ['INCRBY', KEY_SUM, stars]]);
      res.status(200).json(result(r[0], r[1]));
      return;
    }
    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ error: 'Method not allowed.' });
  } catch (error) {
    res.status(500).json({ error: 'Rating is unavailable right now.' });
  }
};
