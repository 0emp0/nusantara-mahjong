import Link from "next/link";
import { SITE } from "@/lib/site";
import { Brand } from "./Brand";
import { Year } from "./Year";

const COLS = [
  {
    title: "Shop",
    links: [
      { href: "/shop/nusantara-set", label: "The Nusantara Set" },
      { href: "/shop/custom-set", label: "The Custom Set" },
      { href: "/shop/spare-tiles", label: "Spare tiles" },
      { href: "/shop", label: "All products" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/tiles", label: "The tiles" },
      { href: "/custom", label: "Custom tiles" },
      { href: "/story", label: "The story" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/shipping-returns", label: "Shipping & returns" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  const { email, whatsapp, instagram } = SITE.contact;
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Brand />
          <p>Mahjong tiles drawn from the Indonesian archipelago.</p>
          <ul className="footer-contact">
            {whatsapp && (
              <li>
                <a href={`https://wa.me/${whatsapp}`}>WhatsApp</a>
              </li>
            )}
            {email && (
              <li>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            )}
            {instagram && (
              <li>
                <a href={`https://instagram.com/${instagram}`}>@{instagram}</a>
              </li>
            )}
          </ul>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} className="footer-col" aria-label={c.title}>
            <p className="footer-title">{c.title}</p>
            <ul>
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="footer-small">
        © <Year /> {SITE.brand}. All tile artwork shown is from the set.
      </p>
    </footer>
  );
}
