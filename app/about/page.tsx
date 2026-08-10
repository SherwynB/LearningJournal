import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "My learning journal of random stuff.",
};

export default function AboutPage() {
  return (
    <main id="main-content" className="about-page shell">
      <header><span className="section-number">04 / About</span><h1>SB</h1></header>
      <div className="about-statement">
        <p className="about-intro">Learning journal where I put stuff I’m learning about.</p>
        <div className="about-detail">
          <p>Most entries are about malware or phishing analysis. Other sections cover development exercises and tools, including configuration extractors and YARA rules.</p>
          <p>Aurora documents a separate local LLM and voice-assistant project.</p>
        </div>
      </div>
      <nav className="about-links" aria-label="About page links">
        <Link href="/research"><span>Learning journal</span><b aria-hidden="true">↗</b></Link>
        <Link href="/tools"><span>Tools</span><b aria-hidden="true">↗</b></Link>
        <a href="https://github.com/SherwynB" target="_blank" rel="noreferrer"><span>GitHub</span><b aria-hidden="true">↗</b></a>
      </nav>
      <section className="stack-walkthrough" aria-labelledby="stack-heading">
        <header>
          <span>Website stack</span>
          <h2 id="stack-heading">How the site works</h2>
        </header>
        <div className="stack-list">
          <article>
            <h3>The website</h3>
            <p>Next.js creates the pages, React provides the reusable parts, and TypeScript keeps the content data consistent. CSS handles the layout, colors, typography, and responsive behavior.</p>
          </article>
          <article>
            <h3>Running it locally</h3>
            <p>Node.js runs the development tools. pnpm installs the required packages and starts the local site.</p>
          </article>
          <article>
            <h3>Publishing it</h3>
            <p>The static export turns the site into ordinary browser files. When publication is approved, GitHub Actions can build them and GitHub Pages can host them. Visitors will not need Node.js or pnpm.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
