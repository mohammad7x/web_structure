const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type FetchOptions = RequestInit & {
  withCredentials?: boolean;
};

function getCookie(name: string) {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
}

/**
 * Core API client utility.
 * Automatically attaches the CSRF/Session cookie credentials
 * required by Django's session-based authentication.
 */
async function apiClient<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { withCredentials = true, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string> || {}),
  };

  const csrfToken = getCookie('csrftoken');
  if (csrfToken) {
    headers['X-CSRFToken'] = csrfToken;
  }

  const config: RequestInit = {
    ...fetchOptions,
    headers,
    // 'include' sends cookies with cross-origin requests,
    // which is required for Django session auth to function.
    credentials: withCredentials ? 'include' : 'omit',
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    // Parse the standardized error from our MessageSchema or Ninja's detail key
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData?.detail || errorData?.message || `API Error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// Convenience wrappers for clean call-sites
export const api = {
  get: <T>(endpoint: string, options?: FetchOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body: unknown, options?: FetchOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    }),

  patch: <T>(endpoint: string, body: unknown, options?: FetchOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
};
