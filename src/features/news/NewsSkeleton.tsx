import { SkeletonTiles } from "../../shared/components/ui/SkeletonTiles";

export function NewsSkeleton() {
  return <div aria-busy="true">
    <span className="visually-hidden" role="status">Загружаем новости…</span>
    <div className="news-grid" aria-hidden="true"><SkeletonTiles count={3} /></div>
  </div>;
}
