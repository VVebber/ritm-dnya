import { Dashboard } from "./Dashboard";
import { getInitialNews } from "../features/news/server";

export default function HomePage() {
  return <Dashboard initialNews={getInitialNews()} />;
}
