import type { Metadata } from "next";
import Link from "next/link";
import { toolArticles } from "../data/tools";

export const metadata: Metadata = {
  title: "Tools",
  description: "Security utilities and configuration extractors documented from their source code.",
};

export default function ToolsIndex() {
  const groups = [
    { id: "security-tools", title: "Security utilities", entries: toolArticles.filter((tool) => tool.category === "Security tool") },
    { id: "configuration-extractors", title: "Configuration extractors", entries: toolArticles.filter((tool) => tool.category === "Configuration extractor") },
  ];

  return (
    <main id="main-content" className="directory-page">
      <header className="directory-head shell">
        <span className="section-number">02 / Tools</span>
        <h1>Tools</h1>
        <p>Utilities and configuration extractors from my repositories. Each page describes the code, its inputs and outputs, and its current limitations.</p>
        <div className="directory-count"><span>14 utilities</span><span>5 extractors</span></div>
      </header>
      <div className="tool-directory shell">
        {groups.map((group) => (
          <section className="directory-group" id={group.id} key={group.id}>
            <header><h2>{group.title}</h2><span>{group.entries.length} entries</span></header>
            {group.entries.map((tool, index) => (
              <article className="tool-directory-row" key={tool.slug}>
                <span className="entry-number">{String(index + 1).padStart(2, "0")}</span>
                <div><p>{tool.category}</p><h3><Link href={`/tools/${tool.slug}`}>{tool.title}</Link></h3><span>{tool.summary}</span></div>
                <ul>{tool.languages.slice(0, 3).map((language) => <li key={language}>{language}</li>)}</ul>
                <Link href={`/tools/${tool.slug}`} aria-label={`Read about ${tool.title}`}>↗</Link>
              </article>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
