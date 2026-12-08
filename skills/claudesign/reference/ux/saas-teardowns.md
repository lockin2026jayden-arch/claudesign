# SaaS live references

Five product sites observed for the UX patterns they get right, each mapped to evidence records.

**Method and limits.** Homepages only, captured 2026-12-08 in headful Chrome at 1440×900 with
`research/capture.mjs`: a load frame, a hero frame and four wheel-scroll depths, plus a DOM probe (fonts,
computed heading styles, globals, canvases, a `prefers-reduced-motion` rule search in CSS). No tasks were
performed beyond scrolling, no keyboard or screen-reader pass was run, and mobile wasn't captured. Treat
these as observed patterns, not as audited exemplars. Sites change; re-run `claudesign.mjs teardown <url>`
before relying on a detail.

---

## linear.app
**Measured:** field `#08090A`, text `#F7F8F8`; Inter Variable + Berkeley Mono; h1 64px / weight 510 /
tracking −1.408px; no canvas; `prefers-reduced-motion` rule present in CSS; system cursor.

| Pattern observed | Why it works | Record |
|---|---|---|
| Header shows six text links (Product, Resources, Customers, Pricing, Now, Contact) plus Log in and a Sign up pill; it stays fixed while scrolling | Visible scope of the site and access from anywhere | `UX-IA-004`, `UX-RSP-006` |
| Hero: one-line value statement, one plain subline, then the product UI itself | States what and for whom in the first screen; the product is the proof | `UX-VIS-005`, `UX-COPY-001`, `UX-PSY-001` |
| Feature sections: heading left, explanation right, a "Learn more →" link | Layer-cake scanning: headings carry the message | `UX-VIS-002` |
| Changelog section with dated entries | Visible system status at the company level; recency builds trust | `UX-USE-003` (status), `UX-COPY-002` |
| Off-white on near-black instead of pure white on black | Dark brand without maximum-contrast glare | `UX-VIS-008` |
| Reduced-motion CSS present | Honors the OS setting | `UX-MOT-006` |

**Borrow:** the restraint. One accent behavior, light headline weight with tight tracking, product as hero.
**Don't copy blindly:** Inter works here because it's tuned (weight 510, negative tracking) and declared;
Claudesign never picks it by default (`data/fonts.json`). "Learn more" links rely on the heading beside them
for meaning (`UX-COPY-004`); give them descriptive accessible names.

