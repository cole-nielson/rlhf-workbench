export const API_CONFIG = {
  baseUrl: import.meta.env.DEV
    ? "https://openrouter.ai/api/v1"
    : "/api",
  maxTokens: 2048,
  requestTimeoutMs: 30_000,
  maxRetries: 1,
  rateLimitPerMinute: 20,
} as const;

export function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "HTTP-Referer": "https://rlhf-workbench.vercel.app",
    "X-Title": "RLHF Workbench",
  };

  // In dev, include the key directly. In prod, the edge proxy adds it.
  if (import.meta.env.DEV) {
    const key = import.meta.env.VITE_OPENROUTER_API_KEY;
    if (key) headers["Authorization"] = `Bearer ${key}`;
  }

  return headers;
}
