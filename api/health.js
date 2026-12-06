// Uptime check: GET /api/health answers 200 while the site's server functions are running.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-CV-Api', 'v5');
  return res.status(200).json({ ok: true, time: new Date().toISOString() });
}
