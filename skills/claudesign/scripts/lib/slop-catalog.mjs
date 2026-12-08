// Render reference/unslop/catalog.md from data/slop-rules.json. The JSON is the source; `index` writes this
// file and tests/detect.test.mjs checks it is current.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CATALOG_PATH = path.join(ROOT, 'reference', 'unslop', 'catalog.md');

const INTRO = {
  "SYS": "Slop in the system is the absence of decisions: values typed where they are used, one radius for everything, a new curve per component. Fix it once in tokens and every page gets better.",
  "VIS": "Details are where a template shows through: emoji standing in for icons, gradient text, stacked glass, glowing letters. Each is cheap to add and signals that nobody chose.",
  "TYPE": "Type carries the voice before anyone reads a word. A reflex font, too many families or text too small to read are the most common ways a page loses that voice.",
  "COLOR": "Color slop is either the borrowed gradient or no leader at all. The palettes in data/palettes.json follow 60/30/10 so the accent can point at something.",
  "LAYOUT": "Layout slop is the default skeleton: centered hero, three equal cards, centered everything. Composition starts from what matters most on this page.",
  "MOTION": "Motion is slop when it has no job, takes reading or scrolling away from people, or ignores reduced motion. The floor's motion rules apply in every register.",
  "COPY": "Copy slop says nothing specific: hype words, shouted buttons, invented proof, vague links. Real nouns and real numbers, or none.",
  "IMG": "Imagery slop is undirected: random placeholders, images with no text alternative, pictures that fit any product.",
  "QUAL": "General quality covers the structure everything else rests on: language, viewport, zoom, focus, headings, landmarks, real buttons. Most are errors because they break access.",
  "SITE": "Whole-site patterns appear only when several choices combine. This includes Claude's own default look, which is fine when chosen and slop when reached for.",
  "CINE": "Cinematic slop is the 3D version of the template: effects at full strength everywhere, controls left on, frames rendered for nobody, sound nobody asked for."
};

const HEAD = "# Slop catalog\n\nEvery rule Claudesign checks, by category. Rule wording here mirrors `data/slop-rules.json`, which is the\nsource; `tests/detect.test.mjs` fails if an id is missing from either. The taxonomy shape (ten categories,\nthree detection tiers) follows impeccable.style/slop; the rules themselves are Claudesign's own, written\nagainst its palettes, styles and effects. The cinematic category is new.\n\n**Read every rule through [earned-vs-reflex.md](earned-vs-reflex.md).** A pattern listed here is slop when\nit is a reflex. When it serves the direction's signature or a UX job, is built to its recipe, has its\nfallback and appears once, it is a choice: declare it in `DIRECTION.md` and `detect` reports it as declared.\n\n## How to read a rule\n- **Tier:** `static` is found in source by `claudesign.mjs detect`. `browser` is measured by\n  `claudesign.mjs audit` in a real browser. `review` needs judgment: walk those by eye.\n- **Severity:** `error` breaks the floor (access or function); fix before shipping. `warn` is likely\n  slop; fix unless declared. `info` is worth a look and often fine.\n- **Fix pass:** where the fix belongs in the ordered passes of [fixes.md](fixes.md).\n- **Declare with:** words that, in the part of a `Declared choices` line before its colon, mark the\n  pattern as chosen. The exact value found (for example a font name) also works.\n- **Evidence:** UX records in `reference/ux/knowledge/`.\n\nStatic detection reads source loosely, without a full parser. Treat a finding as a prompt to look, and\nsay what static checks can't see (`UX-EVAL-008`).\n";

export function renderCatalog(data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'slop-rules.json'), 'utf8'))) {
  const out = [HEAD];
  for (const [code, name] of Object.entries(data.categories)) {
    out.push(`\n## ${name}\n\n${INTRO[code]}\n`);
    for (const r of data.rules.filter((x) => x.category === code)) {
      let meta = `\`${r.tier}\` · \`${r.severity}\` · fix pass: ${r.pass}`;
      if (r.ux.length) meta += ' · evidence: ' + r.ux.map((u) => `\`${u}\``).join(', ');
      out.push(`### ${r.id} · ${r.title}\n${meta}  \n**Why:** ${r.why}  \n**Fix:** ${r.fix}` + (r.declare.length ? `  \n**Declare with:** ${r.declare.join(', ')}` : '') + '\n');
    }
  }
  return out.join('\n').trimEnd() + '\n';
}
