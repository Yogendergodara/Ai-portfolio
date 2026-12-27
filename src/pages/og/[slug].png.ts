// Share images (LLD §9, DESIGN's dark theme), 1200 × 630, one for the home page and one per case study. Drawn at build
// time: satori lays the text out as SVG paths and sharp turns that into a PNG. Nothing here reaches the browser.
// The words and numbers are the ones on the pages themselves (content files and data/site.ts).
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import satori, { type Font } from "satori";
import sharp from "sharp";
import { proofStrip, site } from "../../data/site";

const colour = {
  bg: "#070b14",
  surface: "#0e1424",
  border: "#1e2840",
  text: "#e8ecf4",
  muted: "#9aa4b8",
  accent: "#22d3ee",
};
const gradient = "linear-gradient(90deg, #22d3ee 0%, #a78bfa 100%)";

// TTF files with every glyph the text needs (satori reads neither woff2 nor the site's latin subset, which has no →).
const face = async (name: string, path: string, weight: Font["weight"]): Promise<Font> => ({
  name,
  weight,
  data: await readFile(join(process.cwd(), "node_modules/@expo-google-fonts", path)),
});
const fonts = await Promise.all([
  face("Inter", "inter/400Regular/Inter_400Regular.ttf", 400),
  face("Inter", "inter/700Bold/Inter_700Bold.ttf", 700),
  face("Mono", "jetbrains-mono/500Medium/JetBrainsMono_500Medium.ttf", 500),
]);

type Node = { type: "div"; props: { style: object; children?: Node[] | string } };
const box = (style: object, children?: Node[] | string): Node => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children },
});

interface Card {
  kicker: string;
  title: string;
  line: string;
  figures: { value: string; label: string }[];
  /** Shown instead of figures when a project has no measured number. */
  tags?: string[];
  byline: string;
}

const draw = ({ kicker, title, line, figures, tags = [], byline }: Card) =>
  box(
    {
      flexDirection: "column",
      justifyContent: "space-between",
      width: "100%",
      height: "100%",
      boxSizing: "border-box",
      padding: "56px 64px",
      backgroundColor: colour.bg,
      color: colour.text,
      fontFamily: "Inter",
    },
    [
      box({ flexDirection: "column" }, [
        box({ width: 96, height: 8, borderRadius: 8, backgroundImage: gradient }),
        box({ marginTop: 28, fontFamily: "Mono", fontSize: 24, color: colour.muted }, kicker),
        box(
          {
            marginTop: 16,
            fontSize: title.length > 28 ? 54 : 72,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          },
          title,
        ),
        box({ marginTop: 20, fontSize: 32, lineHeight: 1.4, color: colour.muted }, line),
      ]),
      figures.length
        ? box(
            { gap: 20 },
            figures.map(({ value, label }) =>
              box(
                {
                  flexDirection: "column",
                  flex: 1,
                  padding: "20px 24px",
                  borderRadius: 16,
                  border: `1px solid ${colour.border}`,
                  backgroundColor: colour.surface,
                },
                [
                  box(
                    {
                      fontFamily: "Mono",
                      fontSize: value.length > 10 ? 30 : 40,
                      color: colour.accent,
                    },
                    value,
                  ),
                  box({ marginTop: 6, fontSize: 21, lineHeight: 1.35, color: colour.muted }, label),
                ],
              ),
            ),
          )
        : box(
            { flexWrap: "wrap", gap: 14 },
            tags.map((tag) =>
              box(
                {
                  padding: "12px 20px",
                  borderRadius: 12,
                  border: `1px solid ${colour.border}`,
                  backgroundColor: colour.surface,
                  fontFamily: "Mono",
                  fontSize: 24,
                },
                tag,
              ),
            ),
          ),
      box({ justifyContent: "space-between", fontFamily: "Mono", fontSize: 22 }, [
        box({ color: colour.text }, byline),
        box({ color: colour.accent }, new URL(site.url).host),
      ]),
    ],
  );

const home: Card = {
  kicker: site.status,
  title: site.name,
  line: site.title,
  figures: [...proofStrip],
  byline: "YG.",
};

const KIND = {
  hackathon: "Hackathon",
  personal: "Personal project",
  team: "Team project",
  work: "Work",
};

const caseStudy = ({ data }: CollectionEntry<"projects">): Card => ({
  kicker: [KIND[data.kind], data.event].filter(Boolean).join(" · "),
  title: data.title,
  line: data.tagline,
  figures: data.metrics.filter((m) => m.highlight),
  tags: data.stack.slice(0, 6),
  byline: data.kind === "team" ? `${site.name} · team project` : site.name,
});

export const getStaticPaths = (async () => [
  { params: { slug: "home" }, props: { card: home } },
  ...(await getCollection("projects")).map((project) => ({
    params: { slug: project.id },
    props: { card: caseStudy(project) },
  })),
]) satisfies GetStaticPaths;

export const GET: APIRoute<{ card: Card }> = async ({ props }) => {
  const svg = await satori(draw(props.card), { width: 1200, height: 630, fonts });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
