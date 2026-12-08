# Direction: Neap (self-review brief A, a fictional product)

<!-- Test brief for PLAN.md phase 9. Neap is invented for this review; nothing on the page claims real users,
     numbers or results. -->

## The product
- **What it does, for whom:** an open-source library that predicts tide heights from harmonic constituents, for developers building sailing, fishing and coastal apps.
- **The visitor's job on this page:** understand what it computes, see the API, and get to the install command or the docs.
- **Register per surface:** launch page: cinematic hero and story · install and API sections: product.
- **Success looks like:** a first-time visitor reaches the install command in one scroll or one click, with or without the 3D.

## The world
- **Character (three words):** nocturnal, tidal, exact.
- **World:** a harbour at night, at the foot of a tide gauge post.
- **Material:** still black water, a painted timber gauge with cream marks, a coral datum band.
- **Light:** a low moon, camera-right, cold and soft; no other light source.
- **Camera:** 50mm, eye height just above the water; slow rises and pull-backs, never orbits.
- **Atmosphere:** sea mist (fog matched to the field), no grain.
- **Sound:** none. The page is read at a desk; water sound would be decoration.

## The system
- **Palette:** navy-cream-coral: 60% #12223F (night water and sky), 30% #F2EADB (moon, gauge marks, text), 10% accent #FF6F59 (datum band, the primary action)
- **Temperature rule:** cool page + warm accent.
- **Type:** display Gambetta 400 · text Switzer · mono Geist Mono (tide times and code), from the gambetta-switzer pairing: measured and literate, like an almanac.
- **Style base:** editorial with a cinematic hero.
- **Motion register:** glacial family (out-expo, in-out-expo), durations medium, large, cinematic. Things move like water: slowly, then settle.

## The moments
- **Signature moment (one):** as you scroll, the moon climbs and the water rises up the gauge; the page reads as the tide coming in. It is the thing the library computes, shown.
- **Effects per scene:** hero → none (a still harbour) · story → camera beats on the gauge (choreograph) · API → none.
- **Loader as scene one:** the full-tier loader from the template; the count stands in for the tide height until the hero is ready.

## Declared choices
- none

## We will not
- orbit the camera or spin the gauge
- show tide numbers that are not computed: every figure on the page is labelled example output
- add a second moving effect to the hero

## Assets
- **Needed:** none beyond procedural geometry for this review.
- **Procedural stand-ins in use:** the gauge post, the water plane, the moon and its glade. A real launch would want a modelled gauge and a water shader.

## Budgets
- **3D:** ≤ 10 draw calls, ≤ 50k triangles, no textures over 512, render on demand.
- **Load:** hero readable at first paint; 3D ready in ≤ 2.5 s on fast 4G.
