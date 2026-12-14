const resolveApiBaseUrl = (): string => {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (typeof window !== 'undefined') {
    const isLocalHost =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    // In remote/preview environments (e.g. *.run.app), use Next.js same-origin rewrite proxy
    // so HTTP-only cookies and API requests route cleanly to the backend.
    if (!isLocalHost) {
      return '/api/v1';
    }
  }
  return configured || '/api/v1';
};

export class ApiClientError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  code?: string;
  details?: unknown;
}

let refreshPromise: Promise<boolean> | null = null;

async function attemptSessionRefresh(baseUrl: string): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'ClearLedger',
      },
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {}
): Promise<T> {
  const baseUrl = resolveApiBaseUrl();
  const { skipAuthRefresh, headers, ...rest } = options;

  const makeCall = () =>
    fetch(`${baseUrl}${path}`, {
      credentials: 'include',
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'ClearLedger',
        ...(headers || {}),
      },
    });

  let response = await makeCall();

  if (
    response.status === 401 &&
    !skipAuthRefresh &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh')
  ) {
    const refreshed = await attemptSessionRefresh(baseUrl);
    if (refreshed) {
      response = await makeCall();
    }
  }

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    throw new ApiClientError(
      response.status,
      payload?.message || `Request failed (${response.status})`,
      payload?.code,
      payload?.details
    );
  }

  return payload.data;
}
