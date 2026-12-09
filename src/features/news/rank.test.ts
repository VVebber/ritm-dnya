import assert from "node:assert/strict";
import { test } from "node:test";
import type { Article } from "../../shared/types/news";
import { rank, toggleVote } from "./rank";

test("interests and votes reorder articles, and repeating a vote removes it", () => {
  const science: Article = { title: "Наука", url: "https://example.com/science", source: "Источник", topic: "Наука", date: "2026-12-06" };
  const culture: Article = { ...science, title: "Культура", url: "https://example.com/culture", topic: "Культура", date: "2026-12-07" };
  const articles = [science, culture];
  assert.equal(rank(articles, [], {}).ranked[0].url, culture.url);
  assert.equal(rank(articles, ["Наука"], {}).ranked[0].url, science.url);
  const votes = toggleVote({}, science.url, science.topic, -1);
  assert.equal(rank(articles, ["Наука"], votes).ranked[0].url, culture.url);
  assert.deepEqual(toggleVote(votes, science.url, science.topic, -1), {});
});
