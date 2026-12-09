export const topics = ["Технологии", "Наука", "Культура", "Спорт", "Экономика"] as const;
export type Topic = typeof topics[number];
export type Article = { title: string; url: string; source: string; topic: Topic; date: string };
export type News = { articles: Article[]; unavailable: string[] };

export type VoteValue = 1 | -1;
export type Votes = Partial<Record<string, { topic: Topic; value: VoteValue }>>;

export function isTopic(value: unknown): value is Topic {
  return topics.some(topic => topic === value);
}
