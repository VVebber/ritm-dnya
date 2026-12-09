import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { newsPort } from "../shared/config/news-server";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  await app.listen(newsPort, "127.0.0.1");
}

void bootstrap().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
