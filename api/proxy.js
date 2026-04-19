// Vercel Serverless proxy for DashScope API
// Handles CORS and forwards requests to DashScope

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-DashScope-Async');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { target } = req.query;
    if (!target) {
      return res.status(400).json({ error: 'Missing target URL parameter' });
    }

    const targetUrl = decodeURIComponent(target);

    // Validate target URL
    const allowed = ['dashscope-intl.aliyuncs.com', 'dashscope.aliyuncs.com', 'dashscope-us.aliyuncs.com'];
    const url = new URL(targetUrl);
    if (!allowed.includes(url.hostname)) {
      return res.status(403).json({ error: 'Target host not allowed' });
    }

    // Forward the request
    const headers = {
      'Content-Type': req.headers['content-type'] || 'application/json',
    };
    if (req.headers['authorization']) {
      headers['Authorization'] = req.headers['authorization'];
    }
    if (req.headers['x-dashscope-async']) {
      headers['X-DashScope-Async'] = req.headers['x-dashscope-async'];
    }

    const fetchOptions = {
      method: req.method,
      headers,
    };

    if (req.method === 'POST' && req.body) {
      fetchOptions.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, fetchOptions);
    const data = await response.json();

    res.status(response.status).json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: error.message });
  }
}
