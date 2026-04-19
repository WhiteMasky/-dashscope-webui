// DashScope API service layer
// Handles building requests, submitting tasks, and polling for results
// Uses a serverless proxy (/api/proxy) when deployed to avoid CORS issues

import { REGIONS } from './models';

function getBaseUrl(region) {
  return REGIONS[region]?.base || REGIONS.singapore.base;
}

// Wrap URL through the proxy endpoint to avoid CORS
function proxyUrl(url) {
  // In dev mode or if proxy is not available, try direct
  // In production (Vercel), use the /api/proxy serverless function
  return `/api/proxy?target=${encodeURIComponent(url)}`;
}

// Convert a File to base64 data URI
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Build request body based on model config ────────────────────
async function buildRequestBody(model, inputs, params, mediaFiles) {
  const body = { model: model.id };

  if (model.requestFormat === 'messages') {
    const content = [];
    if (mediaFiles.images && mediaFiles.images.length > 0) {
      for (const file of mediaFiles.images) {
        const b64 = await fileToBase64(file);
        content.push({ image: b64 });
      }
    }
    if (inputs.prompt) {
      content.push({ text: inputs.prompt });
    }
    body.input = { messages: [{ role: 'user', content }] };
    const parameters = {};
    for (const p of model.parameters) {
      const val = params[p.key];
      if (val !== undefined && val !== '' && val !== null) {
        if (p.type === 'number') parameters[p.key] = Number(val);
        else if (p.type === 'boolean') parameters[p.key] = val === true || val === 'true';
        else parameters[p.key] = val;
      }
    }
    if (Object.keys(parameters).length > 0) body.parameters = parameters;

  } else if (model.requestFormat === 'prompt') {
    body.input = { prompt: inputs.prompt || '' };
    if (params.negative_prompt) body.input.negative_prompt = params.negative_prompt;
    const parameters = {};
    for (const p of model.parameters) {
      if (p.key === 'negative_prompt') continue;
      const val = params[p.key];
      if (val !== undefined && val !== '' && val !== null) {
        if (p.type === 'number') parameters[p.key] = Number(val);
        else if (p.type === 'boolean') parameters[p.key] = val === true || val === 'true';
        else parameters[p.key] = val;
      }
    }
    if (Object.keys(parameters).length > 0) body.parameters = parameters;

  } else if (model.requestFormat === 'new') {
    body.input = {};
    if (inputs.prompt) body.input.prompt = inputs.prompt;
    if (params.negative_prompt) body.input.negative_prompt = params.negative_prompt;
    const media = [];
    if (model.mediaInputs) {
      for (const mi of model.mediaInputs) {
        const files = mediaFiles[mi.key];
        if (!files || files.length === 0) continue;
        const mType = mi.mediaType || mi.key;
        for (const file of (Array.isArray(files) ? files : [files])) {
          const b64 = await fileToBase64(file);
          media.push({ type: mType, url: b64 });
        }
      }
    }
    if (media.length > 0) body.input.media = media;
    const parameters = {};
    for (const p of model.parameters) {
      if (p.key === 'negative_prompt') continue;
      const val = params[p.key];
      if (val !== undefined && val !== '' && val !== null) {
        if (p.type === 'number') parameters[p.key] = Number(val);
        else if (p.type === 'boolean') parameters[p.key] = val === true || val === 'true';
        else parameters[p.key] = val;
      }
    }
    if (model.fixedParams) Object.assign(parameters, model.fixedParams);
    if (Object.keys(parameters).length > 0) body.parameters = parameters;

  } else if (model.requestFormat === 'old') {
    body.input = {};
    if (inputs.prompt) body.input.prompt = inputs.prompt;
    if (params.negative_prompt) body.input.negative_prompt = params.negative_prompt;
    if (model.mediaInputs) {
      for (const mi of model.mediaInputs) {
        const files = mediaFiles[mi.key];
        if (!files || files.length === 0) continue;
        if (mi.key === 'reference_urls') {
          const urls = [];
          for (const file of (Array.isArray(files) ? files : [files])) {
            urls.push(await fileToBase64(file));
          }
          body.input.reference_urls = urls;
        } else {
          const file = Array.isArray(files) ? files[0] : files;
          body.input[mi.key] = await fileToBase64(file);
        }
      }
    }
    const parameters = {};
    for (const p of model.parameters) {
      if (p.key === 'negative_prompt') continue;
      const val = params[p.key];
      if (val !== undefined && val !== '' && val !== null) {
        if (p.type === 'number') parameters[p.key] = Number(val);
        else if (p.type === 'boolean') parameters[p.key] = val === true || val === 'true';
        else parameters[p.key] = val;
      }
    }
    if (model.fixedParams) Object.assign(parameters, model.fixedParams);
    if (Object.keys(parameters).length > 0) body.parameters = parameters;

  } else if (model.requestFormat === 'old-kf') {
    body.input = {};
    if (inputs.prompt) body.input.prompt = inputs.prompt;
    if (params.negative_prompt) body.input.negative_prompt = params.negative_prompt;
    if (model.mediaInputs) {
      for (const mi of model.mediaInputs) {
        const files = mediaFiles[mi.key];
        if (!files || files.length === 0) continue;
        const file = Array.isArray(files) ? files[0] : files;
        body.input[mi.key] = await fileToBase64(file);
      }
    }
    const parameters = {};
    for (const p of model.parameters) {
      if (p.key === 'negative_prompt') continue;
      const val = params[p.key];
      if (val !== undefined && val !== '' && val !== null) {
        if (p.type === 'number') parameters[p.key] = Number(val);
        else if (p.type === 'boolean') parameters[p.key] = val === true || val === 'true';
        else parameters[p.key] = val;
      }
    }
    if (model.fixedParams) Object.assign(parameters, model.fixedParams);
    if (Object.keys(parameters).length > 0) body.parameters = parameters;

  } else if (model.requestFormat === 'faceswap') {
    body.input = {};
    if (model.mediaInputs) {
      for (const mi of model.mediaInputs) {
        const files = mediaFiles[mi.key];
        if (!files || files.length === 0) continue;
        const file = Array.isArray(files) ? files[0] : files;
        body.input[mi.key] = await fileToBase64(file);
      }
    }
    if (params.watermark !== undefined) body.input.watermark = params.watermark === true || params.watermark === 'true';
    const parameters = {};
    for (const p of model.parameters) {
      if (p.inputLevel) continue;
      const val = params[p.key];
      if (val !== undefined && val !== '' && val !== null) {
        if (p.type === 'number') parameters[p.key] = Number(val);
        else if (p.type === 'boolean') parameters[p.key] = val === true || val === 'true';
        else parameters[p.key] = val;
      }
    }
    if (Object.keys(parameters).length > 0) body.parameters = parameters;
  }

  return body;
}

