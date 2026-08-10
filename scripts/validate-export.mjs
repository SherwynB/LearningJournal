import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const outputRoot = join(projectRoot, "out");
const basePath = "/LearningJournal";
const failures = [];
const research = JSON.parse(readFileSync(join(projectRoot, "app", "data", "research.json"), "utf8"));
const toolSource = readFileSync(join(projectRoot, "app", "data", "tools.ts"), "utf8");
const expectedResearchPages = research.length;
const expectedToolPages = (toolSource.match(/^\s{4}slug:\s*"/gm) || []).length;
const expectedPdfFiles = research.filter((article) => article.localPdf).length;
const expectedPublicRoutes = 6 + expectedResearchPages + expectedToolPages;

function filesBelow(root) {
  return readdirSync(root).flatMap((name) => {
    const path = join(root, name);
    return statSync(path).isDirectory() ? filesBelow(path) : [path];
  });
}

function outputTarget(value) {
  const withoutQuery = value.split(/[?#]/, 1)[0];
  if (!withoutQuery.startsWith(basePath)) return null;
  const relative = decodeURIComponent(withoutQuery.slice(basePath.length)).replace(/^\/+/, "");
  if (!relative) return join(outputRoot, "index.html");
  if (relative.endsWith("/")) return join(outputRoot, relative, "index.html");
  return extname(relative) ? join(outputRoot, relative) : join(outputRoot, relative, "index.html");
}

if (!existsSync(outputRoot)) {
  throw new Error("The out directory does not exist. Run pnpm build:pages first.");
}

if (!existsSync(join(outputRoot, ".nojekyll"))) {
  failures.push("out/.nojekyll is missing; GitHub Pages may hide the _next asset directory");
}

const files = filesBelow(outputRoot);
const htmlFiles = files.filter((file) => file.endsWith(".html"));
const pageHtml = htmlFiles.map((file) => [file, readFileSync(file, "utf8")]);

for (const [file, html] of pageHtml) {
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) failures.push(`${file}: expected one h1, found ${h1Count}`);
  if (/http:\/\/localhost:3000/i.test(html)) failures.push(`${file}: contains http://localhost:3000`);
  if (/Source page\s+\d|faithful HTML edition|Notes first\. Claims second\.|Tools I kept|●/i.test(html)) failures.push(`${file}: contains rejected copy or malformed bullets`);

  const visibleText = html.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
  if (/\bSherwyn\b/i.test(visibleText)) failures.push(`${file}: displays Sherwyn instead of SB`);

  for (const match of html.matchAll(/<(?:a|img|script|link)\b[^>]*?\b(?:href|src)=["']([^"']+)["']/gi)) {
    const value = match[1];
    if (/^(?:https?:|mailto:|tel:|data:|#)/i.test(value)) continue;
    if (value.startsWith("/") && !value.startsWith(basePath)) {
      failures.push(`${file}: root-relative asset or link is missing ${basePath}: ${value}`);
      continue;
    }
    const target = outputTarget(value);
    if (target && !existsSync(target)) failures.push(`${file}: missing local target ${value}`);
  }

  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt=["'][^"']*["']/i.test(match[0])) failures.push(`${file}: image is missing an alt attribute`);
  }
}

const researchPages = files.filter((file) => /[\\/]research[\\/][^\\/]+[\\/]index\.html$/.test(file) && !file.includes(`${join("research", "llm-learning")}`));
const toolPages = files.filter((file) => /[\\/]tools[\\/][^\\/]+[\\/]index\.html$/.test(file));
const pdfFiles = files.filter((file) => file.endsWith(".pdf"));

if (researchPages.length !== expectedResearchPages) failures.push(`expected ${expectedResearchPages} PDF-based research pages, found ${researchPages.length}`);
if (toolPages.length !== expectedToolPages) failures.push(`expected ${expectedToolPages} tool pages, found ${toolPages.length}`);
if (pdfFiles.length !== expectedPdfFiles) failures.push(`expected ${expectedPdfFiles} local source PDFs, found ${pdfFiles.length}`);

const projectIndex = readFileSync(join(outputRoot, "projects", "index.html"), "utf8");
const projectText = projectIndex.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const projectCountMatch = projectText.match(/Showing (\d+) of (\d+) projects/);
if (!projectCountMatch || projectCountMatch[1] !== projectCountMatch[2]) failures.push("project index does not render all projects");

const sitemap = readFileSync(join(outputRoot, "sitemap.xml"), "utf8");
if ((sitemap.match(/<url>/g) || []).length !== expectedPublicRoutes) failures.push(`sitemap does not contain the expected ${expectedPublicRoutes} public routes`);
if (!sitemap.includes("https://sherwynb.github.io/LearningJournal/")) failures.push("sitemap is missing the GitHub Pages base URL");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Validated ${htmlFiles.length} HTML files, ${expectedPublicRoutes} public routes, ${expectedResearchPages} research pages, ${expectedToolPages} tool pages, and ${expectedPdfFiles} PDFs under ${basePath}.`);
