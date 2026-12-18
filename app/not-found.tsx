import Link from "next/link";
import { Scene } from "@/components/Scene";

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="not-found-scene">
        <Scene id="scatter" eager />
      </div>
      <div className="dark-card">
        <p className="eyebrow eyebrow-light">404</p>
        <h1>This tile went under the sofa.</h1>
        <p className="split-text">The page you were looking for isn’t here. Try one of these instead.</p>
        <div className="hero-cta">
          <Link className="btn" href="/">
            Home
          </Link>
          <Link className="btn btn-ghost-light" href="/tiles">
            The tiles <span aria-hidden="true">→</span>
          </Link>
          <Link className="btn btn-ghost-light" href="/shop">
            Shop <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
