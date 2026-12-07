import { XMLParser } from "fast-xml-parser";
import type { Article, Topic } from "../../model";

const feeds: { topic: Topic; url: string }[] = [
  { topic: "Технологии", url: "https://lenta.ru/rss/news/media/" },
  { topic: "Наука", url: "https://lenta.ru/rss/news/science/" },
  { topic: "Культура", url: "https://lenta.ru/rss/news/culture/" },
  { topic: "Спорт", url: "https://lenta.ru/rss/news/sport/" },
  { topic: "Экономика", url: "https://lenta.ru/rss/news/economics/" },
];
const parser = new XMLParser({ parseTagValue: false, maxNestedTags: 32 });

async function read(feed: typeof feeds[number]): Promise<Article[]> {
  const response = await fetch(feed.url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(6500) });
  if (!response.ok) throw new Error("RSS unavailable");
  type Entry = { title?: string; link?: string; pubDate?: string };
  const parsed = parser.parse(await response.text()) as { rss?: { channel?: { item?: Entry | Entry[] } } };
  const channel = parsed.rss?.channel;
  if (!channel || typeof channel !== "object") throw new Error("Invalid RSS");
  const entries = Array.isArray(channel.item) ? channel.item : [channel.item];
  return entries.flatMap(item => {
    const title = item?.title;
    const url = item?.link;
    const date = new Date(item?.pubDate ?? "");
    if (typeof title !== "string" || typeof url !== "string" ||
        !url.startsWith("https://lenta.ru/") || !Number.isFinite(date.getTime())) return [];
    return [{ title, url, date: date.toISOString(), source: "Лента.ру", topic: feed.topic }];
  }).slice(0, 8);
}

export async function GET() {
  const results = await Promise.allSettled(feeds.map(read));
  const articles = results.flatMap(result => result.status === "fulfilled" ? result.value : []);
  const unavailable = feeds.filter((_, index) => results[index].status === "rejected").map(feed => feed.topic);
  return Response.json({ articles: [...new Map(articles.map(item => [item.url, item])).values()], unavailable });
}
