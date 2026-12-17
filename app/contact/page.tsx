import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Scene } from "@/components/Scene";
import { PageHero, Paper } from "@/components/ui";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about the Nusantara mahjong set, custom tiles or an order.",
};

export default function ContactPage() {
  const { email, whatsapp, instagram } = SITE.contact;
  return (
    <>
      <PageHero eyebrow="Contact" title={<>Say <em>halo.</em></>} sub="Questions about the set, a custom idea, or an order you’ve placed. We usually reply by WhatsApp or email." />
      <Paper>
        <div className="contact">
          <ContactForm />
          <aside className="contact-side">
            <Scene id="name" />
            <dl className="contact-list">
              {whatsapp && (
                <div>
                  <dt>WhatsApp</dt>
                  <dd>
                    <a href={`https://wa.me/${whatsapp}`}>+{whatsapp}</a>
                  </dd>
                </div>
              )}
              {email && (
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${email}`}>{email}</a>
                  </dd>
                </div>
              )}
              {instagram && (
                <div>
                  <dt>Instagram</dt>
                  <dd>
                    <a href={`https://instagram.com/${instagram}`}>@{instagram}</a>
                  </dd>
                </div>
              )}
            </dl>
          </aside>
        </div>
      </Paper>
    </>
  );
}
