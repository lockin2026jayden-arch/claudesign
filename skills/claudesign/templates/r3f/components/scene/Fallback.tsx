// Static tier: the same composition as the 3D hero, drawn flat. A server component, so it is in the HTML
// from the first byte: no-JS visitors, crawlers and machines without WebGL all get it.
// CSS hides it (before paint) when html[data-tier] is full or reduced. Redraw it when the subject changes.
export function Fallback() {
  return (
    <div className="poster" aria-hidden="true">
      <svg viewBox="0 0 900 640">
        <defs>
          <radialGradient id="poster-shadow" className="shadow">
            <stop offset="0" stopOpacity=".35" />
            <stop offset="1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="575" cy="560" rx="230" ry="38" fill="url(#poster-shadow)" />
        <circle className="sun" cx="700" cy="150" r="34" />
        <rect className="slab back" x="430" y="250" width="260" height="300" rx="22" transform="rotate(-14 560 400)" />
        <rect className="slab back" x="450" y="240" width="260" height="310" rx="22" transform="rotate(-6 580 395)" />
        <rect className="slab" x="470" y="230" width="260" height="320" rx="22" transform="rotate(3 600 390)" />
      </svg>
    </div>
  );
}
