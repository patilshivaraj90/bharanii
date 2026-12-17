import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import ShowcaseStage from "@/components/ShowcaseStage";
import Reveal from "@/components/Reveal";
import Stats from "@/components/Stats";
import ProductCard from "@/components/ProductCard";
import { CATEGORY_LABELS } from "@/lib/seed-data";
import { getProducts } from "@/lib/db";
import type { Category } from "@/lib/types";

// Serve a cached page. It is rebuilt in the background every minute.
export const revalidate = 60;

const BESTSELLERS = [
  "p-red-chilli-powder",
  "p-groundnut-chutney",
  "p-garam-masala",
  "p-dark-70-bar",
  "p-butter-croissant",
  "p-turmeric-powder",
  "p-jaggery-oat-cookies",
  "p-hazelnut-praline-box",
];

const CATEGORY_CARDS: {
  key: Category;
  emoji: string;
  desc: string;
  tint: string;
}[] = [
  {
    key: "spices",
    emoji: "🌶️",
    desc: "Stone-ground masalas and powders for daily cooking.",
    tint: "linear-gradient(135deg, #fbe9df, #f6cdbd)",
  },
  {
    key: "chutney",
    emoji: "🥜",
    desc: "Hand-ground chutneys with no preservatives.",
    tint: "linear-gradient(135deg, #eaf2dd, #d4e3bd)",
  },
  {
    key: "bakery",
    emoji: "🥐",
    desc: "Fresh-baked cookies, cakes and croissants.",
    tint: "linear-gradient(135deg, #f9edd4, #f3ddb4)",
  },
  {
    key: "chocolates",
    emoji: "🍫",
    desc: "Handcrafted bars and praline boxes.",
    tint: "linear-gradient(135deg, #f8e1e5, #eec3cd)",
  },
];

const STEPS = [
  { title: "Source", text: "Whole spices and ingredients picked from trusted farms." },
  { title: "Dry & roast", text: "Sun-dried and gently roasted to unlock aroma." },
  { title: "Grind & craft", text: "Stone-ground and cooked in small batches." },
  { title: "Pack & ship", text: "Sealed fresh and dispatched within 24 hours." },
];

const IDEAS = [
  {
    emoji: "🥞",
    title: "Chutney with dosa",
    text: "A spoon of groundnut chutney, a little ghee, and a hot dosa.",
    label: "Groundnut Chutney",
    href: "/products/p-groundnut-chutney",
  },
  {
    emoji: "☕",
    title: "Warm masala chai",
    text: "Add a pinch of garam masala to tea for a warm, spiced cup.",
    label: "Garam Masala",
    href: "/products/p-garam-masala",
  },
  {
    emoji: "🍫",
    title: "Slow chocolate evenings",
    text: "A dark 70% bar with coffee after dinner. Simple and rich.",
    label: "Dark 70% Bar",
    href: "/products/p-dark-70-bar",
  },
  {
    emoji: "🫓",
    title: "Hot rotis, bright chilli",
    text: "Sprinkle red chilli powder on rotis with a little ghee.",
    label: "Red Chilli Powder",
    href: "/products/p-red-chilli-powder",
  },
];

const REVIEWS = [
  {
    quote:
      "The chutney tastes just like my grandmother's. Fresh and full of flavour.",
    name: "Sneha K.",
    city: "Bengaluru",
  },
  {
    quote:
      "Ordered the gift box for Diwali. The packing was lovely and everyone loved the chocolates.",
    name: "Rahul M.",
    city: "Hubballi",
  },
  {
    quote:
      "The garam masala smells amazing. You can tell it is freshly ground.",
    name: "Priya S.",
    city: "Pune",
  },
];

const FAQS = [
  {
    q: "How do I place an order?",
    a: "Add items to your cart. Log in or register, then send the order on WhatsApp. We confirm every order on chat.",
  },
  {
    q: "How long does delivery take?",
    a: "We dispatch within 24 hours. Delivery takes 2 to 5 days across India.",
  },
  {
    q: "Do your products have preservatives?",
    a: "No. Spices and chutneys are ground fresh in small batches. We add no artificial colours or flavours.",
  },
  {
    q: "What is the shelf life?",
    a: "Spices last 9 months, chutneys 6 months, chocolates 6 months, and bakery items 3 to 5 days.",
  },
  {
    q: "Do you make gift boxes?",
    a: "Yes. We make gift boxes for festivals, weddings and corporate orders. Contact us for a custom box.",
  },
];

const GALLERY = [
  { src: "/images/im-ch.webp", alt: "Red chilli powder jar", fit: "contain" },
  { src: "/images/im-gn.webp", alt: "Groundnut chutney jar", fit: "contain" },
  { src: "/images/im-gm.webp", alt: "Garam masala jar", fit: "contain" },
  { src: "/images/im-tu.webp", alt: "Turmeric powder jar", fit: "contain" },
  { src: "/images/im-co.webp", alt: "Coriander powder jar", fit: "contain" },
  { src: "/images/sc-group.jpg", alt: "The Bharanii range on a wooden table", fit: "cover" },
  { src: "/images/sc-gn.jpg", alt: "Bharanii chutney in the kitchen", fit: "cover" },
];

