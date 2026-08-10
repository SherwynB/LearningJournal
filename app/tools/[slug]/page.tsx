import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toolArticles, toolsBySlug } from "../../data/tools";

export function generateStaticParams() {
  return toolArticles.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = toolsBySlug.get(slug);
  if (!tool) return {};
  return { title: tool.title, description: tool.summary };
}

function BulletSection({ title, items }: { title: string; items: string[] }) {
  return <section className="tool-section"><h2>{title}</h2><ul className="plain-list">{items.map((item) => <li key={item}>{item}</li>)}</ul></section>;
}

function titleClass(title: string) {
  const characters = title.replace(/\s+/g, "").length;
  if (characters > 18) return "article-title article-title-compact";
  if (characters > 12) return "article-title article-title-long";
  return "article-title";
}

export default async function ToolArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = toolsBySlug.get(slug);
  if (!tool) notFound();

  return (
    <main id="main-content" className="article-page tool-page">
      <header className="article-mast tool-mast">
        <div className="shell article-mast-inner">
        <div className="article-mast-index"><Link href="/tools">Tools</Link><span>{tool.category}</span></div>
        <div className="article-mast-grid">
          <h1 className={titleClass(tool.title)}>{tool.title}</h1>
          <div>
            <p>{tool.summary}</p>
            <dl className="article-meta">
              <div><dt>Type</dt><dd>{tool.category}</dd></div>
              <div><dt>Source</dt><dd>{tool.sourcePath}</dd></div>
              <div><dt>Status</dt><dd>Source available</dd></div>
            </dl>
          </div>
        </div>
        </div>
      </header>

      <div className="tool-reading shell">
        <aside className="article-source"><span>Repository</span><a href={tool.sourceUrl} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a></aside>
        <article>
          <section className="tool-section workflow-section">
            <h2>What it does</h2>
            <ol className="numbered-list">{tool.workflow.map((step) => <li key={step}>{step}</li>)}</ol>
          </section>
          <div className="tool-specs">
            <BulletSection title="What it takes in" items={tool.inputs} />
            <BulletSection title="What it gives back" items={tool.outputs} />
            <BulletSection title="Technologies" items={tool.languages} />
          </div>
          <BulletSection title="Under the hood" items={tool.implementation} />
          <BulletSection title="What to keep in mind" items={tool.limitations} />
          {tool.related?.length ? <section className="tool-section"><h2>Related work</h2><ul className="plain-list">{tool.related.map((item) => <li key={item.href}><Link href={item.href}>{item.label} →</Link></li>)}</ul></section> : null}
          <footer className="article-return"><Link href="/tools">← All tools and extractors</Link></footer>
        </article>
      </div>
    </main>
  );
}
