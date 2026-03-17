const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export function getApiBase() {
  return API_BASE.replace(/\/+$/, '');
}

async function readJson(res) {
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const baseMessage = data?.error || `Request failed (${res.status})`;
    const details = Array.isArray(data?.details) ? data.details : null;
    const detailMessage =
      details && details.length
        ? details
            .map((d) => {
              const p = d?.path ? String(d.path) : '';
              const m = d?.message ? String(d.message) : '';
              return p && m ? `${p}: ${m}` : m || p;
            })
            .filter(Boolean)
            .join('\n')
        : '';

    const err = new Error(detailMessage ? `${baseMessage}\n${detailMessage}` : baseMessage);
    err.status = res.status;
    err.details = details;
    throw err;
  }
  return data;
}

export async function apiRequest(path, { method = 'GET', token, body } = {}) {
  const url = `${getApiBase()}${path.startsWith('/') ? path : `/${path}`}`;
  const res = await fetch(url, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : null),
      ...(token ? { Authorization: `Bearer ${token}` } : null),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return readJson(res);
}

