import Link from "next/link";
import type { Entry } from "@/lib/types";
import { ReviewBadge } from "./review-badge";

interface EntryCardProps {
  entry: Entry;
}

export function EntryCard({ entry }: EntryCardProps) {
  return (
    <article className="entry-card">
      <Link className="entry-card__link" href={`/e/${entry.slug}/`}>
        <div className="entry-card__title">
          <h2>{entry.title}</h2>
          <p>{entry.summary}</p>
        </div>
        <div className="entry-card__field entry-card__country">
          <span className="entry-card__label">国别</span>
          <span className="metadata">{entry.countries.join(" / ")}</span>
        </div>
        <div className="entry-card__field entry-card__category">
          <span className="entry-card__label">分类</span>
          <span className="metadata">{entry.categoryId}</span>
        </div>
        <div className="entry-card__field entry-card__industry">
          <span className="entry-card__label">行业</span>
          <span className="metadata">{entry.industries.join(" / ")}</span>
        </div>
        <div className="entry-card__field entry-card__date">
          <span className="entry-card__label">核验日期</span>
          <time className="metadata" dateTime={entry.lastVerified}>
            {entry.lastVerified}
          </time>
        </div>
        <div className="entry-card__field entry-card__status">
          <span className="entry-card__label">核验状态</span>
          <ReviewBadge entry={entry} showDate={false} />
        </div>
      </Link>
    </article>
  );
}
