import type { Metadata } from "next";
import Link from "next/link";
import FeaturedArticleRotator, { type FeaturedArticle } from "./components/FeaturedArticleRotator";
import ResearchCover from "./components/ResearchCover";
import figureData from "./data/research-figures.json";
import research from "./data/research.json";
import { toolArticles } from "./data/tools";

export const metadata: Metadata = {
  title: { absolute: "Learning Journal" },
  description: "My learning journal of random stuff: malware analysis, phishing, development exercises, security tools, extractors, YARA rules, and a local LLM project.",
};

type ResearchArticle = (typeof research)[number];
type FigureManifest = Record<string, { count: number; pages: { figures: { src: string; alt: string }[] }[] }>;
const figures = figureData as FigureManifest;

const malwareSlugs = ["tgtoxic", "hancitor", "purelogstealer", "emotet", "snake-keylogger", "lummac-rhadamanthys"];
const phishingSlugs = ["tycoon2fa", "filefix", "agent-tesla-phish", "dropbox-phishers"];
const toolSlugs = ["intel-summarizer", "purelogstealer-decryptor", "tycoon2fa-extractor", "phishing-url-parser"];

function articleBySlug(slug: string) {
  return research.find((article) => article.slug === slug)!;
}

function toolBySlug(slug: string) {
  return toolArticles.find((tool) => tool.slug === slug)!;
}

function coverAlt(article: ResearchArticle) {
  const cover = figures[article.slug].pages.flatMap((page) => page.figures).find((figure) => figure.src === article.coverImage);
  return cover?.alt || `Source screenshot from the ${article.title} analysis`;
}

function ResearchCard({ article, featured = false }: { article: ResearchArticle; featured?: boolean }) {
  return (
    <article className={`journal-card${featured ? " journal-card-featured" : ""}`}>
      <Link className="journal-card-image" href={`/research/${article.slug}`} tabIndex={-1} aria-hidden="true">
        <ResearchCover src={article.coverImage} />
      </Link>
      <div className="journal-card-copy">
        <p>{article.category}</p>
        <h3><Link href={`/research/${article.slug}`}>{article.title}</Link></h3>
        <span>{article.summary}</span>
        <Link className="text-link" href={`/research/${article.slug}`}>Read the journal entry <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  );
}

export default function Home() {
  const featuredOrder = [articleBySlug("tgtoxic"), ...research.filter((article) => article.slug !== "tgtoxic")];
  const featuredArticles: FeaturedArticle[] = featuredOrder.map((article) => ({
    slug: article.slug,
    title: article.title,
    category: article.category,
    summary: article.summary,
    coverImage: article.coverImage,
    coverAlt: coverAlt(article),
  }));
  const malware = malwareSlugs.map(articleBySlug);
  const phishing = phishingSlugs.map(articleBySlug);
  const tools = toolSlugs.map(toolBySlug);
  const figureCount = Object.values(figures).reduce((total, article) => total + article.count, 0);

  return (
    <main id="main-content" className="home-page">
      <section className="home-lead shell">
        <div className="home-lead-copy">
          <p className="kicker">SB / Learning Journal</p>
          <h1>Learning Journal</h1>
          <p className="lead-deck">My learning journal of random stuff: malware analysis, phishing, development exercises, security tools, extractors, YARA rules, and a local LLM project.</p>
          <div className="lead-actions">
            <Link href="/research">Open the learning journal <span aria-hidden="true">→</span></Link>
            <Link href="/tools">See the tools</Link>
          </div>
        </div>

        <FeaturedArticleRotator articles={featuredArticles} />
      </section>

      <div className="home-ledger" aria-label="Collection totals">
        <div className="shell">
          <span><strong>{research.length + 1}</strong> learning journal entries</span>
          <span><strong>{toolArticles.length}</strong> tools and extractors</span>
          <span><strong>{figureCount}</strong> original report figures</span>
          <span>PDFs and repositories linked where available</span>
        </div>
      </div>

      <section className="journal-section shell" aria-labelledby="malware-heading">
        <header className="journal-heading">
          <div><p>01 / Learning Journal</p><h2 id="malware-heading">Malware analysis</h2></div>
          <p>Unpacking, deobfuscation, configuration recovery, and the points where a sample stopped giving up useful evidence.</p>
          <Link href="/research#malware-analysis">All malware notes <span aria-hidden="true">→</span></Link>
        </header>
        <div className="journal-grid journal-grid-malware">
          {malware.map((article, index) => <ResearchCard article={article} featured={index === 0} key={article.slug} />)}
        </div>
      </section>

      <section className="journal-section journal-section-phishing" aria-labelledby="phishing-heading">
        <div className="shell">
          <header className="journal-heading">
            <div><p>02 / Learning Journal</p><h2 id="phishing-heading">Phishing and delivery</h2></div>
            <p>Client-side evasion, copied-command lures, adversary-in-the-middle pages, and the scripts between a lure and its payload.</p>
            <Link href="/research#phishing-analysis">All phishing notes <span aria-hidden="true">→</span></Link>
          </header>
          <div className="journal-grid journal-grid-phishing">
            {phishing.map((article) => <ResearchCard article={article} key={article.slug} />)}
          </div>
        </div>
      </section>

      <section className="project-feature shell" aria-labelledby="aurora-heading">
        <div className="project-feature-index">
          <span>03 / Learning journal</span>
          <span>Local AI</span>
        </div>
        <div className="project-feature-copy">
          <p>LLM-Learning</p>
          <h2 id="aurora-heading"><Link href="/research/llm-learning">Aurora</Link></h2>
          <p>A local Windows voice-assistant prototype built around speech recognition, an Ollama model, local memory, optional voice output, and VSeeFace avatar control.</p>
        </div>
        <div className="project-feature-stack" aria-label="Selected technologies">
          <span>Python</span>
          <span>faster-whisper</span>
          <span>Ollama</span>
          <span>ChromaDB</span>
          <span>Echo-TTS</span>
          <span>VMC / OSC</span>
        </div>
        <Link className="project-feature-link" href="/research/llm-learning">Read the journal entry <span aria-hidden="true">→</span></Link>
      </section>

      <section className="tool-shelf shell" aria-labelledby="tools-heading">
        <header>
          <h2 id="tools-heading">Tools</h2>
        </header>
        <div className="tool-shelf-grid">
          {tools.map((tool, index) => (
            <article key={tool.slug}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p>{tool.category}</p>
              <h3><Link href={`/tools/${tool.slug}`}>{tool.title}</Link></h3>
              <div>{tool.summary}</div>
              <Link href={`/tools/${tool.slug}`} aria-label={`Read about ${tool.title}`}>Open <span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </div>
        <div className="tool-shelf-footer"><Link href="/tools">Browse all tools and extractors <span aria-hidden="true">→</span></Link></div>
      </section>
    </main>
  );
}
