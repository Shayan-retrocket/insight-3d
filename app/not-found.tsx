import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="not-found">
      <div className="not-found-architecture" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className="eyebrow">404 · Beyond the plan</p>
      <h1>This room does not exist.</h1>
      <p>The address may have moved, or the door was never drawn.</p>
      <Link className="button primary" href="/">
        <ArrowLeft size={18} /> Return home
      </Link>
    </div>
  );
}
