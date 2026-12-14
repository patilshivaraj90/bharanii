import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import ShowcaseStage from "@/components/ShowcaseStage";
import Reveal from "@/components/Reveal";
import Stats from "@/components/Stats";
import { getProducts } from "@/lib/db";

// Serve a cached page. It is rebuilt in the background every minute.
export const revalidate = 60;

export default async function HomePage() {
  const products = await getProducts();

  return (
    <>
      <Hero />
      <Marquee />

      <section style={{ paddingBottom: 26 }}>
        <span className="eyebrow">Showcase</span>
        <h2 className="pf" style={{ margin: 0 }}>
          Pick your <span className="gt">favourite</span>
        </h2>
      </section>
      <ShowcaseStage products={products} />

      <section style={{ paddingTop: 0 }}>
        <span className="eyebrow">Why Bharanii</span>
        <h2 className="pf">
          Made the <span className="gt">slow</span> way
        </h2>
        <div className="feat">
          <Reveal className="fc">
            <div className="ic">🪨</div>
            <h3>Freshly ground</h3>
            <p>
              Whole spices are ground in small batches so the aroma reaches your
              kitchen.
            </p>
          </Reveal>
          <Reveal className="fc">
            <div className="ic">🌿</div>
            <h3>100% natural</h3>
            <p>
              No artificial colours, flavours or preservatives. Just honest
              ingredients.
            </p>
          </Reveal>
          <Reveal className="fc">
            <div className="ic">🏺</div>
            <h3>Handmade in batches</h3>
            <p>Chutneys, bakes and chocolates made fresh and packed with care.</p>
          </Reveal>
        </div>
      </section>

      <Stats
        items={[
          { value: 40, label: "whole spices sourced" },
          { value: 100, label: "% natural ingredients" },
          { value: 5000, label: "happy kitchens" },
          { value: 24, label: "hours oven to dispatch" },
        ]}
      />
    </>
  );
}
