# 02 · Information architecture and wayfinding

**Research question:** How do people predict where things live, and how do they find their way back?

Information architecture (IA) is the structure: what content exists, how it is grouped and what it is
called. Navigation is the UI that exposes that structure. They fail differently. A beautiful menu on a bad
IA still sends people to the wrong place, and a good IA hidden behind an icon is never discovered.
Cinematic sites often have tiny IAs (five pages) but unusual navigation, so wayfinding inside one long
page (chapters, progress, deep links) matters as much as the site map.

---

### UX-IA-001 · Design the structure before the screens, and keep the two separate
- Principle: IA is the information backbone of the site. Navigation is the set of UI elements that let
  people reach it. The IA is documented in spreadsheets and diagrams, not in comps or prototypes.
- User problem: When structure is invented while drawing screens, labels and groupings follow the visual
  layout (what fits in a row of five) instead of what people look for.
- Why it works: Separating them lets you test the structure on its own (`UX-IA-003`) and then choose the
  navigation pattern that best exposes it.
- Implementation: Before visual work, write a content inventory and a site map (`DIRECTION.md` or a
  sitemap file): every page, its parent, its label, and the top tasks it serves. For a one-page cinematic
  site, the "pages" are chapters; list them the same way, each with an anchor ID.
- Effective examples: NN/g notes that the IA doesn't need to be final before wireframing, but a first pass
  is needed to understand the volume and complexity of the content.
- Mistakes / anti-patterns: Labels chosen to sound clever ("Universe", "Manifesto", "Lab") with no
  inventory behind them. Navigation designed as a visual element first.
- When it does not apply: Single-purpose pages with one task (a waitlist page) still need an inventory, but
  it is a few lines long.
- How to evaluate: Check that a sitemap exists and that every nav label maps to one node. Pass: yes, with
  no orphan pages.
- Sources: https://www.nngroup.com/articles/ia-vs-navigation/
- Confidence: established

### UX-IA-002 · Group and label content the way people already think about it
- Principle: Card sorting reveals people's mental models of a topic: participants group topics into piles
  and name the piles. The result shows which groupings and labels make sense to them.
- User problem: Org-chart structures ("Solutions", "Platform", "Resources") and internal jargon leave people
  guessing which bucket holds what they want.
- Why it works: Categories that match people's own groupings are predicted correctly, so the first click is
  right more often.
- Implementation: Run an open card sort (people create and name groups) to discover the structure, or a
  closed sort (people sort into given groups) to check one. NN/g recommends 30 to 50 cards to avoid fatigue.
  Use participants' own words for labels when they agree.
- Effective examples: Navigation whose top labels are nouns people use for their own goals ("Pricing",
  "Docs", "Customers") rather than internal team names.
- Mistakes / anti-patterns: One "Resources" bucket holding everything that didn't fit elsewhere. Labels
  that only make sense after reading the page.
- When it does not apply: Very small sites (under about 10 pages) where the structure is obvious; a quick
  label check with a few people is enough.
- How to evaluate: Card sort agreement on groupings, then a tree test (`UX-IA-003`). An agent can't run a
  card sort; it can only flag labels that are jargon or ambiguous and recommend the study.
- Sources: https://www.nngroup.com/articles/card-sorting-definition/
- Confidence: established

### UX-IA-003 · Test the tree without the design
- Principle: Tree testing evaluates a hierarchy on its own: participants see only the category tree (as
  expandable text) and are asked where they would look for specific items.
- User problem: Usability tests of a finished design can't separate IA problems from visual or content
  problems, so structural errors survive into launch.
- Why it works: With visual design removed, a failure points directly at the label or grouping. It also
  lets teams compare several IA options cheaply, before design or code exists.
