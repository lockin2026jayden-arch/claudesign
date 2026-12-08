# 06 · UX and interaction design (summary)

The full UX module lives in `reference/ux/`. It covers the evidence base, implementation framework and
evaluation framework. This file is the short version that design reviews score against, with record IDs to
follow for depth.

## The non-negotiables
1. **The primary task is obvious and completable** without the effects (UX-IA, UX-USE records).
2. **Every interactive thing looks interactive and answers when used.** Affordance, signifier and feedback
   within 100ms (UX-IXD records).
3. **People always know where they are** and how to get back: wayfinding, current location, escape routes
   (UX-IA records).
4. **Errors are prevented first and recoverable second,** with messages that say what happened and how
   to fix it (UX-USE records).
5. **Every input works:** mouse, touch, keyboard, screen reader, and reduced motion (UX-RESP, UX-A11Y records).
6. **Motion has a job:** orient, show cause and effect, show state, or delight once. Motion that
   blocks reading or input fails (UX-MOT records).
7. **Words do the work:** labels say what happens, not what the designer wanted to say (UX-COPY records).

## Interaction patterns for cinematic sites
- **Gates** (hold to enter, draw a gesture, choose audio): keep them short (< 3 s), provide a keyboard
  equivalent and a visible skip, and never hide content from crawlers or assistive tech behind them.
- **Custom cursors:** they must not lag (render the cursor on the compositor; never update via React
  state), must keep the system cursor available for text selection and form fields, and are hidden on
  touch devices.
- **Scroll-driven sequences:** show progress, allow skipping, and keep keyboard scrolling working.
- **Drag to explore:** provide a non-drag path (buttons, arrow keys) for the same content.
- **Hover reveals:** never put essential information behind hover only. Touch devices have no hover.

## Evaluate
- [ ] The primary task completes with JavaScript disabled or with effects off.
- [ ] Every interactive element has hover, focus, active and disabled states.
- [ ] Feedback arrives within 100ms for direct manipulation.
- [ ] Every gesture or hover interaction has a keyboard and touch equivalent.
- [ ] The visitor can always tell where they are and how to leave.
