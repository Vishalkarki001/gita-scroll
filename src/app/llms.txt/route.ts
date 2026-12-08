import { getChapters, getMoods, getShlokById } from "@/lib/gita";
import { gitaChapterPath, gitaHubPath, gitaTopicPath, gitaVersePath } from "@/lib/paths";
import { absolute } from "@/lib/seo";

/** /llms.txt — a plain guide for AI assistants (llmstxt.org): what this site is and where the content lives. */
export function GET() {
  const famous = ["2.47", "2.20", "18.66", "4.7", "2.14", "6.5"].map((id) => getShlokById(id, "en")!);
  const body = [
    "# Gita Scroll",
    "",
    "> The complete Bhagavad Gita — 18 chapters, 700 verses (701 here: Arjun's question is counted as 13.1) — with the original Sanskrit, Roman transliteration, and a simple meaning and life lesson for every verse, in English and Hindi.",
    "",
    "Sanskrit text and transliteration: public domain (gita/gita). Meanings and lessons: written for Gita Scroll, not copied from any published translation.",
    "Every verse has its own page: /bhagavad-gita/chapter-{c}/verse-{v} (English) and /hi/bhagavad-gita/chapter-{c}/verse-{v} (Hindi).",
    "",
    "Full text of every verse with its meaning, in one file: " + absolute("/llms-full.txt"),
    "",
    "## Library",
    `- [All 18 chapters](${absolute(gitaHubPath("en"))}): summaries and links to every verse`,
    `- [सभी 18 अध्याय (Hindi)](${absolute(gitaHubPath("hi"))})`,
    "",
    "## Chapters",
    ...getChapters("en").map((c) => `- [Chapter ${c.number}: ${c.title} (${c.name})](${absolute(gitaChapterPath(c.number, "en"))}): ${c.about}`),
    "",
    "## Topics (verses for what you're going through)",
    ...getMoods("en").map((m) => `- [Bhagavad Gita for ${m.topic}](${absolute(gitaTopicPath(m.id, "en"))}): ${m.tagline}`),
    "",
    "## About",
    `- [About Gita Scroll](${absolute("/about")}): where the text comes from and how the meanings are written`,
    "",
    "## Well-known verses",
    ...famous.map((s) => `- [Bhagavad Gita ${s.id}](${absolute(gitaVersePath(s, "en"))}): ${s.lesson}`),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
