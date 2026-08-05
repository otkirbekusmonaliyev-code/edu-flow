// edu-flow-web/lib/api.ts
'use client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem('accessToken');
  } catch (error) {
    console.error('❌ Error getting token:', error);
    return null;
  }
}

function getHeaders(includeAuth: boolean = true): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
  if (includeAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
}

async function handleResponse<T>(response: Response): Promise<T> {
  // 401 - Unauthorized
  if (response.status === 401) {
    console.log('🔒 401 Unauthorized - clearing token');
    try {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('auth-storage');
    } catch (e) {}
    // ⚠️ REDIRECT QILINMAYDI - faqat xatolik tashlanadi
    throw new Error('Session expired. Please login again.');
  }
  
  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData?.message || errorData?.error || errorMessage;
    } catch (e) {}
    throw new Error(errorMessage);
  }
  
  try {
    const json = await response.json();
    return json?.data !== undefined ? json.data : json;
  } catch (error) {
    console.error('❌ Error parsing JSON:', error);
    throw new Error('Invalid response format');
  }
}

export async function apiGet<T>(path: string, params?: Record<string, any>): Promise<T> {
  const query = params && Object.keys(params).length > 0 ? '?' + new URLSearchParams(params).toString() : '';
  const url = `${API_URL}${path}${query}`;
  
  console.log('📡 GET:', url);
  console.log('🔑 Token:', getToken() ? '✅ Bor' : '❌ Yo\'q');
  
  const response = await fetch(url, {
    method: 'GET',
    headers: getHeaders(true),
  });
  return await handleResponse<T>(response);
}

export async function apiPost<T>(path: string, body?: any): Promise<T> {
  const url = `${API_URL}${path}`;
  
  console.log('📡 POST:', url);
  console.log('🔑 Token:', getToken() ? '✅ Bor' : '❌ Yo\'q');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: getHeaders(true),
    body: body ? JSON.stringify(body) : undefined,
  });
  return await handleResponse<T>(response);
}

export async function apiPut<T>(path: string, body?: any): Promise<T> {
  const url = `${API_URL}${path}`;
  
  console.log('📡 PUT:', url);
  console.log('🔑 Token:', getToken() ? '✅ Bor' : '❌ Yo\'q');
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: getHeaders(true),
    body: body ? JSON.stringify(body) : undefined,
  });
  return await handleResponse<T>(response);
}

export async function apiPatch<T>(path: string, body?: any): Promise<T> {
  const url = `${API_URL}${path}`;
  
  console.log('📡 PATCH:', url);
  console.log('🔑 Token:', getToken() ? '✅ Bor' : '❌ Yo\'q');
  
  const response = await fetch(url, {
    method: 'PATCH',
    headers: getHeaders(true),
    body: body ? JSON.stringify(body) : undefined,
  });
  return await handleResponse<T>(response);
}

export async function apiDelete<T>(path: string): Promise<T> {
  const url = `${API_URL}${path}`;
  
  console.log('📡 DELETE:', url);
  console.log('🔑 Token:', getToken() ? '✅ Bor' : '❌ Yo\'q');
  
  const response = await fetch(url, {
    method: 'DELETE',
    headers: getHeaders(true),
  });
  return await handleResponse<T>(response);
}

export const api = {
  get: apiGet,
  post: apiPost,
  put: apiPut,
  patch: apiPatch,
  delete: apiDelete,
};

export default api;