import "server-only";
import { connection } from "next/server";
import { newsApiUrl } from "../../shared/config/news-server";
import { fetchNews } from "./api/fetch-news";

export async function getInitialNews() {
  await connection();
  try {
    return await fetchNews(newsApiUrl);
  } catch {
    return null;
  }
}
