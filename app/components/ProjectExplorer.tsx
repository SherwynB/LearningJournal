"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import projects from "../data/projects.json";

const additionalProjects = [
  {
    title: "LLM-Learning / Aurora",
    category: "Local AI",
    contentType: "Journal entry",
    sectionId: "local-ai",
    internalUrl: "/research/llm-learning",
    sourceUrl: "https://github.com/SherwynB/LLM-Test",
  },
  {
    title: "Phishing URL parser",
    category: "Scripts and tools",
    contentType: "Source",
    sectionId: "security-tools",
    internalUrl: "/tools/phishing-url-parser",
    sourceUrl: "https://github.com/SherwynB/RepoForTools/tree/main/Tools/PhishURLParser",
  },
  {
    title: "VirusTotal API action scripts",
    category: "Scripts and tools",
    contentType: "Source",
    sectionId: "security-tools",
    internalUrl: "/tools/virustotal-api-actions",
    sourceUrl: "https://github.com/SherwynB/RepoForTools/tree/main/Virustotal%20API",
  },
];
const allProjects = [...projects, ...additionalProjects];
const categories = Array.from(new Set(allProjects.map((project) => project.category)));
const types = Array.from(new Set(allProjects.map((project) => project.contentType)));

export function ProjectExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [type, setType] = useState("All types");

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return allProjects.filter((project) => {
      const matchesQuery = !normalized || `${project.title} ${project.category} ${project.contentType}`.toLowerCase().includes(normalized);
      const matchesCategory = category === "All categories" || project.category === category;
      const matchesType = type === "All types" || project.contentType === type;
      return matchesQuery && matchesCategory && matchesType;
    });
  }, [query, category, type]);

  function reset() {
    setQuery("");
    setCategory("All categories");
    setType("All types");
  }

  return (
    <section className="project-explorer shell" aria-labelledby="project-results">
      <div className="filter-panel">
        <div className="field">
          <label htmlFor="project-search">Search projects</label>
          <input id="project-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try malware, JavaScript, YARA…" autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="project-category">Category</label>
          <select id="project-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>All categories</option>
            {categories.map((value) => <option key={value}>{value}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="project-type">Content type</label>
          <select id="project-type" value={type} onChange={(event) => setType(event.target.value)}>
            <option>All types</option>
            {types.map((value) => <option key={value}>{value}</option>)}
          </select>
        </div>
      </div>

      <div className="results-bar" aria-live="polite">
        <span id="project-results">Showing {visible.length} of {allProjects.length} projects</span>
        {(query || category !== "All categories" || type !== "All types") && <button type="button" onClick={reset}>Clear filters</button>}
      </div>

      {visible.length ? (
        <div className="project-table">
          <div className="project-table-head" aria-hidden="true">
            <span>Project</span>
            <span>Category</span>
            <span>Format</span>
            <span>Links</span>
          </div>
          {visible.map((project) => (
            <article className="project-row" key={`${project.category}-${project.title}`}>
              <h2>{project.internalUrl ? <Link href={project.internalUrl}>{project.title}</Link> : project.title}</h2>
              <span>{project.category}</span>
              <span>{project.contentType}</span>
              <div className="project-actions">
                {project.internalUrl && <Link href={project.internalUrl}>Read</Link>}
                <a href={project.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No matching projects</h2>
          <p>Try a broader search or clear the selected filters.</p>
          <button className="button button-dark" type="button" onClick={reset}>Clear filters</button>
        </div>
      )}
    </section>
  );
}
