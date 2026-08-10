import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "./components/SiteChrome";
import { siteUrl } from "./lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Learning Journal",
  description: "My learning journal of random stuff: malware analysis, phishing, development exercises, security tools, extractors, YARA rules, and a local LLM project.",
  openGraph: {
    title: "Learning Journal",
    description: "Malware analysis, phishing, development exercises, security tools, extractors, YARA rules, and a local LLM project.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
