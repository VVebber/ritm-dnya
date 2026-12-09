export const newsPort = Number(process.env.NEWS_PORT ?? 3011);
export const newsApiUrl = `http://127.0.0.1:${newsPort}/api/news`;
