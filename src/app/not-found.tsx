import Link from "next/link";

export default function NotFound() {
  return <div className="site-shell">
    <main className="site-width missing-page">
      <p className="eyebrow">SMRBRUH / 404</p>
      <h1>That page wandered off.</h1>
      <p>There’s still work, research and a whale here.</p>
      <Link href="/" prefetch={false}>Back home</Link>
    </main>
  </div>;
}
