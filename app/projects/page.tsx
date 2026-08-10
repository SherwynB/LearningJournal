import type { Metadata } from "next";
import { ProjectExplorer } from "../components/ProjectExplorer";
import projects from "../data/projects.json";

const projectCount = projects.length + 3;
const categoryCount = new Set([...projects.map((project) => project.category), "Local AI", "Scripts and tools"]).size;

export const metadata: Metadata = {
  title: "All projects",
  description: `Search ${projectCount} malware research, phishing analysis, development, detection, extractor, local AI, and tooling projects.`,
};

export default function ProjectsPage() {
  return (
    <main id="main-content" className="directory-page">
      <header className="directory-head shell">
        <span className="section-number">03 / Everything</span>
        <h1>Project index</h1>
        <p>All {projectCount} journal entries, exercises, rules, extractors, and tools. Search by title or narrow the index by category and format.</p>
        <div className="directory-count"><span>{projectCount} projects</span><span>{categoryCount} categories</span></div>
      </header>
      <ProjectExplorer />
    </main>
  );
}
