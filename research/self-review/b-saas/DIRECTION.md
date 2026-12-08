# Direction: Fairword (self-review brief B, a fictional product)

<!-- Test brief for PLAN.md phase 9. Fairword is invented for this review. The page claims no users,
     customers, numbers or results; every figure on it is an example input the visitor can change. -->

## The product
- **What it does, for whom:** invoicing for freelance translators. It turns the word-count analysis from a CAT tool (Trados, memoQ, Phrase) into an invoice that prices each match band at the translator's own rate.
- **The visitor's job on this page:** check that it prices fuzzy matches, repetitions and minimum fees the way they do, then join the waitlist.
- **Register per surface:** product page, restrained throughout. The hero is the product, not a picture of it.
- **Success looks like:** a translator changes a number in the hero and sees the invoice answer within 10 seconds of arriving, and reaches the waitlist in one action.

## The world
- **Character (three words):** fair, exacting, unhurried. A competitor selling "fast invoicing for freelancers" could not use "fair" or "unhurried".
- **World:** a translator's desk late in a job: the analysis report printed beside the invoice, figures checked with a highlighter.
- **Material:** paper and ink. Hairline rules, tabular figures and a highlighter stroke. No 3D.
- **Light:** flat daylight. No shadows except one level for the floating product panel.
- **Camera:** none. The page is read straight on, like a document.
- **Atmosphere:** none.
- **World and theme:** follows the toggle. There is no stage: every surface is a reading surface.
- **Sound:** none. Invoicing is done at a desk, often while a client call is open.

## The system
- **Palette:** glacier-navy-lemon. Light (default): 60% #C9DCE8 glacier field, 30% #14213D navy (ink and product chrome), 10% accent #F4E04D lemon (the highlighter, and the primary action's fill). Dark: the `--alt` block, a navy field with glacier ink.
- **Temperature rule:** cool page + warm accent.
- **Accent rule:** lemon is under 3:1 on the glacier field, so it is a fill behind navy text, never a line or text colour on the field. Focus uses `--focus` (navy in light).
- **Type:** display Newsreader 400 (opsz 72) · text Hanken Grotesk · mono IBM Plex Mono for figures, from the newsreader-hanken pairing: trustworthy and calm, with the literary voice translators work in.
- **Style base:** saas.
- **Motion register:** precise family (out-quart), small and medium durations only. Motion appears only when a number changes: the changed line gets a highlighter sweep.

## The moments
- **Signature moment (one):** the analysis becomes the invoice. Edit the words in any match band, or the weight you charge for it, and the line and total update at once, with the highlighter passing over what changed. It is the product's real pricing logic, running in the browser.
- **Effects per scene:** hero → no catalog effect; the product's own state change does the job (explain) · features → none · waitlist → none.
- **Loader as scene one:** no loader. There is nothing to load.

## Declared choices
- none

## We will not
- invent users, customers, testimonials, ratings or a logo wall
- show exchange rates as if they were live: conversion uses a rate the translator enters, and says so
- use a gradient blob, icon feature cards or a centered hero
- let lemon carry meaning on its own: every highlighted figure is also the figure that changed, named in the status text

## Assets
- **Needed:** none. The product UI is built in HTML and works.
- **Procedural stand-ins in use:** none.

## Budgets
- **3D:** none.
- **Load:** one HTML file, under 60 KB before fonts; LCP ≤ 1.5 s on fast 4G; no JS framework.
