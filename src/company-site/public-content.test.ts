import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { CONTACT_HREF, PUBLIC_CONTENT_APPROVED } from "./content";
import { LEGAL_CONTENT } from "./legal-content";

const AI_CRAWLER_RUNBOOK_PATH = "docs/operations/ai-crawler-controls.md";
const REPRESENTATIVE_AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "CCBot",
  "Google-Extended",
  "Applebot-Extended",
  "Meta-ExternalAgent",
] as const;

const readPublicTextFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return readPublicTextFiles(path);
    return /\.(?:html|json|txt|xml|webmanifest)$/i.test(entry.name) ? [readFileSync(path, "utf8")] : [];
  });

describe("public-content deployment guard", () => {
  it("publishes The Water Check universal-link association as JSON", () => {
    const association = JSON.parse(
      readFileSync("public/.well-known/apple-app-site-association", "utf8"),
    );
    const headers = readFileSync("public/_headers", "utf8");

    expect(association.applinks.details).toContainEqual({
      appID: "8U44UAYH5Q.co.expectedend.thewatercheck",
      // Sign-in comes back here; Crew invite links open the app too.
      paths: ["/auth/thewatercheck", "/join/*"],
    });
    expect(headers).toContain("/.well-known/apple-app-site-association\n  Content-Type: application/json");
  });
  it("sends the same security headers from the Crew invite page, which _headers does not reach", async () => {
    // @ts-expect-error The Pages Function is plain JavaScript with no type declarations.
    const { onRequestGet } = await import("../../functions/join/[code].js");
    const response = onRequestGet({ params: { code: "ABCD-EFG" } });
    expect(response.headers.get("Permissions-Policy")).toBe("camera=(), microphone=(), geolocation=(), payment=(), usb=()");
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("Strict-Transport-Security")).toBe("max-age=31536000");
    expect(response.headers.get("Content-Security-Policy")).toMatch(/^default-src 'none'/);
  });
  it("answers place searches only for its own pages, and keeps each answer", async () => {
    // @ts-expect-error The Pages Function is plain JavaScript with no type declarations.
    const { onRequestGet } = await import("../../functions/link-tools/places.js");
    const kept = new Map<string, Response>();
    vi.stubGlobal("caches", { default: { match: async (key: Request) => kept.get(key.url)?.clone(), put: async (key: Request, value: Response) => void kept.set(key.url, value) } });
    const search = vi.fn(async (_url: string) => new Response(JSON.stringify([{ lat: "25.7", lon: "-80.1", name: "Miami", display_name: "Miami, Florida", address: { country: "United States", road: "x" } }])));
    vi.stubGlobal("fetch", search);
    const ask = (query: string, site = "same-origin") =>
      onRequestGet({ request: { url: `https://expectedend.co/link-tools/places?${query}`, headers: { get: () => site } }, waitUntil: () => undefined });
    expect((await ask("q=Miami", "cross-site")).status).toBe(403);
    expect((await ask("q=")).status).toBe(400);
    expect(search).not.toHaveBeenCalled();
    expect(await (await ask("q=Miami&lang=en")).json()).toEqual([{ lat: "25.7", lon: "-80.1", name: "Miami", display_name: "Miami, Florida", address: { country: "United States" } }]);
    expect((await ask("q=%20miami&lang=en")).status).toBe(200);
    expect(search).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
  it("sends security headers with every page", () => {
    const headers = readFileSync("public/_headers", "utf8");
    const everyPage = headers.slice(headers.indexOf("/*\n"), headers.indexOf("\n\n", headers.indexOf("/*\n")));
    expect(everyPage).toContain("Strict-Transport-Security: max-age=31536000");
    expect(everyPage).toContain("X-Frame-Options: DENY");
    expect(everyPage).toMatch(/Content-Security-Policy: frame-ancestors 'none'/);
    expect(everyPage).toContain("X-Content-Type-Options: nosniff");
  });
  it("runs the approval gate before production deploy", () => {
    const packageJson = JSON.parse(readFileSync("package.json", "utf8")) as { scripts: { deploy: string } };
    expect(packageJson.scripts.deploy).toMatch(/^npm run check:public-content &&/);
  });

  it("does not expose a personal Gmail address in public files", () => {
    const publicText = [readFileSync("index.html", "utf8"), ...readPublicTextFiles("public")].join("\n");
    expect(publicText).not.toMatch(/[a-z0-9._%+-]+@gmail\.com/i);
    expect(publicText).not.toMatch(/"email"\s*:/);
  });

  it("publishes the Water Check utility page and keeps Instagram as its community profile", () => {
    const indexHtml = readFileSync("index.html", "utf8");
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    const organizationSchemaSource = indexHtml.match(/<script type="application\/ld\+json">\s*([\s\S]*?)<\/script>/)?.[1];

    expect(organizationSchemaSource).toBeDefined();
    const organizationSchema = JSON.parse(organizationSchemaSource as string) as {
      founder: { sameAs: string[]; jobTitle: string; description: string };
      sameAs?: string[];
      owns: Array<{ "@id": string; sameAs: string[] }>;
    };
    const myBibleLens = organizationSchema.owns.find((entity) => entity["@id"] === "https://mybiblelens.us/#application");
    const waterCheck = organizationSchema.owns.find(
      (entity) => entity["@id"] === "https://expectedend.co/thewatercheckpage#application"
    );

    expect(indexHtml).toContain('"url": "https://expectedend.co/thewatercheckpage"');
    expect(indexHtml).toContain("available on the App Store");
    expect(indexHtml).toContain('"installUrl": "https://apps.apple.com/us/app/the-water-check/id6799461651"');
    expect(organizationSchema.founder.sameAs).toContain("https://www.wikidata.org/wiki/Q140198525");
    expect(organizationSchema.founder.jobTitle).toBe("Founder and Full-Stack Developer");
    expect(organizationSchema.founder.description).toBe(
      "Denzel Rigaud is the founder and full-stack developer behind Expected End, MyBibleLens, the Sanctuary App for Christianity, and The Water Check."
    );
    expect(organizationSchema.sameAs).toEqual(
      expect.arrayContaining([
        "https://apps.apple.com/us/app/the-water-check/id6799461651",
      ])
    );
    expect(indexHtml).not.toContain("apps.apple.com/us/app/mybiblelens");
    expect(indexHtml).toContain("MyBibleLens: relaunch coming soon");
    expect(indexHtml).toContain("<title>ExpectedEnd: Makers of MyBibleLens &amp; The Water Check</title>");
    expect(indexHtml).toContain('"@type": "WebSite"');
    expect(indexHtml).not.toContain("noindex");
    expect(myBibleLens?.sameAs).toContain("https://www.wikidata.org/wiki/Q141251174");
    expect(waterCheck?.sameAs).toEqual(
      expect.arrayContaining(["https://www.instagram.com/thewatercheck/", "https://www.wikidata.org/wiki/Q141251206"])
    );
    expect(sitemap).toContain("https://expectedend.co/thewatercheckpage");
    expect(sitemap).toContain("https://expectedend.co/denzel-rigaud");
    expect(sitemap).toContain("https://expectedend.co/press");
    expect(sitemap).not.toContain("/thewatercheck<");
  });

  it("loads fonts from same-origin assets instead of Google Fonts", () => {
    const indexHtml = readFileSync("index.html", "utf8");
    const globalStyles = readFileSync("src/index.css", "utf8");

    expect(indexHtml).not.toMatch(/fonts\.(?:googleapis|gstatic)\.com/);
    expect(globalStyles).toContain('url("/fonts/dm-sans-latin.woff2") format("woff2")');
    expect(globalStyles).toContain('url("/fonts/hammersmith-one-latin.woff2") format("woff2")');
    expect(globalStyles).toContain('url("/fonts/bricolage-grotesque-variable-latin.woff2") format("woff2")');
    expect(globalStyles).toContain('url("/fonts/inter-variable-latin.woff2") format("woff2")');
    expect(globalStyles).toContain('url("/fonts/instrument-serif-latin.woff2") format("woff2")');
    expect(globalStyles).toContain('url("/fonts/instrument-serif-italic-latin.woff2") format("woff2")');
  });

  it("loads no analytics or third-party tracking scripts and says so in the privacy statement", () => {
    const indexHtml = readFileSync("index.html", "utf8");
    const privacyText = LEGAL_CONTENT.privacy.sections.flatMap((section) => section.paragraphs).join(" ");

    expect(indexHtml).not.toMatch(/googletagmanager|google-analytics|gtag\(|connect\.facebook|fbq\(|clarity\.ms|hotjar|posthog/i);
    expect(indexHtml.match(/<script[^>]*\ssrc="https?:\/\//g) ?? []).toHaveLength(0);
    expect(privacyText).toMatch(/does not use analytics services, tracking pixels/i);
    expect(privacyText).not.toMatch(/Google Analytics/i);
  });

  it("keeps ordinary indexing open while disallowing the documented AI crawler inventory", () => {
    const indexHtml = readFileSync("index.html", "utf8");
    const robots = readFileSync("public/robots.txt", "utf8");

    expect(indexHtml).toContain('name="robots" content="index, follow, noimageai, max-image-preview:large"');
    expect(robots).toMatch(/User-agent: \*\nAllow: \/\nDisallow: \/artworks\/\nDisallow: \/audio\//);
    expect(robots).toContain("Sitemap: https://expectedend.co/sitemap.xml");
    for (const crawler of REPRESENTATIVE_AI_CRAWLERS) {
      expect(robots).toMatch(new RegExp(`User-agent: ${crawler}\\n(?:User-agent: [^\\n]+\\n)*Disallow: /`, "i"));
    }
  });

  it("publishes a closed AI-use policy without pretending the declaration enforces access", () => {
    const aiPolicy = readFileSync("public/ai.txt", "utf8");
    const normalizedAiPolicy = aiPolicy.replace(/^# ?/gm, "").replace(/\s+/g, " ");
    const runbook = readFileSync(AI_CRAWLER_RUNBOOK_PATH, "utf8");

    expect(aiPolicy).toContain("# Policy: NO AUTOMATED AI USE");
    expect(normalizedAiPolicy).toMatch(/does not authorize automated AI search, agent access, crawling, training/i);
    expect(normalizedAiPolicy).toMatch(/does not enforce access/i);
    expect(normalizedAiPolicy).not.toMatch(/public text.+may be.+read and cited/i);
    expect(runbook).toMatch(/Search, Agent, and Training/i);
    expect(runbook).toMatch(/WAF rule order/i);
    expect(runbook).toMatch(/AI Labyrinth/i);
    expect(runbook).toMatch(/false positive/i);
    expect(runbook).toMatch(/rollback/i);
    expect(runbook).toMatch(/quarterly/i);
    expect(runbook).toMatch(/cannot make public content secret/i);
  });
});

describe.skipIf(process.env.RELEASE_CHECK !== "1")("public-content release gate", () => {
  it("requires explicit owner approval before production release", () => {
    expect(CONTACT_HREF).toBe("/about#contact");
    expect(PUBLIC_CONTENT_APPROVED).toBe(true);
  });
});
