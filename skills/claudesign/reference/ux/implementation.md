# UX implementation framework

How an evidence record becomes shipped behavior. Every UX decision follows the same path:

**guideline (record ID) → pattern → component contract → code → test**

- *Guideline*: the record in `knowledge/` that says what must be true and why.
- *Pattern*: the known solution (skip link, live region, labelled menu button).
- *Contract*: what the component promises in every state and for every input. Written before code.
- *Code*: the smallest implementation that keeps the contract, starting from native HTML.
- *Test*: the check from the record's "How to evaluate" line, run in the browser.

`build` applies this file before any visual work. `ux` checks a finished page against it.

---

## 1. The UX skeleton comes first

Before tokens, type or 3D, write the page as semantic HTML that works with no CSS and no JS. Everything
later is enhancement. This one step satisfies most of the accessibility floor and guarantees that content
isn't locked in canvas or behind scripts (`UX-A11Y-005`, `UX-MOT-009`).

```html
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <a href="/" aria-label="Brand, home">Brand</a>
    <nav aria-label="Main">
      <ul><li><a href="/work/" aria-current="page">Work</a></li><li><a href="/studio/">Studio</a></li><li><a href="/contact/">Contact</a></li></ul>
    </nav>
  </header>
  <main id="main">
    <section id="intro" aria-labelledby="intro-h"><h1 id="intro-h">What this is, for whom</h1><p>Plain subline.</p><a href="/contact/">Book a call</a></section>
    <section id="chapter-1" aria-labelledby="c1-h"><h2 id="c1-h">Chapter one</h2>…</section>
  </main>
  <footer>…</footer>
</body>
```

Checks before moving on: one `<h1>`; headings in order; every chapter has an `id` (deep links); every
action is an `<a href>` or `<button>`; the page reads as a complete document in reader mode.

**Enhancement rule:** start states for animation are applied by a class that JS sets
(`document.documentElement.classList.add('js')`), so if JS fails, everything is visible.

```css
.js [data-reveal]:not(.is-in) { opacity: 0; transform: translateY(16px); }
@media (prefers-reduced-motion: reduce) { .js [data-reveal]:not(.is-in) { transform: none; } }
```

## 2. State inventory

Every component that shows data or responds to actions has its states designed, not discovered in
production. Fill this table per component in the build notes.

| State | Must show | Record |
|---|---|---|
| Empty (first use) | why it's empty, what belongs here, one action | `UX-USE-009` |
| Empty (no results) | the query or filter, a way to widen it | `UX-USE-009` |
| Loading < 1 s | nothing (no flash) | `UX-USE-001` |
| Loading 1 to 10 s | skeleton (page/list) or spinner (module), after a ~300 ms delay | `UX-USE-002` |
| Loading > 10 s | percent done + estimate, other work possible | `UX-USE-002` |
| Partial | what loaded, what didn't, retry for the rest | `UX-USE-005` |
| Error | what happened, how to fix, input preserved | `UX-USE-005`, `UX-COPY-007` |
| Success | local confirmation, announced to AT | `UX-INT-006`, `UX-A11Y-008` |
| Offline / degraded | static tier, plain explanation | `UX-COPY-007` |
| Disabled | visibly unavailable, reason given nearby | `UX-INT-002` |

## 3. Feedback latency rules

| Event | Budget | Implementation |
|---|---|---|
| Hover, press, focus visual change | ≤ 100 ms | CSS transitions ≤ 100 ms on color/transform; no JS in the path |
| Action acknowledged (button pressed) | ≤ 100 ms | pressed/busy state on the trigger immediately |
| Hover-revealed panel opens | 300 to 500 ms dwell, or click | intent timer + click/keyboard path (`UX-INT-003`) |
| Result of a fast action | ≤ 1 s | optimistic UI where safe |
| Anything longer | indicator per §2 | never a frozen screen |
| Input during a scene transition | never blocked | transitions are interruptible; clicks queue or cancel the transition |

## 4. Component contracts

Each contract lists what the component guarantees. If a design can't keep a line, change the design.

**Button**: native `<button>` · visible label or accessible name containing the visible text (`UX-A11Y-010`) ·
five states (`UX-INT-002`) · ≥ 24×24 hit area, 44×44 for touch (`UX-RSP-003`) · busy state if the action
takes > 100 ms · label names the result (`UX-COPY-004`).

**Link**: `<a href>` with a real URL (opens in new tab, copyable) · differs from text by more than color
(`UX-A11Y-004`) · descriptive text (`UX-COPY-004`) · pointer cursor.

