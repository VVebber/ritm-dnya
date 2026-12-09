import type { NextConfig } from "next";
import { newsApiUrl } from "./src/shared/config/news-server";

const config: NextConfig = {
  async rewrites() {
    return [{
      source: "/api/news",
      destination: newsApiUrl,
    }];
  },
};

export default config;
