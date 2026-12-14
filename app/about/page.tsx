import type { Metadata } from "next";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import Stats from "@/components/Stats";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Bharanii takes its name from the traditional earthen jar that keeps spices fresh. Made in small batches in Hubballi.",
};

export default function AboutPage() {
  return (
    <>
      <section>
        <div className="split">
          <div>
            <span className="eyebrow">About us</span>
            <h2 className="pf">
              A pot full of <span className="gt">tradition</span>
            </h2>
            <p className="lead">
              Bharanii takes its name from the traditional earthen jar (bharani)
              that has kept spices and pickles fresh in Indian homes for
              generations. We bring that same care to every product: grind fresh,
              pack fresh, deliver fresh.
            </p>
            <br />
            <p className="lead">
              What began in a home kitchen in Hubballi is now a small brand of
              spices, chutneys, bakes and chocolates, all made in small batches
              with ingredients we trust.
            </p>
          </div>
          <div className="pot">
            <Image
              src="/images/sc-group.jpg"
              alt="Bharanii spice collection"
              width={640}
              height={800}
              style={{ objectFit: "cover" }}
            />
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <span className="eyebrow">Our process</span>
        <h2 className="pf">
          From farm to <span className="gt">fresh jar</span>
        </h2>
        <div className="steps">
          <Reveal className="st">
            <h3>Source</h3>
            <p>Whole spices and ingredients picked from trusted farms.</p>
          </Reveal>
          <Reveal className="st">
            <h3>Dry &amp; roast</h3>
            <p>Sun-dried and gently roasted to unlock aroma.</p>
          </Reveal>
          <Reveal className="st">
            <h3>Grind &amp; craft</h3>
            <p>Stone-ground and cooked in small batches.</p>
          </Reveal>
          <Reveal className="st">
            <h3>Pack &amp; ship</h3>
            <p>Sealed fresh and dispatched within 24 hours.</p>
          </Reveal>
        </div>
      </section>

      <Stats
        words={[
          { value: "Fresh", label: "ground to order" },
          { value: "Pure", label: "no additives" },
          { value: "Local", label: "made in Karnataka" },
        ]}
      />
    </>
  );
}
