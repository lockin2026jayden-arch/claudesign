#!/usr/bin/env node
// Claudesign CLI. Node 18+. Each verb lives in ./lib/<verb>.mjs and exports run(args) -> exit code.

const VERBS = {
  palette: 'Roles, checked contrast, OKLCH ramps and tokens for a named palette',
  search: 'Search effects, UX evidence, fonts, palettes and slop rules',
  detect: 'Static slop detection over source files (CI-friendly exit code)',
  audit: 'Measured browser checks at three viewports + reduced motion (needs playwright-core)',
  teardown: 'Capture and probe a reference site (needs playwright-core)',
  budget: 'Inspect GLB/glTF and texture files against a 3D budget',
  index: 'Rebuild data/*.json from the markdown sources and validate schemas',
};

const [verb, ...args] = process.argv.slice(2);

if (!verb || verb === 'help' || verb === '--help' || !VERBS[verb]) {
  if (verb && !VERBS[verb] && verb !== 'help' && verb !== '--help') console.error(`Unknown verb: ${verb}\n`);
  console.log('Usage: claudesign <verb> [args]\n');
  for (const [v, d] of Object.entries(VERBS)) console.log(`  ${v.padEnd(9)} ${d}`);
  process.exit(verb && !VERBS[verb] && verb !== 'help' && verb !== '--help' ? 1 : 0);
}

const mod = await import(`./lib/${verb}.mjs`);
const code = await mod.run(args);
process.exit(typeof code === 'number' ? code : 0);
