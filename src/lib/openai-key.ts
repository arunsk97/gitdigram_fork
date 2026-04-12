const API_KEY_STORAGE_KEY = "gitdiagram_api_key";

export function getStoredApiKey(): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  const key = localStorage.getItem(API_KEY_STORAGE_KEY) || localStorage.getItem("openai_api_key");
  return key?.trim() || undefined;
}

export function storeApiKey(apiKey: string): void {
  localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
}

export function clearStoredApiKey(): void {
  localStorage.removeItem(API_KEY_STORAGE_KEY);
  localStorage.removeItem("openai_api_key");
}