**Main navigation**: visible links on large screens (`UX-IA-004`) · current page marked with
`aria-current` and a non-color cue (`UX-IA-005`) · labelled "Menu" button below the breakpoint, with
`aria-expanded` and `aria-controls` · Esc closes the open menu and returns focus · hover panels follow
`UX-INT-003`.

**Dialog**: `<dialog>` opened with `showModal()` · title as accessible name · Esc and a visible Close ·
focus returns to the trigger · never on page load except legally required consent (`UX-INT-005`).

**Form field**: visible `<label for>` (`UX-COPY-006`) · correct `type`, `inputmode`, `autocomplete` · hint
linked with `aria-describedby` · validation on blur, not per keystroke · error beside the field with
`aria-invalid` and a fix (`UX-USE-005`) · paste allowed (`UX-A11Y-009`).

**Drag gallery / orbit viewer**: buttons for previous/next or rotate/zoom (`UX-INT-007`) · arrow keys
when focused · a hint at first view that disappears on first use (`UX-COPY-008`) · items reachable as
links in the DOM.

**Canvas object (clickable 3D)**: a DOM `<button>` or `<a>` per object, positioned over the object or in a
list, focusable in a logical order · focus moves the camera to the object · pointer cursor over the hit area
· visible cue before hover (`UX-INT-001`).

**Toggle (sound, motion, theme)**: `<button aria-pressed>` with a visible text state ("Sound: off") ·
persists in `localStorage` · keyboard operable · always in the same place (`UX-A11Y-011`, `UX-MOT-006`).

**Carousel / marquee**: no auto-advance; if required, pause on hover and focus plus a visible pause button
(`UX-MOT-005`) · items reachable without waiting.

**Loader**: real progress (`UX-USE-003`) · text content and nav available while 3D loads · announced
sparingly to AT · skippable or brief on repeat visits.

## 5. Navigation patterns

| Situation | Pattern | Record |
|---|---|---|
| ≤ 7 top sections, desktop | visible header links | `UX-IA-004` |
| Many sections | header links for top tasks + "More" | `UX-IA-004` |
| Small screens | labelled "Menu" button, full-screen or drawer panel | `UX-RSP-002` |
| Deep hierarchy | breadcrumbs + local navigation | `UX-IA-007`, `UX-IA-005` |
| Large content set | visible search box | `UX-IA-009` |
| Long single page | chapter index + progress + hash URLs | §8 below |
| Overlays that look like pages | history entry so Back closes them | `UX-USE-004` |

## 6. Forms

Single column, labels above, related fields grouped with `<fieldset>`/`<legend>`, optional or required marked
consistently, primary button named by its result, no reset button, inline validation after the field is
completed, errors beside fields and summarized at the top only *in addition*, input preserved on every error,
`autocomplete` tokens on every personal field, redundant entry avoided. Records: `UX-USE-005`, `UX-USE-006`,
`UX-USE-008`, `UX-COPY-006`, `UX-A11Y-009`.

## 7. The input matrix

Every interaction on the page gets a row; every cell must have an answer. Fill it for the core path at least.

| Interaction | Mouse | Touch | Keyboard | Screen reader | Reduced motion |
|---|---|---|---|---|---|
| Navigate sections | links | links | Tab/Enter | landmarks, headings, links | instant scroll |
| Reveal on hover | hover after dwell | shown by default or tap | focus reveals | content in DOM | no animation |
| Drag gallery | drag + buttons | swipe + buttons | arrows | list of links | no inertia |
| 3D object select | click | tap | Tab to DOM proxy, Enter | proxy's name and description | camera cuts instead of flies |
| Scroll scene | wheel/trackpad | native touch scroll | Space, Page Down, arrows | DOM text of each beat | reduced tier (static frames) |
| Sound | toggle | toggle | toggle | toggle with state | unaffected (opt-in) |

Use pointer events; detect hover capability with `(hover: hover) and (pointer: fine)`, never by width
(`UX-RSP-004`).

---

## Cinematic UX

Cinematic sites trade some convention for story. These rules keep the trade fair: the story is
optional, the content isn't. Every rule cites the record that justifies it.

### Gate and entry (`UX-IA-010`, `UX-INT-005`, `UX-A11Y-011`)
- All text content is in the DOM at load. The gate covers it visually; it doesn't replace it.
- The gate action is a `<button>`. Hold-to-enter also accepts click, Enter and Space.
- Sound is a choice at the gate, two equal buttons ("Enter with sound" / "Enter without sound"), default
  silent.
