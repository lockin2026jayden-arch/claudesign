# UX module

UX is not a layer you add after the visuals. Claudesign builds the UX skeleton first (semantic HTML that
works with no CSS and no JS), and the evaluation gives UX a veto: any P0 UX finding fails the page
whatever its visual score. A cinematic site that people can't navigate, read or leave is broken, however
beautiful it is.

The module has three parts. Read them in this order when you work on a page.

| Part | File | Answers |
|---|---|---|
| Knowledge base | `knowledge/01…10-*.md` | What is true about people and interfaces, with evidence and sources |
| Implementation framework | `implementation.md` | How a guideline becomes a component contract, code and a test |
| Evaluation framework | `evaluation.md` | How to check it: which method answers which question, and what an agent can't check alone |
| Live references | `saas-teardowns.md` | What linear.app, stripe.com, apple.com, figma.com and wisprflow.ai get right, mapped to record IDs |

## The ten domains

| # | Domain | Prefix | Research question |
|---|---|---|---|
| 01 | [User psychology](knowledge/01-user-psychology.md) | `UX-PSY` | What limits of attention, memory and perception should every layout respect? |
| 02 | [Information architecture](knowledge/02-information-architecture.md) | `UX-IA` | How do people predict where things live, and how do they find their way back? |
| 03 | [Interaction design](knowledge/03-interaction-design.md) | `UX-INT` | How does someone know what is interactive, what it will do, and that it did it? |
| 04 | [Usability](knowledge/04-usability.md) | `UX-USE` | How do we keep people informed, in control and out of errors? |
| 05 | [Visual communication](knowledge/05-visual-communication.md) | `UX-VIS` | How do people actually look at a page, and how does layout steer that? |
| 06 | [Responsive and input](knowledge/06-responsive.md) | `UX-RSP` | What changes when the screen shrinks and the pointer becomes a finger? |
| 07 | [Accessibility](knowledge/07-accessibility.md) | `UX-A11Y` | Who is locked out by this design, and what is the minimum that lets them in? |
| 08 | [Motion UX](knowledge/08-motion-ux.md) | `UX-MOT` | When does motion help someone understand, and when does it cost them? |
| 09 | [Content and microcopy](knowledge/09-content-microcopy.md) | `UX-COPY` | How do people read on screens, and how should words be shaped for that? |
| 10 | [Evaluation](knowledge/10-evaluation.md) | `UX-EVAL` | How do we know a design works, and how sure can we be? |

## Record format

Every guideline is one evidence record, in this fixed format, so `claudesign.mjs index` can parse it into
`data/ux-evidence.json` and other playbooks can cite it by ID:

```
### UX-IA-004 · Short claim, stated as a rule
- Principle:               the underlying UX principle
- User problem:            what goes wrong for people without it
- Why it works:            psychological or practical reasoning
- Implementation:          the recommended pattern, with code where useful
- Effective examples:      named and observed, or a described pattern when nothing was observed
- Mistakes / anti-patterns:
- When it does not apply:
- How to evaluate:         method + metric + pass threshold
- Sources:                 URL(s) actually opened
- Confidence:              established | emerging | practitioner consensus
```

### Confidence levels
- **established**: backed by a standard (WCAG success criterion) or by repeated published research (NN/g
  studies, HIG or Material guidance that rests on research).
- **emerging**: published findings exist but are recent, narrow, or conflict with each other.
- **practitioner consensus**: widely practised and reasoned, but we didn't find a primary source we could
  open. Treat it as a strong default, not as evidence.

### Sourcing rule
A record cites only pages that were opened while writing it. Numbers in records come from those pages,
quoted with their context (who measured what, and when). No invented statistics. If a figure is old
(Nielsen's response-time limits date from 1968 to 1993 research), the record says so and explains why it
still holds.

## Severity, used everywhere
Findings use Nielsen's 0 to 4 severity scale (see `UX-EVAL-003`), mapped to Claudesign's priorities:

| Nielsen | Claudesign | Meaning | Effect on the report |
|---|---|---|---|
| 4 catastrophe | **P0** | Blocks a task or excludes a group of people (keyboard trap, no way past a gate, unreadable text, autoplaying sound with no stop) | Page fails, whatever its score |
| 3 major | **P1** | Causes errors or real delay for many people | Must fix before ship |
| 2 minor | **P2** | Friction, recoverable | Fix in this pass if cheap |
| 1 cosmetic | **P3** | Noticed, harmless | Log it |

## How the playbooks use this module
- `ux` runs the checks in `implementation.md` against a page and fixes in this order: structure and
  wayfinding → states and feedback → forms and errors → input and responsive → accessibility → motion.
- `build` writes the UX skeleton from `implementation.md` before any visual work.
- `evaluate` scores the UX half from `evaluation.md` and cites record IDs for every finding.
- `claudesign.mjs search "<query>" --domain ux` finds records by keyword.
