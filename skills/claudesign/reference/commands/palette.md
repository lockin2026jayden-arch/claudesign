# palette: apply or build a palette

Read [craft/03-color.md](../craft/03-color.md) for the theory. This playbook is the procedure.

1. **Pick.** `claudesign.mjs palette --list` shows the 18 named palettes with mood and temperature.
   Choose by the direction's world, not by preference. For a custom palette, write it in the same
   JSON shape as `data/palettes.json`.
2. **Assign roles by area: 60 / 30 / 10.**
   - 60%, the **field**: page background and large surfaces.
   - 30%, the **structure**: text, secondary surfaces, illustration, the 3D set.
   - 10%, the **accent**: the primary action, the one number that matters, the signature moment's light.
   Area means rendered pixels, including WebGL. A full-screen 3D scene in the accent color breaks the rule.
3. **Temperature.** A warm field takes a cool accent and a cool field takes a warm accent. The palette's
   `temperature` field says which it is. A sudden contrasting accent is what brings a calm page alive.
   Use it once or twice per viewport.
4. **Check contrast.** `claudesign.mjs palette <name>` prints every text/background pair with its WCAG
   2.x ratio and APCA Lc. Body text needs 4.5:1, so use the palette's `ink` or `paper` derivatives where
   the raw roles fail. The palette file already provides checked text colors per field.
5. **Extend.** Build tints and shades in OKLCH (keep the hue, step the lightness), never by mixing with grey.
   Semantic colors (success, warning, danger) are drawn from or tuned toward the palette so they belong.
6. **Dark mode.** Use the palette's `dark` mapping. Never invert: lower the field's lightness, desaturate
   large surfaces slightly, and keep the accent's hue but raise its lightness for contrast.
7. **3D.** Lights and materials take palette colors through the tokens. Remember that tone mapping shifts
   hues, so check rendered pixels with an eyedropper on a screenshot, not the input values.
8. **Export.** `claudesign.mjs palette <name> --tokens css|tailwind|json` writes the tokens.
