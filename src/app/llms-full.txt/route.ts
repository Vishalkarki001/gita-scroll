import { getChapterShloks, getChapters, speakerName } from "@/lib/gita";
import { gitaChapterPath, gitaVersePath } from "@/lib/paths";
import { absolute } from "@/lib/seo";
import { CONTENT_UPDATED } from "@/lib/site";

/**
 * /llms-full.txt — the whole library as one plain-text file for AI assistants (llmstxt.org): every
 * verse with its Sanskrit, transliteration, meaning, lesson and page address, so an answer can quote
 * the right verse and link to it. English; the Hindi pages live under /hi/.
 */
export function GET() {
  const out = [
    "# Gita Scroll — the complete Bhagavad Gita with meaning",
    "",
    "> All 18 chapters and 701 verse pages (700 verses, plus Arjun's question counted as 13.1), each with the Sanskrit, a Roman transliteration, a simple English meaning and a one-line lesson.",
    "",
    "Sanskrit text and transliteration: public domain. Meanings and lessons: written for Gita Scroll in plain language, not copied from any published translation.",
    `Last updated: ${CONTENT_UPDATED}. Hindi version of every page: add /hi before the path.`,
    "",
  ];
  for (const c of getChapters("en")) {
    const shloks = getChapterShloks(c.number, "en");
    out.push(`## Chapter ${c.number}: ${c.title} (${c.name})`, "", `${absolute(gitaChapterPath(c.number, "en"))}`, "", c.about, `Verses: ${shloks.length}`, "");
    for (const s of shloks) {
      out.push(
        `### Bhagavad Gita ${s.id}`,
        absolute(gitaVersePath(s, "en")),
        `Spoken by: ${speakerName(s.speaker, "en")}`,
        `Sanskrit: ${s.sanskrit.join(" / ")}`,
        `Transliteration: ${s.transliteration.join(" / ")}`,
        `Meaning: ${s.meaning}`,
        `Lesson: ${s.lesson}`,
        "",
      );
    }
  }
  return new Response(out.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
