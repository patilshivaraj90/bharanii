import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact us",
  description:
    "Questions, bulk orders or gifting? Send Bharanii a message and we will get back quickly.",
};

export default function ContactPage() {
  return (
    <section>
      <span className="eyebrow">Contact us</span>
      <h2 className="pf">
        Let&apos;s <span className="gt">talk</span> food
      </h2>
      <div className="cgrid">
        <div>
          <p className="lead">
            Questions, bulk orders or gifting? Send us a message and we&apos;ll
            get back quickly.
          </p>
          <br />
          <div className="ci">
            <span className="ic">📍</span>
            <div>
              <b>Visit us</b>
              <p>Hubballi, Karnataka, India</p>
            </div>
          </div>
          <div className="ci">
            <span className="ic">📞</span>
            <div>
              <b>Call / WhatsApp</b>
              <p>+91 95380 10770</p>
            </div>
          </div>
          <div className="ci">
            <span className="ic">✉️</span>
            <div>
              <b>Email</b>
              <p>hello@bharanii.in</p>
            </div>
          </div>
          <div className="ci">
            <span className="ic">🕘</span>
            <div>
              <b>Hours</b>
              <p>Mon – Sat, 9 am – 7 pm</p>
            </div>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
