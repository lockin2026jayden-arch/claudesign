# Changelog

All notable changes to Claudesign. Versions follow [Semantic Versioning](https://semver.org). Keep
`skills/claudesign/SKILL.md`, `.claude-plugin/plugin.json` and `package.json` in sync.

## Unreleased

## 0.1.0

First release.

- **Skill:** the Claude Code plugin and the standalone `skills/claudesign/` folder. The router exposes
  13 commands across 12 playbooks. The `effect` and `transition` commands share a playbook.
- **Craft and cinematic references:** the 15 design criteria as working knowledge, and 10 files on loaders,
  camera, scroll, hover physics, materials and light, atmosphere, sound, assets, 3D composition and the
  reference sites studied.
- **Effects:** 30 records (10 site, 4 type, 8 transition, 8 component), each written from a demo that was
  run in headful Chrome, with a fallback ladder, a reduced-motion tier and an accessibility section.
  Three use a lighter technique than the plan named, and say so in the record: click-momentum uses a
  custom solver rather than Rapier, particle-disintegration a vertex shader rather than GPGPU, and
  liquid-cursor-reveal a 2D mask rather than a fluid simulation.
- **Styles, palettes and type:** 6 styles, 18 palettes with 60/30/10 roles and checked contrast, 24 font
  pairings over 49 families, and easing families with matching CSS and GSAP curves.
- **UX module:** 88 evidence records over 10 domains, each citing the pages it was written from, plus
  implementation and evaluation frameworks and five SaaS teardowns.
- **Unslop:** 82 rules (54 static, 11 browser, 17 review), the earned-versus-reflex test, declared choices
  in `DIRECTION.md`, and ordered fix passes.
- **CLI** (`skills/claudesign/scripts/claudesign.mjs`, Node 18+, with Playwright and Chrome for browser verbs):
  palette, search, detect, audit, teardown, budget, index. `audit` measures contrast (including text over
  canvas), targets, focus visibility and focus ring contrast, headings, landmarks, CLS, LCP, long tasks,
  frame time, WebGL draw calls, rendering while offscreen, content hidden at rest, the reduced-motion tier,
  reflow at 320px and console errors.
- **Templates:** a single-file cinematic page (loader, hero, three scroll beats; full, reduced and static
  tiers) and React Three Fiber pieces for the Next.js App Router.
- **Examples:** a gallery of the 30 demos with thumbnails, one animated GIF per effect in the README,
  and `tools/gallery-media.mjs` to regenerate the media.
- **Self-review:** two fictional briefs built and scored with the skill's own `evaluate`
  (`research/self-review/`). The gaps they exposed were fixed in the skill, not only in the pages.
