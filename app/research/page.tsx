import type { Metadata } from "next";
import Link from "next/link";
import ResearchCover from "../components/ResearchCover";
import figureData from "../data/research-figures.json";
import research from "../data/research.json";

export const metadata: Metadata = {
  title: "Learning Journal",
  description: "Malware, phishing, and threat-hunting research, technical figures, and notes from local LLM experiments.",
};

type ResearchArticle = (typeof research)[number];
type FigureManifest = Record<string, { count: number }>;
const figures = figureData as FigureManifest;

function readTime(article: ResearchArticle) {
  const words = article.pages.flatMap((page) => page.blocks).reduce((count, block) => count + block.text.trim().split(/\s+/).length, 0);
  return Math.max(2, Math.ceil(words / 210));
}

export default function ResearchIndex() {
  const groups = [
    { id: "malware-analysis", title: "Malware analysis", note: "Windows loaders, .NET stealers, Android malware, ransomware, and document-borne chains.", entries: research.filter((article) => article.category === "Malware analysis") },
    { id: "phishing-analysis", title: "Phishing and delivery", note: "Phishing-kit logic, browser-side evasion, AiTM relays, and copied-command execution.", entries: research.filter((article) => article.category === "Phishing analysis") },
    { id: "threat-hunting", title: "Threat hunting", note: "Infrastructure, response, certificate, and indicator pivots used to investigate candidate activity.", entries: research.filter((article) => article.category === "Threat hunting") },
  ];

  return (
    <main id="main-content" className="directory-page research-directory">
      <header className="directory-head research-directory-head shell">
        <span className="section-number">01 / Learning Journal</span>
        <h1>Learning journal</h1>
        <p>Notes from malware and phishing analysis, threat-hunting pivots, and projects where I am learning how local language models, speech, memory, and related components fit together.</p>
        <div className="directory-count"><span>{research.length + 1} entries</span><span>{groups[0].entries.length} malware</span><span>{groups[1].entries.length} phishing</span><span>{groups[2].entries.length} hunting notes</span><span>1 LLM</span></div>
      </header>

      <div className="research-groups shell">
        {groups.map((group) => (
          <section className="research-group" id={group.id} key={group.id}>
            <header className="research-group-heading">
              <div><h2>{group.title}</h2><span>{group.entries.length} reports</span></div>
              <p>{group.note}</p>
            </header>
            <div className="research-card-grid">
              {group.entries.map((article, index) => (
                <article className="research-index-card" key={article.slug}>
                  <Link className="research-index-image" href={`/research/${article.slug}`} tabIndex={-1} aria-hidden="true">
                    <ResearchCover src={article.coverImage} />
                  </Link>
                  <div className="research-index-copy">
                    <div className="research-index-meta"><span>{String(index + 1).padStart(2, "0")}</span><span>{readTime(article)} min</span><span>{figures[article.slug].count} figures</span></div>
                    <h3><Link href={`/research/${article.slug}`}>{article.title}</Link></h3>
                    <p>{article.summary}</p>
                    <Link className="text-link" href={`/research/${article.slug}`}>Read journal entry <span aria-hidden="true">→</span></Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        <section className="research-group" id="llm-learning">
          <header className="research-group-heading">
            <div><h2>LLM learning</h2><span>1 project</span></div>
            <p>Notes from building and testing a local voice-assistant stack.</p>
          </header>
          <article className="learning-index-card">
            <div className="learning-index-mark" aria-hidden="true">
              <span>LOCAL / 0.1.0</span>
              <strong>AURORA</strong>
              <div><i>Speech</i><i>LLM</i><i>Memory</i><i>Voice</i></div>
            </div>
            <div className="learning-index-copy">
              <div className="research-index-meta"><span>01</span><span>Project note</span><span>Python</span></div>
              <h3><Link href="/research/llm-learning">LLM-Learning / Aurora</Link></h3>
              <p>A detailed look at the local Windows voice-assistant prototype, including speech capture, faster-whisper, Ollama, ChromaDB memory, Echo-TTS, and optional VSeeFace control.</p>
              <Link className="text-link" href="/research/llm-learning">Read journal entry <span aria-hidden="true">→</span></Link>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
