import Link from "next/link";
import { SITE } from "@/lib/site";

export function BrandMark({ className = "brand-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 40" aria-hidden="true">
      <path d="M5 0h22l5 5v30l-5 5H5l-5-5V5z" fill="currentColor" />
      <rect x="4" y="4" width="24" height="32" rx="3" fill="none" stroke="#b48a4a" strokeWidth="1.4" />
      <circle cx="16" cy="20" r="6" fill="#b3322b" />
      <circle cx="16" cy="20" r="2.4" fill="#f3e8d0" />
    </svg>
  );
}

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="brand" href="/" aria-label={`${SITE.brand}, home`} onClick={onClick}>
      <BrandMark />
      <span className="brand-word">
        {SITE.shortBrand}
        <small>Mahjong</small>
      </span>
    </Link>
  );
}
