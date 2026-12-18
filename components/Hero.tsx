"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Slide = {
  eyebrow: string;
  lines: string[];
  sub: string;
  text: string;
  tags: string[];
  cta: string;
  href: string;
  ghost: string;
  ghostHref: string;
  image: string;
  imageAlt: string;
  fit: "contain" | "cover";
  watermark: string;
  floats: string[];
  badgeTop: string;
  badgeBottom: string;
  specs: { label: string; value: string }[];
  bg: string;
  ink: string;
  accent: string;
  waterColor: string;
};

const SLIDES: Slide[] = [
  {
    eyebrow: "Small batch 01 / 04 · Hubballi",
    lines: ["HOMEMADE", "GOODNESS."],
    sub: "Spices ✦ Chutneys ✦ Bakery ✦ Chocolates",
    text: "Stone-ground spices, tangy chutneys, fresh-baked treats and handcrafted chocolates, made in small batches from Hubballi.",
    tags: ["Stone-ground", "Small batch", "No additives"],
    cta: "Shop the range",
    href: "/products",
    ghost: "Our story",
    ghostHref: "/about",
    image: "/images/sc-group.jpg",
    imageAlt: "Bharanii spice jars on a wooden table",
    fit: "cover",
    watermark: "BHARANII",
    floats: ["🌶️", "🫙", "✦", "🍫", "🌿"],
    badgeTop: "100%",
    badgeBottom: "Natural",
    specs: [
      { label: "Made in", value: "Hubballi" },
      { label: "Batches", value: "Small" },
      { label: "Dispatch", value: "24 hours" },
      { label: "Ingredients", value: "Honest" },
    ],
    bg: "linear-gradient(135deg, #f9edd4 0%, #f3ddb4 100%)",
    ink: "#2a1d0f",
    accent: "#8a6414",
    waterColor: "rgba(255, 253, 248, 0.55)",
  },
  {
    eyebrow: "Small batch 02 / 04 · Spices",
    lines: ["GROUND", "SLOW."],
    sub: "Roasted and ground in small batches",
    text: "Whole spices are roasted and ground slowly, so the aroma stays in the jar and reaches your kitchen.",
    tags: ["Chilli", "Turmeric", "Garam masala"],
    cta: "Shop spices",
    href: "/products?category=spices",
    ghost: "Our process",
    ghostHref: "/about",
    image: "/images/im-tu.webp",
    imageAlt: "Bharanii turmeric powder jar",
    fit: "contain",
    watermark: "SPICES",
    floats: ["🌶️", "🟡", "✦", "🫚", "🥄"],
    badgeTop: "40+",
    badgeBottom: "Spices",
    specs: [
      { label: "Grind", value: "Stone" },
      { label: "Aroma", value: "Fresh" },
      { label: "Additives", value: "None" },
      { label: "Best for", value: "Daily cooking" },
    ],
    bg: "linear-gradient(135deg, #fbe9df 0%, #f6cdbd 100%)",
    ink: "#3a1c14",
    accent: "#a33b1c",
    waterColor: "rgba(255, 250, 245, 0.55)",
  },
  {
    eyebrow: "Small batch 03 / 04 · Chutneys",
    lines: ["TANGY", "BY HAND."],
    sub: "Hand-ground, no preservatives",
    text: "Family recipes ground fresh in small batches. Good with rice, dosa, idli and hot rotis.",
    tags: ["Groundnut", "Hand-ground", "No preservatives"],
    cta: "Shop chutneys",
    href: "/products?category=chutney",
    ghost: "Our story",
    ghostHref: "/about",
    image: "/images/im-gn.webp",
    imageAlt: "Bharanii groundnut chutney jar",
    fit: "contain",
    watermark: "CHUTNEY",
    floats: ["🥜", "🌿", "✦", "🌶️", "🥣"],
    badgeTop: "0",
    badgeBottom: "Additives",
    specs: [
      { label: "Method", value: "Hand-ground" },
      { label: "Taste", value: "Tangy" },
      { label: "Preservatives", value: "None" },
      { label: "Pairs with", value: "Rice & dosa" },
    ],
    bg: "linear-gradient(135deg, #eaf2dd 0%, #d4e3bd 100%)",
    ink: "#223018",
    accent: "#4f6b2a",
    waterColor: "rgba(252, 255, 245, 0.6)",
  },
  {
    eyebrow: "Small batch 04 / 04 · Bakery & Chocolates",
    lines: ["MELT", "SLOWLY."],
    sub: "Handcrafted in our own kitchen",
    text: "Fresh-baked treats and handcrafted chocolates, made in small batches and packed the same day.",
    tags: ["Handcrafted", "Fresh-baked", "Gift boxes"],
    cta: "Shop chocolates",
    href: "/products?category=chocolates",
    ghost: "See bakes",
    ghostHref: "/products?category=bakery",
    image: "/images/im-ch.webp",
    imageAlt: "Bharanii handcrafted chocolate",
    fit: "contain",
    watermark: "MELT",
    floats: ["🍫", "🍪", "✦", "🧁", "🍰"],
    badgeTop: "24h",
    badgeBottom: "Fresh",
    specs: [
      { label: "Made", value: "By hand" },
      { label: "Texture", value: "Rich" },
      { label: "Packed", value: "Same day" },
      { label: "Pairs with", value: "Slow evenings" },
    ],
    bg: "linear-gradient(135deg, #f8e1e5 0%, #eec3cd 100%)",
    ink: "#3a1b24",
    accent: "#8a3a4c",
    waterColor: "rgba(255, 248, 250, 0.6)",
  },
];

