import { topics, type Article, type Topic, type Votes } from "../../shared/types/news";

export function rank(articles: Article[], interests: Topic[], votes: Votes) {
  const weights = Object.fromEntries(topics.map(topic => [
    topic,
    Object.values(votes).filter(vote => vote?.topic === topic)
      .reduce((sum, vote) => sum + (vote?.value ?? 0), 0),
  ]));
  const ranked = articles.map(article => {
    const interest = interests.includes(article.topic);
    const weight = weights[article.topic];
    const vote = votes[article.url]?.value ?? 0;
    return { ...article, interest, weight, vote, score: Number(interest) * 3 + weight + vote * 2 };
  }).sort((a, b) => b.score - a.score || Date.parse(b.date) - Date.parse(a.date));
  return { weights, ranked };
}


export function toggleVote(votes: Votes, url: string, topic: Topic, value: 1 | -1): Votes {
  const next = { ...votes };
  if (next[url]?.value === value) delete next[url];
  else next[url] = { topic, value };
  return next;
}
