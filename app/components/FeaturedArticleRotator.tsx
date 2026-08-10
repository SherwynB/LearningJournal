"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import ResearchCover from "./ResearchCover";

export type FeaturedArticle = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  coverImage: string;
  coverAlt: string;
};

export default function FeaturedArticleRotator({ articles }: { articles: FeaturedArticle[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const article = articles[activeIndex];

  useEffect(() => {
    if (paused || articles.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % articles.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [articles.length, paused]);

  if (!article) return null;

  return (
    <article className="lead-story" data-feature-number={String(activeIndex + 1).padStart(2, "0")}>
      <Fragment key={article.slug}>
        <Link href={`/research/${article.slug}`} className="lead-story-image" aria-label={`Read ${article.title}`}>
          <ResearchCover src={article.coverImage} alt={article.coverAlt} eager />
        </Link>
        <div className="lead-story-caption">
          <div className="lead-story-meta">
            <span>{article.category}</span>
            <button type="button" onClick={() => setPaused((current) => !current)} aria-pressed={paused}>
              {paused ? "Resume rotation" : "Pause rotation"}
            </button>
          </div>
          <h2><Link href={`/research/${article.slug}`}>{article.title}</Link></h2>
          <p>{article.summary}</p>
        </div>
      </Fragment>
    </article>
  );
}