## stripe.com
**Measured:** Söhne (variable) + Source Code Pro; h1 48px / weight 300 / tracking −0.96px; three.js r178
running on a WebGL2 canvas (the hero gradient); link color `rgb(83, 58, 253)`; no reduced-motion rule found
in CSS (JS-side handling wasn't visible to the probe).

| Pattern observed | Why it works | Record |
|---|---|---|
| Header with dropdown sections (Products, Solutions, Developers, Resources) and a direct Pricing link; Sign in and Contact sales as distinct actions | Top tasks visible; pricing one click away | `UX-IA-004`, `UX-IA-006` |
| Headline as a short claim followed by its elaboration in a lighter tone | Inverted pyramid inside the headline | `UX-COPY-001` |
| Two CTAs with clear priority: filled "Get started", outlined "Sign up with Google" | One primary action; the secondary removes a step | `UX-VIS-003`, `UX-PSY-001` |
| Customer logo row directly under the hero | Social proof at the point of doubt, without a modal or carousel | `UX-VIS-005` |
| Stats row (135+, $1.9T, 99.999%, 200M+) each with a plain label | Real, specific, labelled numbers support the claim (earned, not decorative) | `UX-COPY-002` |
| Cookie banner bottom-right, non-modal, "Accept all" and "Reject all" as equal choices | Doesn't block the page; the privacy choice is as easy as the other | `UX-INT-005`, `UX-PSY-008` |

**Borrow:** WebGL as atmosphere behind a fully DOM page; the claim-then-elaboration headline; labelled stats.
**Don't copy blindly:** the purple-to-orange gradient is Stripe's own brand asset, a declared choice, not a
pattern to reuse. A stats row is only earned with real, sourced numbers (house rule: never invent data).

## apple.com
**Measured:** SF Pro Display / Text; three `<video>` elements; no canvas; no
reduced-motion rule in CSS, but the `<html>` element carries a `no-reduced-motion` class set by script,
which means the setting is read in JS.

| Pattern observed | Why it works | Record |
|---|---|---|
| Visible global nav with every product line and search, on a dark bar | Full scope visible on desktop | `UX-IA-004`, `UX-IA-009` |
| A pause control (‖) on the animated hero tile | Moving content can be paused | `UX-MOT-005` |
| Region banner (detected locale, a select and "Continue") at the very top, dismissible | Helps without blocking; non-modal | `UX-INT-005` |
| Product tiles: name, one-line benefit, then "Learn more" and "Buy" as a consistent pair | Same two actions everywhere: learn once, use everywhere | `UX-USE-010` |
| Large sitemap footer grouped by audience and task | A recovery route from any page; consistent help location | `UX-IA-005`, `UX-A11Y-009` (consistent help) |
| Reduced motion read in script (class on `<html>`) | Motion tier switched globally | `UX-MOT-006` |

**Borrow:** pause controls on anything that moves; consistent action pairs; the footer as a full map.
**Note:** NN/g's scrolljacking article uses Apple's product pages (Apple Watch Ultra) as the example of a
scroll sequence that earns its place by mapping features to the device. That's a product page, not the
homepage captured here.

## figma.com
**Measured:** figmaSans (custom variable; the face loads at weight 320, the computed h1 weight is 400) + figmaMono;
h1 64px / tracking −1.25px; a body
paragraph at weight 330; one hidden WebGL2 canvas; `prefers-reduced-motion` rule present in CSS.

| Pattern observed | Why it works | Record |
|---|---|---|
| Header: dropdowns, Pricing, Log in, Contact sales, and one high-contrast "Get started for free" | One primary action, clearly ranked | `UX-VIS-003` |
| Hero: plain headline plus two CTAs (filled "Get started", outlined "Contact sales") | Two audiences (self-serve, sales) each get a path | `UX-IA-006` |
| Section intro as a heading plus a one-sentence subline before the visuals | Layer-cake scanning; plain language | `UX-VIS-002`, `UX-COPY-003` |
| Cookie notice states that only essential cookies are on by default, with "Allow all" and "Do not allow" as equal buttons and a close | Privacy-preserving default, honest copy, non-blocking | `UX-PSY-008`, `UX-INT-005` |
| Grid of real work made in the product with labels ("UI Kits →", "Websites →") | Recognition over recall; content as navigation | `UX-PSY-002`, `UX-COPY-004` |
| Reduced-motion CSS present | Honors the setting | `UX-MOT-006` |

**Borrow:** light display weights (320 to 400 at 64px) with negative tracking; equal-weight consent choices.
**Watch:** a bottom-left cookie card sits over content; check that focused elements are never hidden
under it (`UX-A11Y-007`, SC 2.4.11).

## wisprflow.ai
**Measured:** field `rgb(255, 255, 235)` (cream), text `#1A1A1A`; EB Garamond (with italic) for display,
Figtree for UI and body, JetBrains Mono; h1 96px / weight 400 / tracking −2.88px; GSAP 3.15 with
ScrollTrigger; one WebGL canvas; `prefers-reduced-motion` rule present in CSS.

| Pattern observed | Why it works | Record |
|---|---|---|
| Announcement as a slim text bar with a link ("now available on iPhone. Try for free >"), not an animated banner | News without banner-blindness styling | `UX-VIS-006` |
| Floating pill nav with a segmented Dictation/Notetaker switch, plus Business, Pricing, Lab and the CTA | Product lines one click apart; pricing visible | `UX-IA-004` |
| Expressive headline ("Don't type, just speak.") with a plain subline stating the product and a platform line ("Available on Mac, Windows, iPhone, and Android") | Poetic and specific at once: the subline does the explaining | `UX-COPY-001`, `UX-VIS-005` |
| Product demo inside the hero showing a real state change (a "Saved name" confirmation) | Shows the feedback loop of the product itself | `UX-INT-006` |
| A side-by-side comparison (Keyboard 45 wpm vs Flow 220 wpm) | A concrete, labelled comparison instead of an adjective | `UX-COPY-002` |
| A pinned scroll sequence with a chapter list ("Speak naturally / Edits as you speak / Use it anywhere") marking the current step | Progress and position inside a scroll story | `UX-IA-005`, `implementation.md#cinematic-ux` |
| Privacy settings card with "More information", "Deny" and "Accept All" | Choice offered, deny available | `UX-PSY-008` |

**Borrow:** the chapter list as wayfinding inside a pinned sequence; the poetic-headline-plus-plain-subline
pairing.
**Don't copy blindly:** cream field with an italic serif is close to what Claudesign calls the "Claude
default" look; here it is the brand's declared identity. Copy the structure, not the look. The 4× and wpm
figures are the company's own claims; on your site, use only numbers you can source.

---

## Patterns shared by all five
1. **Visible navigation with pricing one click away** (`UX-IA-004`): none hides its main navigation on desktop.
2. **The first screen says what it is in plain words** (`UX-VIS-005`, `UX-COPY-001`), even when the headline is
   expressive (Wispr).
3. **One primary action per view**, visually ranked above a secondary one (`UX-VIS-003`).
4. **Light display weights with negative tracking** (Stripe 300, Figma 320 to 400, Linear 510; tracking about
   −0.02em). Hierarchy comes from size and space, not from 800-weight type.
5. **No custom cursor, no scroll hijacking on the homepage** (`UX-INT-008`, `UX-MOT-003`). Wispr is the only
   one with a pinned scroll sequence, and it shows position within it.
6. **Consent as a non-modal choice** with a refusal button on the same level as acceptance (`UX-PSY-008`).
7. **Three of five ship a reduced-motion rule in CSS**, and Apple reads the setting in script (`UX-MOT-006`).
