import { useState, useRef, useCallback } from "react";
import { API_CONFIG, getHeaders } from "@/config/api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type UseOpenRouterReturn = {
  generate: (
    model: string,
    messages: ChatMessage[],
    options?: { maxTokens?: number; temperature?: number },
  ) => Promise<string>;
  isLoading: boolean;
  error: string | null;
  abort: () => void;
};

// ---------------------------------------------------------------------------
// Rate-limiter (pure, exported for testing)
// ---------------------------------------------------------------------------

/**
 * Returns `true` when the request is allowed, `false` when rate-limited.
 * Mutates `timestamps` in place by pushing the current time and pruning old entries.
 */
export function checkRateLimit(
  timestamps: number[],
  limitPerMinute: number,
  now: number = Date.now(),
): boolean {
  // Remove entries older than 60 s
  const windowStart = now - 60_000;
  while (timestamps.length > 0 && timestamps[0] <= windowStart) {
    timestamps.shift();
  }

  if (timestamps.length >= limitPerMinute) {
    return false;
  }

  timestamps.push(now);
  return true;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useOpenRouter(): UseOpenRouterReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const timestampsRef = useRef<number[]>([]);

  const abort = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsLoading(false);
  }, []);

  const generate = useCallback(
    async (
      model: string,
      messages: ChatMessage[],
      options?: { maxTokens?: number; temperature?: number },
    ): Promise<string> => {
      // Rate-limit check
      if (
        !checkRateLimit(
          timestampsRef.current,
          API_CONFIG.rateLimitPerMinute,
        )
      ) {
        const msg =
          "You're sending requests too quickly. Wait a moment and try again.";
        setError(msg);
        throw new Error(msg);
      }

      setIsLoading(true);
      setError(null);

      const maxTokens = options?.maxTokens ?? API_CONFIG.maxTokens;
      const temperature = options?.temperature ?? 0.7;

      let lastError: unknown;

      for (let attempt = 0; attempt <= API_CONFIG.maxRetries; attempt++) {
        // Exponential back-off on retries
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, 1000 * attempt));
        }

        const controller = new AbortController();
        abortRef.current = controller;

        const timeout = setTimeout(
          () => controller.abort(),
          API_CONFIG.requestTimeoutMs,
        );

        try {
          const url = import.meta.env.DEV
            ? `${API_CONFIG.baseUrl}/chat/completions`
            : `${API_CONFIG.baseUrl}/chat`;

          const res = await fetch(url, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({
              model,
              messages,
              max_tokens: maxTokens,
              temperature,
            }),
            signal: controller.signal,
          });

          clearTimeout(timeout);

          // 4xx — don't retry
          if (res.status >= 400 && res.status < 500) {
            const msg =
              "Something went wrong with that request. The model might not be available.";
            setError(msg);
            setIsLoading(false);
            throw new Error(msg);
          }

          // 5xx — retry if attempts remain
          if (res.status >= 500) {
            lastError = new Error(`Server responded with ${res.status}`);
            if (attempt < API_CONFIG.maxRetries) continue;
            const msg =
              "The model service is having issues right now. Try again in a moment.";
            setError(msg);
            setIsLoading(false);
            throw new Error(msg);
          }

          const data = await res.json();
          const content: string =
            data?.choices?.[0]?.message?.content ?? "";

          setIsLoading(false);
          return content;
        } catch (err: unknown) {
          clearTimeout(timeout);
          lastError = err;

          // Already handled user-facing errors above — rethrow them.
          if (err instanceof Error && error !== null) {
            // Error state was already set inside the try block.
            if (
              err.message.startsWith("Something went wrong") ||
              err.message.startsWith("The model service")
            ) {
              throw err;
            }
          }

          // Abort / timeout
          if (
            err instanceof DOMException &&
            err.name === "AbortError"
          ) {
            if (attempt < API_CONFIG.maxRetries) continue;
            const msg =
              "That model is taking too long to respond. Try again or pick a different model.";
            setError(msg);
            setIsLoading(false);
            throw new Error(msg);
          }

          // Network error — retry if attempts remain
          if (attempt < API_CONFIG.maxRetries) continue;
        }
      }

      // Exhausted retries on network errors
      const msg =
        "The model service is having issues right now. Try again in a moment.";
      setError(msg);
      setIsLoading(false);
      throw (lastError instanceof Error ? lastError : new Error(msg));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return { generate, isLoading, error, abort };
}
