"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ResearchCover from "./ResearchCover";
import { withBasePath } from "../lib/site";

export type FeaturedArticle = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  coverImage: string;
  coverAlt: string;
};

function FeaturedPanel({
  article,
  paused,
  outgoing = false,
  onTogglePause,
}: {
  article: FeaturedArticle;
  paused: boolean;
  outgoing?: boolean;
  onTogglePause: () => void;
}) {
  return (
    <div className={`lead-story-panel ${outgoing ? "lead-story-panel-outgoing" : "lead-story-panel-active"}`} aria-hidden={outgoing || undefined}>
      <Link href={`/research/${article.slug}`} className="lead-story-image" aria-label={`Read ${article.title}`} tabIndex={outgoing ? -1 : undefined}>
        <ResearchCover src={article.coverImage} alt={article.coverAlt} eager />
      </Link>
      <div className="lead-story-caption">
        <div className="lead-story-meta">
          <span>{article.category}</span>
          <button type="button" onClick={onTogglePause} aria-pressed={paused} tabIndex={outgoing ? -1 : undefined}>
            {paused ? "Resume rotation" : "Pause rotation"}
          </button>
        </div>
        <h2><Link href={`/research/${article.slug}`} tabIndex={outgoing ? -1 : undefined}>{article.title}</Link></h2>
        <p>{article.summary}</p>
      </div>
    </div>
  );
}

export default function FeaturedArticleRotator({ articles }: { articles: FeaturedArticle[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [outgoingArticle, setOutgoingArticle] = useState<FeaturedArticle | null>(null);
  const [paused, setPaused] = useState(false);
  const article = articles[activeIndex];

  useEffect(() => {
    if (paused || articles.length < 2) return;
    const timer = window.setTimeout(() => {
      setOutgoingArticle(article);
      setActiveIndex((activeIndex + 1) % articles.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [activeIndex, article, articles.length, paused]);

  useEffect(() => {
    if (!outgoingArticle) return;
    const timer = window.setTimeout(() => setOutgoingArticle(null), 760);
    return () => window.clearTimeout(timer);
  }, [activeIndex, outgoingArticle]);

  useEffect(() => {
    if (articles.length < 2) return;
    const nextArticle = articles[(activeIndex + 1) % articles.length];
    const preload = new Image();
    preload.src = withBasePath(nextArticle.coverImage);
  }, [activeIndex, articles]);

  if (!article) return null;

  return (
    <article className="lead-story" data-feature-number={String(activeIndex + 1).padStart(2, "0")}>
      <div className="lead-story-panels">
        {outgoingArticle && (
          <FeaturedPanel
            article={outgoingArticle}
            paused={paused}
            outgoing
            onTogglePause={() => setPaused((current) => !current)}
          />
        )}
        <FeaturedPanel
          article={article}
          paused={paused}
          onTogglePause={() => setPaused((current) => !current)}
        />
      </div>
    </article>
  );
}
