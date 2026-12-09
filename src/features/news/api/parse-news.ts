import { isTopic, type Article, type News } from "../../../shared/types/news";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isArticle(value: unknown): value is Article {
  return isObject(value) &&
    typeof value.title === "string" && value.title.trim().length > 0 &&
    typeof value.source === "string" && value.source.trim().length > 0 &&
    isTopic(value.topic) &&
    typeof value.date === "string" && Number.isFinite(Date.parse(value.date)) &&
    typeof value.url === "string" && URL.canParse(value.url) && new URL(value.url).protocol === "https:";
}

export function parseNews(value: unknown): News {
  if (!isObject(value) ||
      !Array.isArray(value.articles) || !value.articles.every(isArticle) ||
      !Array.isArray(value.unavailable) || !value.unavailable.every(isTopic)) {
    throw new Error("Invalid news response");
  }
  return { articles: value.articles, unavailable: value.unavailable };
}
