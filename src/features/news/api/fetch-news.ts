import { parseNews } from "./parse-news";

export async function fetchNews(url: string) {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`News request failed (${response.status})`);
  const body: unknown = await response.json();
  return parseNews(body);
}
