// The page is server-rendered HTML; the scene is an enhancement layered behind it (SceneGate).
// Section ids match the beat ids in components/scene/beats.ts: that is how scroll finds the camera moves.
import { SceneGate } from '../components/scene/SceneGate';
import { ThemeToggle } from '../components/ThemeToggle';

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SceneGate />

      <header className="site">
        <div className="wrap">
          <a className="brand" href="#main">Product (placeholder)</a>
          <nav aria-label="Main">
            <a className="btn" href="#beat-1">How it works</a>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero wrap">
          <p className="label">Category, placeholder</p>
          <h1>A headline in the product&apos;s own nouns</h1>
          <p className="lede muted">Placeholder: what it does, for whom, in one sentence a competitor could not use.</p>
          <div className="actions">
            {/* One action, one destination: both primary buttons point at the same real URL. */}
            <a className="btn btn-primary" href="#">Primary action, placeholder</a>
            <a className="btn" href="#beat-1">See how it works</a>
          </div>
        </section>

        <section className="beat wrap" id="beat-1">
          <div className="card">
            <p className="label">01 · Placeholder beat</p>
            <h2>The first thing worth showing</h2>
            <p className="muted">The camera moves on this beat to show it. One idea per beat; the DOM text says it, the scene shows it.</p>
          </div>
        </section>
        <section className="beat wrap text-right" id="beat-2">
          <div className="card">
            <p className="label">02 · Placeholder beat</p>
            <h2>A closer look at the detail</h2>
            <p className="muted">Placeholder copy. Real, sourced figures only; a number that isn&apos;t real is left out.</p>
          </div>
        </section>
        <section className="beat wrap" id="beat-3">
          <div className="card">
            <p className="label">03 · Placeholder beat</p>
            <h2>Pull back to the whole</h2>
            <p className="muted">The last beat returns to a wide shot, so the page ends where the story resolves.</p>
          </div>
        </section>

        <section className="end wrap" id="end">
          <h2>The ask, said plainly</h2>
          <p className="muted">Placeholder: what happens after the click, and what it costs.</p>
          <div><a className="btn btn-primary" href="#">Primary action, placeholder</a></div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span className="label">Product (placeholder)</span>
          <a className="label" href="#main">Back to top</a>
        </div>
      </footer>
    </>
  );
}
