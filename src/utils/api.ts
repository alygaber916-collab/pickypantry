import { AuthUser, Recipe } from '../types/recipe';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Keep bearer token strictly in JS memory so it works reliably inside cross-site preview iframes
// without storing session tokens in localStorage or sessionStorage.
let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...((options.headers as Record<string, string> | undefined) || {}),
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(path, {
    credentials: 'same-origin',
    ...options,
    headers,
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    throw new ApiError('Server returned an unexpected response.', res.status);
  }

  if (!res.ok) {
    const msg =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : 'Request failed. Please try again.';
    throw new ApiError(msg, res.status);
  }

  return data as T;
}

export async function fetchMe(): Promise<AuthUser | null> {
  try {
    const data = await request<{ user: AuthUser | null }>('/api/auth/me', {
      method: 'GET',
    });
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const data = await request<{ user: AuthUser; token?: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data.token) setAuthToken(data.token);
  return data.user;
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<AuthUser> {
  const data = await request<{ user: AuthUser; token?: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  if (data.token) setAuthToken(data.token);
  return data.user;
}

export async function logout(): Promise<void> {
  try {
    await request<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  } finally {
    setAuthToken(null);
  }
}

export async function fetchRecipes(): Promise<Recipe[]> {
  return request<Recipe[]>('/api/recipes', { method: 'GET' });
}

export async function createRecipe(
  payload: Omit<Recipe, 'id' | 'rating' | 'isUserAdded' | 'user_id' | 'authorName'>
): Promise<Recipe> {
  const data = await request<{ ok: boolean; recipe: Recipe }>('/api/recipes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.recipe;
}

export async function deleteRecipe(id: number): Promise<void> {
  await request<{ ok: boolean }>(`/api/recipes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function submitContact(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  await request<{ ok: boolean }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function canDeleteRecipe(user: AuthUser | null, recipe: Recipe | null): boolean {
  if (!user || !recipe) return false;
  if (user.role === 'admin') return true;
  return (
    recipe.user_id !== null &&
    recipe.user_id !== undefined &&
    Number(recipe.user_id) === Number(user.id)
  );
}

export function sanitizeImageUrl(url: string | undefined, fallback: string): string {
  const clean = (url ?? '').trim();
  if (/^https?:\/\//i.test(clean)) return clean;
  return fallback;
}