const AUTO_MS = 6500;

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: -999, y: -999 });
  const dragRef = useRef({ active: false, startX: 0 });

  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);
  const running = useRef(true);
  const accentRef = useRef(SLIDES[0].accent);

  accentRef.current = SLIDES[index].accent;

  // Move to a slide and stop the timer, because the visitor chose a slide.
  const go = (next: number) => {
    const target = ((next % SLIDES.length) + SLIDES.length) % SLIDES.length;
    if (target === index) return;
    running.current = false;
    setAuto(false);
    setIndex(target);
  };

  useEffect(() => {
    if (!auto || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!running.current) return;
      setIndex((current) => (current + 1) % SLIDES.length);
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [auto, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Skip the animation for people who ask for less motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let alive = true;

    const points = Array.from({ length: 40 }, () => ({
      x: Math.random() * 1400,
      y: Math.random() * 900,
      r: Math.random() * 2 + 0.5,
      v: Math.random() * 0.4 + 0.12,
    }));

    const resize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    resize();
    const timer = setTimeout(resize, 50);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    stage.addEventListener("mousemove", onMove);

    const loop = () => {
      if (!alive) return;
      // Do no work while the tab is in the background.
      if (document.hidden) {
        frame = requestAnimationFrame(loop);
        return;
      }
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = accentRef.current;
      points.forEach((p) => {
        p.y -= p.v;
        if (p.y < -5) {
          p.y = height + 5;
          p.x = Math.random() * width;
        }
        const dx = p.x - mouse.current.x;
        const dy = p.y - mouse.current.y;
        const d = Math.hypot(dx, dy);
        if (d < 110 && d > 0) {
          p.x += (dx / d) * 2.5;
          p.y += (dy / d) * 2.5;
        }
        ctx.globalAlpha = 0.14;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 7);
        ctx.fill();
      });
      frame = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      stage.removeEventListener("mousemove", onMove);
    };
  }, []);

  const slide = SLIDES[index];

  return (
    <header
      className="hero cf-hero"
      ref={stageRef}
      aria-roledescription="carousel"
      aria-label="Bharanii highlights"
      style={
        {
          "--hero-bg": slide.bg,
          "--hero-ink": slide.ink,
          "--hero-accent": slide.accent,
          "--hero-wm": slide.waterColor,
        } as React.CSSProperties
      }
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("a, button")) return;
        dragRef.current = { active: true, startX: e.clientX };
        setDragging(true);
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        setDragX(e.clientX - dragRef.current.startX);
      }}
      onPointerUp={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.startX;
        dragRef.current.active = false;
        setDragging(false);
        setDragX(0);
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
      }}
      onPointerCancel={() => {
        dragRef.current.active = false;
        setDragging(false);
        setDragX(0);
      }}
    >
      <canvas id="cv" ref={canvasRef} />

      <div className="h-wm" aria-hidden="true" key={`wm-${index}`}>
        {slide.watermark}
      </div>

      <div className="h-viewport">
        <div
          className={`h-track${dragging ? " dragging" : ""}`}
          style={{
            transform: `translateX(calc(${-index * 100}% + ${dragX}px))`,
          }}
        >
          {SLIDES.map((item, i) => (
            <div
              className="h-slide"
              key={item.watermark}
              aria-hidden={i !== index}
            >
              <div className="h-wrap">
                <div className="in">
                  <span className="h-eyebrow">{item.eyebrow}</span>
                  <h1 className="hh" aria-label={item.lines.join(" ")}>
                    {item.lines.map((line, k) => (
                      <span className="hl" key={line}>
                        {line}
                      </span>
                    ))}
                  </h1>
                  <div className="h-sub">{item.sub}</div>
                  <div className="h-tags">
                    {item.tags.map((tag) => (
                      <span className="h-tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p>{item.text}</p>
                  <div className="h-cta">
                    <Link href={item.href} className="btn" tabIndex={i === index ? 0 : -1}>
                      {item.cta} <span aria-hidden="true">→</span>
                    </Link>
                    <Link
                      href={item.ghostHref}
                      className="btn ghost"
                      tabIndex={i === index ? 0 : -1}
                    >
                      {item.ghost}
                    </Link>
                  </div>
                </div>

                <div className="h-art">
                  {item.floats.map((emoji, k) => (
                    <span className={`h-float f${k}`} aria-hidden="true" key={k}>
                      {emoji}
                    </span>
                  ))}
                  <img src={item.image} alt={item.imageAlt} className={item.fit} />
                  <div className="h-seal" aria-hidden="true">
                    <span>{item.badgeTop}</span>
                    <i />
                    <span>{item.badgeBottom}</span>
                  </div>
                </div>

                <aside className="h-specs">
                  {item.specs.map((spec) => (
                    <div className="h-spec" key={spec.label}>
                      <small>{spec.label}</small>
                      <b>{spec.value}</b>
                    </div>
                  ))}
                </aside>
              </div>
            </div>
          ))}
        </div>
      </div>

      <span className="h-hint">Swipe · to change the flavour</span>

      <button
        type="button"
        className="h-arrow prev"
        aria-label="Previous slide"
        onClick={() => go(index - 1)}
      >
        ‹
      </button>
      <button
        type="button"
        className="h-arrow next"
        aria-label="Next slide"
        onClick={() => go(index + 1)}
      >
        ›
      </button>

      <div className="h-dots">
        {SLIDES.map((item, i) => (
          <button
            key={item.watermark}
            type="button"
            className={`h-dot${i === index ? " on" : ""}`}
            aria-label={`Slide ${i + 1}: ${item.lines.join(" ")}`}
            aria-current={i === index}
            onClick={() => go(i)}
          />
        ))}
      </div>

      <span className="sr-only" aria-live="polite">
        {`Slide ${index + 1} of ${SLIDES.length}: ${slide.lines.join(" ")}`}
      </span>
    </header>
  );
}
