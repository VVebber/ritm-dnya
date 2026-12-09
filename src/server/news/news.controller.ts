import { Controller, Get, Inject } from "@nestjs/common";
import { NewsService } from "./news.service";

@Controller("api/news")
export class NewsController {
  constructor(@Inject(NewsService) private readonly news: NewsService) {}

  @Get()
  getNews() {
    return this.news.getNews();
  }
}
