"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Slide = {
  eyebrow: string;
  title: string;
  size: "lg" | "md" | "sm";
  sub: string;
  text: string;
  cta: string;
  href: string;
  ghost: string;
  ghostHref: string;
  image: string;
  imageAlt: string;
  fit: "contain" | "cover";
};

const SLIDES: Slide[] = [
  {
    eyebrow: "Homemade Goodness · Hubballi",
    title: "Bharanii",
    size: "lg",
    sub: "Spices ✦ Chutneys ✦ Bakery ✦ Chocolates",
    text: "Stone-ground spices, tangy chutneys, fresh-baked treats and handcrafted chocolates, made in small batches from Hubballi.",
    cta: "Shop the range",
    href: "/products",
    ghost: "Our story",
    ghostHref: "/about",
    image: "/images/sc-group.jpg",
    imageAlt: "Bharanii spice jars on a wooden table",
    fit: "cover",
  },
  {
    eyebrow: "Stone-ground spices",
    title: "Spices",
    size: "lg",
    sub: "Roasted and ground in small batches",
    text: "Whole spices are roasted and ground slowly, so the aroma stays in the jar and reaches your kitchen.",
    cta: "Shop spices",
    href: "/products?category=spices",
    ghost: "Our process",
    ghostHref: "/about",
    image: "/images/im-tu.webp",
    imageAlt: "Bharanii turmeric powder jar",
    fit: "contain",
  },
  {
    eyebrow: "Small-batch chutneys",
    title: "Chutneys",
    size: "md",
    sub: "Hand-ground, tangy, no preservatives",
    text: "Family recipes ground fresh in small batches. Good with rice, dosa, idli and hot rotis.",
    cta: "Shop chutneys",
    href: "/products?category=chutney",
    ghost: "Our story",
    ghostHref: "/about",
    image: "/images/im-gn.webp",
    imageAlt: "Bharanii groundnut chutney jar",
    fit: "contain",
  },
  {
    eyebrow: "Bakery and chocolates",
    title: "Chocolates",
    size: "sm",
    sub: "Handcrafted in our own kitchen",
    text: "Fresh-baked treats and handcrafted chocolates, made in small batches and packed the same day.",
    cta: "Shop chocolates",
    href: "/products?category=chocolates",
    ghost: "See bakes",
    ghostHref: "/products?category=bakery",
    image: "/images/im-ch.webp",
    imageAlt: "Bharanii handcrafted chocolate",
    fit: "contain",
  },
];

const AUTO_MS = 6500;

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: -999, y: -999 });
  const touchStart = useRef(0);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);
  const running = useRef(true);

  // Move to a slide and stop the timer, because the visitor chose a slide.
  const go = (next: number) => {
    running.current = false;
    setAuto(false);
    setIndex(((next % SLIDES.length) + SLIDES.length) % SLIDES.length);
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

    const points = Array.from({ length: 55 }, () => ({
      x: Math.random() * 1400,
      y: Math.random() * 900,
      r: Math.random() * 2 + 0.5,
      v: Math.random() * 0.5 + 0.15,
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
      ctx.fillStyle = "#c98a12";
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
        ctx.globalAlpha = 0.5;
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
      className="hero"
      ref={stageRef}
      aria-roledescription="carousel"
      aria-label="Bharanii highlights"
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStart.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      <canvas id="cv" ref={canvasRef} />

      <div className="h-wrap">
        <div className="in hero-slide" key={`text-${index}`}>
          <span className="eyebrow">{slide.eyebrow}</span>
          <h1 className={`hh ${slide.size}`} aria-label={slide.title}>
            {slide.title.split("").map((char, i) => (
              <i key={i} style={{ "--i": i } as React.CSSProperties}>
                {char}
              </i>
            ))}
          </h1>
          <div className="sub">{slide.sub}</div>
          <p>{slide.text}</p>
          <Link href={slide.href} className="btn">
            {slide.cta}
          </Link>{" "}
          <Link href={slide.ghostHref} className="btn ghost">
            {slide.ghost}
          </Link>
        </div>

        <div className="h-art" key={`art-${index}`}>
          <img src={slide.image} alt={slide.imageAlt} className={slide.fit} />
        </div>
      </div>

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
            key={item.title}
            type="button"
            className={`h-dot${i === index ? " on" : ""}`}
            aria-label={`Slide ${i + 1}: ${item.title}`}
            aria-current={i === index}
            onClick={() => go(i)}
          />
        ))}
      </div>

      <span className="sr-only" aria-live="polite">
        {`Slide ${index + 1} of ${SLIDES.length}: ${slide.title}`}
      </span>
    </header>
  );
}
