import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import ResearchCover from "../../components/ResearchCover";
import figureData from "../../data/research-figures.json";
import researchData from "../../data/research.json";
import { withBasePath } from "../../lib/site";

type ResearchBlock = { type: "paragraph" | "heading" | "caption" | "code"; text: string };
type ResearchPage = { number: number; blocks: ResearchBlock[] };
type ResearchArticle = {
  slug: string;
  coverImage: string;
  title: string;
  category: string;
  summary: string;
  context: string;
  scopeNote: string;
  contextSources: { label: string; url: string }[];
  pageCount: number;
  pages: ResearchPage[];
  localPdf: string;
  sourceUrl: string;
};
type ArticleFigure = { src: string; caption: string; alt: string; width: number; height: number };
type FigureManifest = Record<string, { count: number; pages: { number: number; figures: ArticleFigure[] }[] }>;

const research = researchData as ResearchArticle[];
const figures = figureData as FigureManifest;

export function generateStaticParams() {
  return research.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = research.find((entry) => entry.slug === slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.summary,
    openGraph: { title: article.title, description: article.summary, images: [withBasePath(article.coverImage)] },
  };
}

function slugifyHeading(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "analysis";
}

function isEditorialHeading(article: ResearchArticle, value: string) {
  const text = value.trim();
  if (!text || /^[a-z]/.test(text) || text === article.title) return false;
  if (/^(?:for\b|else:|print\(|continue$|Can also\b)/i.test(text)) return false;
  if (["Pinyin Chinese English", "attacks-abusing-dropbox"].includes(text)) return false;
  return true;
}

function headingPlan(article: ResearchArticle) {
  const seen = new Map<string, number>();
  const ids: Record<string, string> = {};

  article.pages.forEach((page) => {
    page.blocks.forEach((block, blockIndex) => {
      if (block.type !== "heading" || !isEditorialHeading(article, block.text)) return;
      const base = slugifyHeading(block.text);
      const occurrence = (seen.get(base) || 0) + 1;
      seen.set(base, occurrence);
      ids[`${page.number}-${blockIndex}`] = occurrence === 1 ? base : `${base}-${occurrence}`;
    });
  });
  return ids;
}

function readingMinutes(article: ResearchArticle) {
  const words = article.pages
    .flatMap((page) => page.blocks)
    .filter((block) => block.type !== "caption")
    .reduce((count, block) => count + block.text.trim().split(/\s+/).length, 0);
  return Math.max(2, Math.ceil(words / 210));
}

function Block({ block, id }: { block: ResearchBlock; id?: string }) {
  if (block.type === "heading" && id) return <h2 id={id}>{block.text}</h2>;
  if (block.type === "heading") return <p>{block.text}</p>;
  if (block.type === "caption") return null;
  if (block.type === "code") return <pre><code>{block.text}</code></pre>;
  return <p>{block.text}</p>;
}

function figureNumber(figure: ArticleFigure) {
  return Number(figure.src.match(/figure-(\d+)/)?.[1] || 0);
}

function captionFigureNumbers(value: string) {
  const numbers: number[] = [];
  for (const match of value.matchAll(/\b(?:fig(?:ure)?\.?)\s*(\d+)(?:\s*[-–]\s*(\d+))?/gi)) {
    const start = Number(match[1]);
    const end = Number(match[2] || start);
    for (let number = start; number <= end && number - start < 30; number += 1) numbers.push(number);
  }
  return [...new Set(numbers)];
}

function figureReferenceNumbers(figure: ArticleFigure) {
  const captionNumbers = captionFigureNumbers(figure.caption);
  return captionNumbers.length ? captionNumbers : [figureNumber(figure)];
}

function coverAlt(article: ResearchArticle, articleFigures: FigureManifest[string]) {
  const cover = articleFigures.pages.flatMap((page) => page.figures).find((figure) => figure.src === article.coverImage);
  return cover?.alt || `Source screenshot from the ${article.title} analysis`;
}

function titleClass(title: string) {
  const characters = title.replace(/\s+/g, "").length;
  if (characters > 18) return "article-title article-title-compact";
  if (characters > 12) return "article-title article-title-long";
  return "article-title";
}

function Figure({ figure, captionOverride }: { figure: ArticleFigure; captionOverride?: string }) {
  const number = String(figureNumber(figure) || "");
  const caption = figure.caption || captionOverride || `Analysis figure${number ? ` ${number}` : ""}`;

  return (
    <figure className="research-figure">
      <a href={withBasePath(figure.src)} target="_blank" rel="noreferrer" aria-label={`Open full-size image: ${figure.alt}`}>
        {/* Figures are source screenshots with fixed archival dimensions and no image service dependency. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBasePath(figure.src)} alt={figure.alt} width={figure.width} height={figure.height} loading="lazy" decoding="async" />
      </a>
      <figcaption><span>{caption}</span><a href={withBasePath(figure.src)} target="_blank" rel="noreferrer">Full size <span aria-hidden="true">↗</span></a></figcaption>
    </figure>
  );
}

function ArticleFlow({ page, pageFigures, headingIds }: { page: ResearchPage; pageFigures: ArticleFigure[]; headingIds: Record<string, string> }) {
  const used = new Set<string>();
  const content: ReactNode[] = [];

  page.blocks.forEach((block, blockIndex) => {
    if (block.type !== "caption") {
      content.push(<Block block={block} id={headingIds[`${page.number}-${blockIndex}`]} key={`block-${page.number}-${blockIndex}`} />);
      return;
    }

    const numbers = captionFigureNumbers(block.text);
    const matches = pageFigures.filter((figure) =>
      figureReferenceNumbers(figure).some((number) => numbers.includes(number)) && !used.has(figure.src),
    );
    if (matches.length) {
      matches.forEach((figure) => {
        used.add(figure.src);
        content.push(<Figure figure={figure} captionOverride={block.text} key={figure.src} />);
      });
      return;
    }

    if (/^\s*table\b/i.test(block.text)) {
      content.push(<p className="research-table-label" key={`caption-${page.number}-${blockIndex}`}>{block.text}</p>);
    }
  });

  pageFigures.filter((figure) => !used.has(figure.src)).forEach((figure) => {
    content.push(<Figure figure={figure} key={figure.src} />);
  });

  return <div className="article-flow">{content}</div>;
}

export default async function ResearchArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = research.find((entry) => entry.slug === slug);
  if (!article) notFound();

  const articleFigures = figures[article.slug];
  const headingIds = headingPlan(article);
  const minutes = readingMinutes(article);

  return (
    <main id="main-content" className="article-page">
      <header className="article-mast research-mast">
        <div className="shell research-mast-grid">
          <div className="research-mast-copy">
            <div className="article-mast-index"><Link href="/research">Learning Journal</Link><span>{article.category}</span></div>
            <h1 className={titleClass(article.title)}>{article.title}</h1>
            <p>{article.summary}</p>
            <dl className="article-meta">
              <div><dt>Reading time</dt><dd>{minutes} min</dd></div>
              <div><dt>Figures</dt><dd>{articleFigures.count}</dd></div>
              <div><dt>Format</dt><dd>Web + PDF</dd></div>
            </dl>
          </div>
          <div className="research-mast-art">
            <ResearchCover src={article.coverImage} alt={coverAlt(article, articleFigures)} eager />
          </div>
        </div>
      </header>

      <div className="article-reading shell">
        <aside className="article-source">
          <span>Original material</span>
          <a href={withBasePath(article.localPdf)}>Download the PDF <span aria-hidden="true">↓</span></a>
          <a href={article.sourceUrl} target="_blank" rel="noreferrer">Open source link <span aria-hidden="true">↗</span></a>
        </aside>

        <article className="research-prose" id="analysis">
          <section className="research-context" aria-labelledby="context-heading">
            <h2 id="context-heading">Background</h2>
            <p>{article.context}</p>
            <div className="sample-scope">
              <strong>About the analyzed sample</strong>
              <p>{article.scopeNote}</p>
            </div>
            {article.contextSources.length ? (
              <div className="context-sources">
                <strong>Background sources</strong>
                {article.contextSources.map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}>{source.label} <span aria-hidden="true">↗</span></a>)}
              </div>
            ) : null}
          </section>
          <div className="analysis-divider"><span>Sample analysis</span></div>
          {article.pages.map((page) => {
            const pageFigures = articleFigures.pages.find((entry) => entry.number === page.number)?.figures || [];
            return <ArticleFlow page={page} pageFigures={pageFigures} headingIds={headingIds} key={page.number} />;
          })}
          <footer className="article-return"><Link href="/research">← All journal entries</Link></footer>
        </article>
      </div>
    </main>
  );
}