export default async function HomePage() {
  const products = await getProducts();

  const bestsellers = BESTSELLERS.map((slug) =>
    products.find((p) => p.slug === slug)
  )
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 8);

  return (
    <>
      <Hero />
      <Marquee />

      <div className="offer">
        <span>
          🚚 <b>Free shipping</b> on orders above ₹999
        </span>
        <span>
          ⏱️ Dispatch in <b>24 hours</b>
        </span>
        <span>
          🌿 <b>No preservatives</b>, ever
        </span>
        <span>
          🏡 Made in <b>Hubballi</b>
        </span>
      </div>

      <section style={{ paddingBottom: 26 }}>
        <span className="eyebrow">Showcase</span>
        <h2 className="pf" style={{ margin: 0 }}>
          Pick your <span className="gt">favourite</span>
        </h2>
      </section>
      <ShowcaseStage products={products} />

      {bestsellers.length > 0 && (
        <section>
          <div className="head">
            <div>
              <span className="eyebrow">Bestsellers</span>
              <h2 className="pf" style={{ margin: 0 }}>
                Loved by <span className="gt">many kitchens</span>
              </h2>
            </div>
            <Link href="/products" className="btn ghost">
              View all products
            </Link>
          </div>
          <div className="grid">
            {bestsellers.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}

      <section style={{ paddingTop: 0 }}>
        <div className="head">
          <div>
            <span className="eyebrow">Shop by category</span>
            <h2 className="pf" style={{ margin: 0 }}>
              Find your <span className="gt">flavour</span>
            </h2>
          </div>
        </div>
        <div className="cats">
          {CATEGORY_CARDS.map((card) => {
            const count = products.filter((p) => p.category === card.key).length;
            return (
              <Link
                key={card.key}
                href={`/products?category=${card.key}`}
                className="cat-card"
                style={{ background: card.tint }}
              >
                <span className="cat-ic" aria-hidden="true">
                  {card.emoji}
                </span>
                <h3>{CATEGORY_LABELS[card.key]}</h3>
                <p>{card.desc}</p>
                <span className="cat-go">
                  {count} {count === 1 ? "product" : "products"} · Shop now →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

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

      <section style={{ paddingTop: 0 }}>
        <span className="eyebrow">How we make it</span>
        <h2 className="pf">
          From farm to <span className="gt">fresh jar</span>
        </h2>
        <div className="steps">
          {STEPS.map((step) => (
            <Reveal className="st" key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section>
        <div className="split">
          <div className="story-img">
            <Image
              src="/images/sc-group.jpg"
              alt="Bharanii spice collection on a wooden table"
              width={640}
              height={800}
            />
          </div>
          <div>
            <span className="eyebrow">Our story</span>
            <h2 className="pf">
              A pot full of <span className="gt">tradition</span>
            </h2>
            <p className="lead">
              Bharanii takes its name from the earthen jar that kept spices fresh
              in Indian homes for generations. What began in a home kitchen in
              Hubballi is now a small brand of spices, chutneys, bakes and
              chocolates, made in small batches with ingredients we trust.
            </p>
            <br />
            <Link href="/about" className="btn">
              Read our story →
            </Link>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <span className="eyebrow">Serving ideas</span>
        <h2 className="pf">
          Simple ways to <span className="gt">enjoy</span>
        </h2>
        <div className="ideas">
          {IDEAS.map((idea) => (
            <Reveal className="idea" key={idea.title}>
              <span className="ic" aria-hidden="true">
                {idea.emoji}
              </span>
              <h3>{idea.title}</h3>
              <p>{idea.text}</p>
              <Link href={idea.href}>{idea.label} →</Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <span className="eyebrow">Reviews</span>
        <h2 className="pf">
          Kind words from <span className="gt">our tables</span>
        </h2>
        <div className="revs">
          {REVIEWS.map((review) => (
            <Reveal className="rev" key={review.name}>
              <span className="stars" aria-hidden="true">
                ★★★★★
              </span>
              <p>&ldquo;{review.quote}&rdquo;</p>
              <div>
                <b>{review.name}</b>
                <br />
                <small>{review.city}</small>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="gift">
          <span className="gift-ic" aria-hidden="true">
            🎁
          </span>
          <div>
            <span className="eyebrow">Gift boxes</span>
            <h2 className="pf" style={{ marginBottom: 10 }}>
              A gift from our <span className="gt">kitchen</span>
            </h2>
            <p>
              Festivals, weddings or corporate orders. We pack custom boxes of
              spices, chocolates and bakes for every occasion.
            </p>
          </div>
          <div className="gift-cta">
            <Link href="/products?category=chocolates" className="btn">
              Shop gift boxes →
            </Link>
            <Link href="/contact" className="btn ghost">
              Ask for a custom box
            </Link>
          </div>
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

      <section>
        <span className="eyebrow">FAQ</span>
        <h2 className="pf">
          Questions, <span className="gt">answered</span>
        </h2>
        <div className="faq">
          {FAQS.map((item, i) => (
            <details key={item.q} open={i === 0}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="head">
          <div>
            <span className="eyebrow">Gallery</span>
            <h2 className="pf" style={{ margin: 0 }}>
              From our <span className="gt">kitchen</span>
            </h2>
          </div>
          <Link href="/products" className="btn ghost">
            Explore the range
          </Link>
        </div>
        <div className="gal-strip">
          {GALLERY.map((shot) => (
            <div key={shot.src} className={shot.fit === "contain" ? "contain" : ""}>
              <Image
                src={shot.src}
                alt={shot.alt}
                width={400}
                height={400}
                className={shot.fit}
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
