import assert from "node:assert/strict";
import { test } from "node:test";
import { parseNews } from "./parse-news";

const article = {
  title: "Заголовок",
  source: "Источник",
  topic: "Наука",
  date: "2026-12-07T10:00:00Z",
  url: "https://example.com/news",
};

test("accepts a valid news response and reports unavailable topics", () => {
  const response = { articles: [article], unavailable: ["Культура"] };
  assert.deepEqual(parseNews(response), response);
});

test("rejects malformed entries and unsafe links", () => {
  for (const invalid of [{ ...article, date: "oops" }, { ...article, url: "javascript:alert(1)" }]) {
    assert.throws(() => parseNews({ articles: [invalid], unavailable: [] }), /Invalid news response/);
  }
  assert.throws(() => parseNews({ articles: [], unavailable: [12] }), /Invalid news response/);
});
