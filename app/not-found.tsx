import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="not-found shell">
      <div>
        <p className="eyebrow">Not found</p>
        <h1>404</h1>
        <p>That page does not exist here.</p>
        <Link className="button button-dark" href="/projects">Browse all projects</Link>
      </div>
    </main>
  );
}
