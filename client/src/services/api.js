const API_BASE = '/api';

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const headers = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers || {}),
  };

  let body = options.body;
  if (body && !(body instanceof FormData) && typeof body === 'object') {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const response = await fetch(url, {
    ...options,
    headers,
    body,
    credentials: 'include',
  });

  if (options.responseType === 'blob') {
    if (!response.ok) {
      let msg = 'Request failed';
      try {
        const errJson = await response.json();
        msg = errJson.message || msg;
      } catch {
        // ignore
      }
      throw new ApiError(msg, response.status);
    }
    return response.blob();
  }

  if (options.responseType === 'arrayBuffer') {
    if (!response.ok) {
      let msg = 'Failed to load PDF';
      try {
        const errJson = await response.json();
        msg = errJson.message || msg;
      } catch {
        // ignore
      }
      throw new ApiError(msg, response.status);
    }
    return response.arrayBuffer();
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = (data && data.message) || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const api = {
  get: (endpoint, options) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options) => request(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options) => request(endpoint, { ...options, method: 'PUT', body }),
  patch: (endpoint, body, options) => request(endpoint, { ...options, method: 'PATCH', body }),
  delete: (endpoint, options) => request(endpoint, { ...options, method: 'DELETE' }),
  upload: async (endpoint, formData, method = 'POST') => {
    const directBase = (import.meta.env.VITE_UPLOAD_BASE_URL || '').replace(/\/$/, '');
    if (directBase) {
      const tokenRes = await request('/admin/upload-token', { method: 'POST', body: {} });
      return request(`${directBase}/api${endpoint}`, {
        method,
        body: formData,
        headers: {
          Authorization: `Bearer ${tokenRes.uploadToken}`,
        },
      });
    }
    return request(endpoint, { method, body: formData });
  },
};