- "Skip intro" is visible within 1 s, and deep links (`/#chapter-3`) bypass the gate.
- The gate appears once per session, not on every page.

### Loader (`UX-USE-001`, `UX-USE-002`, `UX-USE-003`)
- Progress is real (LoadingManager or bytes), damped, never moving backward, no minimum duration.
- The hero loads first; later scenes stream while earlier ones play.
- Navigation and text are usable before the canvas is ready; if the scene fails, the static tier shows with a
  one-line explanation (`UX-COPY-007`).

### Wayfinding in long scroll stories (`UX-IA-005`, `UX-MOT-003`, `UX-USE-004`)
- A chapter index (visible or one click away) lists every beat by name and jumps to it.
- A progress indicator shows position and length (a thin bar or "03 / 07").
- Each chapter has an `id`; the hash updates with `history.replaceState` as chapters change, so a reload
  or a shared link returns to the same place without flooding history.
- Pinned sequences stay within the scroll-length budget (`cinematic/scroll-physics.md`); key facts also
  appear outside the pinned scene.
- Scroll direction never changes without a visible cue; on mobile, pinned horizontal sequences become
  vertical stacks.
- Native scroll stays the source of truth: smooth-scroll libraries interpolate, they don't hijack (Lenis
  with `lerp` ≈ 0.1, `syncTouch: false`, anchors enabled). Keyboard scrolling works.

```js
// update the hash as chapters enter, without adding history entries
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) history.replaceState(null, '', '#' + e.target.id);
}), { rootMargin: '-50% 0px -50% 0px' });
document.querySelectorAll('main > section[id]').forEach(s => io.observe(s));
```

### Text in and around 3D (`UX-A11Y-005`, `UX-A11Y-002`, `UX-VIS-005`)
- WebGL-rendered type has a DOM twin (the real heading); the canvas copy is `aria-hidden`.
- Text over a moving scene is checked on its worst frame; add a scrim or move the text to calm space.
- The first viewport states what the site is in plain words, even if the headline is poetic.

### Motion (`UX-MOT-001`…`UX-MOT-009`)
- Each animation has a written job in the choreography sheet.
- Full / reduced / static tiers. Reduced keeps content and composition, swaps flights for cuts, freezes drift.
- A visible motion toggle exists for people without the OS setting.
- No flashes above 3/s; no camera roll; a stable frame in full-field moves.
- Nothing that moves for more than 5 s lacks a pause.

### Pointer and cursor (`UX-INT-008`, `UX-RSP-004`)
- The native cursor stays visible; any follower is decorative, fast and `pointer-events: none`.
- Hover reveals exist on touch as default-visible content.

### Exits (`UX-USE-004`)
- Back closes overlays and project views; Esc closes anything fullscreen.
- A persistent, small menu control reaches the site map from every scene.

### Performance as UX (`UX-USE-001`, `UX-RSP-001`)
- The page responds to input within 100 ms during loading (no long main-thread tasks from decoding;
  decoders run in workers).
- Offscreen canvases pause (IntersectionObserver), and `visibilitychange` pauses sound and the render loop.
- Mobile gets the mobile budget, or the static tier.

---

## Pre-ship checklist

| Check | Records |
|---|---|
| Skeleton works with no CSS/JS; headings, landmarks, skip link | `UX-A11Y-007`, `UX-A11Y-005` |
| Primary task completes by keyboard only | `UX-A11Y-001` |
| Every interactive element has five states and visible focus | `UX-INT-002`, `UX-A11Y-003` |
| Contrast passes on every surface and frame | `UX-A11Y-002`, `UX-VIS-007` |
| Targets ≥ 24 px, touch controls ≥ 44 px | `UX-A11Y-006`, `UX-RSP-003` |
| Navigation visible on desktop; current location marked | `UX-IA-004`, `UX-IA-005` |
| State inventory complete for every data component | §2 |
| Back and Esc behave as expected everywhere | `UX-USE-004` |
| Reduced-motion tier renders; no content stuck hidden | `UX-MOT-006`, `UX-MOT-009` |
| No autoplaying sound; toggle persists | `UX-A11Y-011` |
| Reflow at 320 px, no horizontal scroll | `UX-RSP-005` |
| First viewport says what, for whom, what next | `UX-VIS-005`, `UX-COPY-001` |
| Gates and loaders follow the cinematic rules | Cinematic UX above |
