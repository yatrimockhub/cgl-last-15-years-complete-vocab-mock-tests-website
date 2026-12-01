const DATA = require('../data/cgl-vocab-15y.json');
const hits = new Map();
const WINDOW_MS = 60 * 1000, MAX_PER_WINDOW = 40;
function tooMany(ip){ const now=Date.now(); const rec=hits.get(ip); if(!rec || now-rec.start>WINDOW_MS){ hits.set(ip,{start:now,n:1}); if(hits.size>5000) hits.clear(); return false; } rec.n+=1; return rec.n>MAX_PER_WINDOW; }
module.exports = (req, res) => {
  res.setHeader('Cache-Control','no-store'); res.setHeader('X-Robots-Tag','noindex'); res.setHeader('X-Content-Type-Options','nosniff');
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });
  const site = req.headers['sec-fetch-site']; let ok = false;
  if (site) { ok = site === 'same-origin'; }
  else { const ref = req.headers['origin'] || req.headers['referer'] || ''; try { ok = !!ref && new URL(ref).host === req.headers['host']; } catch (e) { ok = false; } }
  if (!ok) return res.status(403).json({ error: 'forbidden' });
  const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
  if (tooMany(ip)) return res.status(429).json({ error: 'slow down' });
  const t = String((req.query && req.query.t) || '');
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(t) || !Object.prototype.hasOwnProperty.call(DATA, t)) return res.status(404).json({ error: 'not found' });
  return res.status(200).json(DATA[t]);
};