- Implementation: Write tasks from real top tasks, phrased without the label words ("Where would you find
  how much the team plan costs?" not "Find Pricing"). Measure success rate and whether people went straight
  to the answer or backtracked.
- Effective examples: Comparing two candidate trees for the same content before committing to a menu design.
- Mistakes / anti-patterns: Tasks that repeat the target label. Testing only the tree you already like.
- When it does not apply: Single-page sites, where there's no tree. Test chapter labels with a first-click
  question instead.
- How to evaluate: Quantitative tree test with a testing tool, which reports success per task. NN/g notes
  qualitative tree tests are not suitable for statistics. Agents can't run these with real people; the
  report says so.
- Sources: https://www.nngroup.com/articles/tree-testing/
- Confidence: established

### UX-IA-004 · Persistent visible navigation earns its space on large screens
- Principle: Navigation that is visible is used more and finds more content than navigation hidden behind a
  menu icon. In NN/g's quantitative study of hidden versus visible navigation, discoverability was cut
  almost in half when navigation was hidden, task time was longer and perceived difficulty increased. The
  harm was larger on desktop than on phones.
- User problem: Hamburger menus on desktop (often a mobile pattern carried over by responsive design) hide
  the site's structure, so people don't learn what exists.
- Why it works: Visible links show the scope of the site and act as information scent on every page
  (`UX-IA-006`). A hidden menu must be opened before it can help, and many people never open it.
- Implementation: On widths where the items fit, show the main sections as links in the header. Keep it to
  the top tasks (roughly 4 to 7 items). On small screens, a menu button is acceptable, labelled "Menu" with
  the icon. A combo pattern (top 2 to 3 links visible, rest in "More") works between the two.
- Effective examples: linear.app and stripe.com show their top-level sections as text links across the
  header on desktop. NN/g's anti-example: the Metropolitan Opera's desktop site hid navigation behind a
  hamburger despite ample space.
- Mistakes / anti-patterns: Icon-only hamburger on a 1440px screen. Navigation placed over a rotating
  background carousel where it is barely visible.
- When it does not apply: Immersive one-screen experiences where the experience *is* the content (a 3D
  configurator), provided a labelled menu control stays visible and a skip link reaches the content.
- How to evaluate: Check at 1280px+: are the main sections visible without opening anything? Pass: yes, or
  a documented exception in `DIRECTION.md` with a labelled menu button.
- Sources: https://www.nngroup.com/articles/hamburger-menus/ ;
  https://www.nngroup.com/articles/menu-design/ ;
  https://www.nngroup.com/articles/mobile-first-not-mobile-only/
- Confidence: established

### UX-IA-005 · Always show people where they are
- Principle: Navigation exists partly to orient people: which section am I in, and what is near me?
- User problem: Without a current-location cue, people arriving from search or a shared link can't tell
  where they are or what else exists. In a long scroll story, they can't tell how far along they are.
- Why it works: A visible "you are here" lets people build a map of the site and recover from wrong turns.
- Implementation: Mark the current section in the main nav (`aria-current="page"` plus a visible
  style that isn't color alone). Use local navigation (siblings of the current page) for deep sections.
  For long single pages: a chapter index or progress indicator with the current chapter marked, and anchor
  IDs that update the URL (see `implementation.md#cinematic-ux`).
- Effective examples: NN/g's menu checklist puts "communicate the current location" among its core
  guidelines. Docs sites with a highlighted page in a sidebar plus an "On this page" list.
- Mistakes / anti-patterns: Current-state styling only by color. A scroll story with no indication of
  length.
- When it does not apply: One-screen pages.
- How to evaluate: Land on a deep page via its URL. Pass: within five seconds a tester (or a walkthrough)
  can say which section it belongs to and how to get to its siblings.
- Sources: https://www.nngroup.com/articles/menu-design/ ;
  https://www.nngroup.com/articles/local-navigation/
- Confidence: established

### UX-IA-006 · Labels must carry information scent
- Principle: Information scent is people's estimate of what they will find behind a link, built from the
  label, the context around it, and what they already know. People follow the strongest scent.
- User problem: Vague or clever labels ("Discover", "Our world", "Explore more") give no scent, so people
  guess, backtrack or give up. Labels with words the audience doesn't know fail even when accurate.
- Why it works: Foraging theory: people weigh expected value against cost, and labels are how they estimate
  value from a distance.
- Implementation: Use specific nouns and verbs that name the destination ("Pricing", "See the API
  reference", "Book a demo"). Start labels with the distinguishing word. Use the audience's vocabulary.
  Keep the destination page's heading consistent with the label that led there.
- Effective examples: Link labels that match the destination page title.
- Mistakes / anti-patterns: "Learn more" repeated across a page. A menu label that changes meaning between
  pages. Clickbait labels, which NN/g notes stop working once people learn they don't deliver.
- When it does not apply: Brand naming of a single flagship section can be evocative if it is paired with
  a descriptive subtitle.
- How to evaluate: List every nav and CTA label out of context. Pass: each predicts its destination; a
  tester can say what the page will contain.
- Sources: https://www.nngroup.com/articles/information-scent/ ;
  https://www.nngroup.com/articles/writing-links/
- Confidence: established

### UX-IA-007 · Breadcrumbs add to navigation; they don't replace it
- Principle: Breadcrumbs show the current page's place in the hierarchy (home > parent > current) and
  support wayfinding, especially for people who arrive deep in the site.
- User problem: Without them, people landing from search can't move up a level. With badly built ones
  (tiny, wrapping, current page styled as a link) they confuse.
- Why it works: The trail shows the structure in one line and gives a one-click route up.
- Implementation: Place below the global navigation. Reflect the hierarchy, not the visit history. The
  current page is the last item and is not a link (style it differently). On mobile, keep the trail short
  (show the parent only) instead of tiny text or wrapping lines.
  ```html
  <nav aria-label="Breadcrumb"><ol>
    <li><a href="/">Home</a></li><li><a href="/work/">Work</a></li>
    <li><span aria-current="page">Igloo case study</span></li>
  </ol></nav>
  ```
- Effective examples: NN/g shows REI's trail in the typical position below the global navigation.
- Mistakes / anti-patterns: Breadcrumbs as the only navigation. History-based trails. The current item
  styled exactly like the links.
- When it does not apply: Flat sites with one level, and one-page cinematic sites.
- How to evaluate: Check the markup and test on mobile. Pass: current page not linked and marked
  `aria-current`, no wrapping at 375px.
- Sources: https://www.nngroup.com/articles/breadcrumbs/
- Confidence: established

### UX-IA-008 · Balance breadth and depth
- Principle: The same content can be organized flat (many items per level, few levels) or deep (few items
  per level, many levels). Both have costs: flat menus get long and hard to scan, while deep ones hide
  content behind many clicks, and each click is another chance to choose wrong.
- User problem: Very deep structures bury content. Very flat ones overwhelm the top level.
- Why it works: Each level is a decision that needs good scent. Fewer levels means fewer decisions, but
  only if each level stays scannable.
- Implementation: Prefer broader, shallower trees when the categories are distinct and well labelled.
  Add depth when a level would otherwise mix unrelated items. Visualize the tree to check the shape.
- Effective examples: Docs with clear top categories and pages at most two or three levels deep.
- Mistakes / anti-patterns: Category pages that contain one item. Mega menus with 60 undifferentiated
  links.
- When it does not apply: Tiny sites.
- How to evaluate: Tree test (`UX-IA-003`), plus counting clicks to each top task. Pass: top tasks reachable
  in a direct path with good success.
- Sources: https://www.nngroup.com/articles/flat-vs-deep-hierarchy/
- Confidence: established

### UX-IA-009 · Search is a box, not a link, once content is large
- Principle: On sites with a lot of content, many people go straight to search, and they look for "the
  little box where I can type".
- User problem: Search hidden behind an icon or a link to a search page is missed or adds a step.
- Why it works: NN/g reports that when the useit.com homepage swapped a search link for a search box, search
  use rose by 91%. That's a single-site observation from the early web, but the convention it describes
  still holds.
- Implementation: A visible input at the top of the page (right side is conventional, left works almost as
  well), wide enough for a typical query. Keep advanced search out of the way. Integrate search and
  navigation (results that show where an item lives).
- Effective examples: Docs sites with a search field and a keyboard shortcut (`/` or `⌘K`) shown inside it.
- Mistakes / anti-patterns: A magnifier icon that opens a full-screen overlay with no visible field on large
  screens. A narrow field that scrolls the query.
- When it does not apply: Small marketing sites and cinematic one-pagers where search would find little.
- How to evaluate: Count content pages; if large, check search visibility at desktop width. Pass: visible
  input on large screens.
- Sources: https://www.nngroup.com/articles/search-visible-and-simple/
- Confidence: established

### UX-IA-010 · Gates and loaders must not wall off the content
- Principle: A gate (click to enter, hold to enter, choose sound) or a loader is part of the navigation.
  Content behind it must stay reachable by everyone, including keyboard users, screen-reader users and
  crawlers.
- User problem: Six of the nine cinematic reference sites gate their content. A hold-to-enter gate with no
  keyboard equivalent, or a canvas-only experience with no DOM content, locks people out entirely.
- Why it works: The gate becomes a one-time ritual for those who enjoy it, and a skip for those who don't.
- Implementation: (1) The page's text content is in the DOM from the start (headings and copy exist even
  when visually hidden behind the gate). (2) The gate's action is a real `<button>` (Enter and Space work;
  hold-to-enter also accepts a click or key). (3) A visible "Skip intro" appears within one second.
  (4) Deep links skip the gate. (5) Reduced motion skips or shortens the gate animation.
- Effective examples: Primland offers explicit "with sound / without sound" choices as buttons at its gate.
- Mistakes / anti-patterns: A loader that waits for every asset before revealing any content. Hold-only
  gates. Gates that reappear on every page of the site.
- When it does not apply: Never fully; even art pieces need a keyboard route through.
- How to evaluate: Tab from page load and press Enter; load a deep link; run with reduced motion and with
  JS disabled. Pass: content reachable in all four, and `audit` finds headings in the DOM at load.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html ;
  https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html ;
  Claudesign teardown of nine cinematic sites (research/capture.mjs, 2026-12-08)
- Confidence: established (keyboard and bypass requirements); the gate pattern itself is practitioner consensus