// ─── Make a fetch request, trying proxy first, then direct ───────
async function apiFetch(url, options) {
  // Always try proxy first (works on Vercel deployment)
  try {
    const proxyResp = await fetch(proxyUrl(url), options);
    if (proxyResp.ok || proxyResp.status < 500) {
      return proxyResp;
    }
  } catch (e) {
    // Proxy not available (local dev without Vercel), fall through to direct
    console.warn('Proxy not available, trying direct request:', e.message);
  }

  // Direct request (may fail due to CORS in browser)
  return fetch(url, options);
}

// ─── Submit a generation request ─────────────────────────────────
export async function submitTask(apiKey, region, model, inputs, params, mediaFiles, useAsync = true) {
  const base = getBaseUrl(region);
  const isAsync = useAsync && (model.apiMode === 'async' || model.apiMode === 'both');
  const endpoint = isAsync && model.asyncEndpoint ? model.asyncEndpoint : model.endpoint;
  const url = base + endpoint;

  let requestBody;
  if (isAsync && model.asyncRequestFormat === 'prompt') {
    requestBody = await buildRequestBody({ ...model, requestFormat: 'prompt' }, inputs, params, mediaFiles);
  } else {
    requestBody = await buildRequestBody(model, inputs, params, mediaFiles);
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`,
  };
  if (isAsync) {
    headers['X-DashScope-Async'] = 'enable';
  }

  const resp = await apiFetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody),
  });

  const data = await resp.json();

  if (!resp.ok || data.code) {
    throw new Error(data.message || `HTTP ${resp.status}: ${JSON.stringify(data)}`);
  }

  return { isAsync, data, requestBody };
}

// ─── Poll for async task result ──────────────────────────────────
export async function pollTask(apiKey, region, taskId) {
  const base = getBaseUrl(region);
  const url = `${base}/api/v1/tasks/${taskId}`;

  const resp = await apiFetch(url, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${apiKey}` },
  });

  const data = await resp.json();
  return data;
}

// ─── Extract results from response ───────────────────────────────
export function extractResults(data, modelType) {
  const output = data.output || {};

  // Async response with choices (wan2.7 image async)
  if (output.choices && output.task_status === 'SUCCEEDED') {
    const results = [];
    for (const choice of output.choices) {
      const msg = choice.message;
      if (msg && msg.content) {
        for (const item of msg.content) {
          if (item.image) results.push({ type: 'image', url: item.image });
        }
      }
    }
    if (results.length > 0) return results;
  }

  // Sync image response (messages format)
  if (output.choices) {
    const results = [];
    for (const choice of output.choices) {
      const msg = choice.message;
      if (msg && msg.content) {
        for (const item of msg.content) {
          if (item.image) results.push({ type: 'image', url: item.image });
        }
      }
    }
    return results;
  }

  // Async image response (old format)
  if (output.results && Array.isArray(output.results)) {
    return output.results.map(r => {
      if (r.url) return { type: 'image', url: r.url };
      if (r.video_url) return { type: 'video', url: r.video_url };
      return r;
    });
  }

  // Video response
  if (output.video_url) {
    return [{ type: 'video', url: output.video_url }];
  }

  return [];
}
