# Build progress (for resuming after context resets)

Plan: PLAN.md. Commit after each phase. Node: export PATH="$HOME/.local/node/bin:$PATH".
Browser verification: headful Chrome via playwright-core in the session scratchpad (the in-app pane reports document.hidden).
Research captures: research/teardowns-2026-12-08/ (gitignored), capture script research/capture.mjs.

## Phases
- [x] 1 Scaffold: manifests, SKILL.md, floor.md, 12 command playbooks, templates, effect _template
- [x] 2 Data: palettes.json, fonts.json, easings.json + palette script + tests
- [x] 3 Craft (15) + cinematic (10) references
- [x] 4 UX module (knowledge 10 domains, 88 records; implementation, evaluation, saas-teardowns, README). ux-evidence.json is built by the index script in phase 7
- [ ] 5 Effects (30) + styles (6) + effects.json
- [ ] 6 Unslop catalog, earned-vs-reflex, fixes, slop-rules.json, detect + tests
- [ ] 7 Scripts: audit, teardown, search, budget, index, CLI
- [ ] 8 Templates (single-file, r3f) + examples gallery, visual review
- [ ] 9 Self-review on two briefs
- [ ] 10 README, CONTRIBUTING, CHANGELOG
