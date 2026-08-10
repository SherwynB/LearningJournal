import Link from "next/link";

const nav = [["Journal", "/research"], ["Tools", "/tools"], ["Everything", "/projects"], ["About", "/about"]];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="brand" href="/" aria-label="SB home"><strong>SB</strong><span>learning journal</span></Link>
        <nav className="primary-nav" aria-label="Primary navigation">
          {nav.map(([label, href], index) => <Link href={href} key={href}><span>{String(index + 1).padStart(2, "0")}</span>{label}</Link>)}
        </nav>
        <a className="github-link" href="https://github.com/SherwynB" target="_blank" rel="noreferrer">GitHub ↗</a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-line"><span>© 2026 SB</span><nav aria-label="Footer navigation">{nav.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}</nav><a href="https://github.com/SherwynB" target="_blank" rel="noreferrer">GitHub ↗</a></div>
    </footer>
  );
}
