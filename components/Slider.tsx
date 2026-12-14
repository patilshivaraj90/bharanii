"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type Slide = {
  image?: string | null;
  emojis?: string[];
  title: string;
  subtitle: string;
  chips: { label: string; href: string }[];
  cta: { label: string; href: string };
};

export default function Slider({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const paused = useRef(false);
  const touchStart = useRef(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => {
      if (paused.current) return;
      setIndex((i) => (i + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const go = (i: number) =>
    setIndex(((i % slides.length) + slides.length) % slides.length);

  return (
    <div
      className="slider"
      onMouseEnter={() => {
        paused.current = true;
      }}
      onMouseLeave={() => {
        paused.current = false;
      }}
      onTouchStart={(e) => {
        touchStart.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(delta) > 40) go(index + (delta < 0 ? 1 : -1));
      }}
    >
      <div
        className="slides"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((slide, i) => (
          <div className={`slide${i === index ? " on" : ""}`} key={slide.title}>
            <div className={`shot${slide.emojis ? " em" : ""}`}>
              {slide.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="bg" src={slide.image} alt={slide.title} />
              ) : (
                <div className="emo">
                  {slide.emojis?.map((emoji, k) => (
                    <span key={k} style={{ animationDelay: `${k * 0.5}s` }}>
                      {emoji}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="cap">
              <div>
                <h3 className="pf gt" style={{ fontSize: "1.8rem" }}>
                  {slide.title}
                </h3>
                <p>{slide.subtitle}</p>
                <div className="chips">
                  {slide.chips.map((chip) => (
                    <Link href={chip.href} key={chip.label}>
                      {chip.label}
                    </Link>
                  ))}
                </div>
              </div>
              <Link className="btn" href={slide.cta.href}>
                {slide.cta.label}
              </Link>
            </div>
          </div>
        ))}
      </div>
      <button
        className="arw sa l"
        aria-label="Previous slide"
        onClick={() => go(index - 1)}
      >
        ‹
      </button>
      <button
        className="arw sa r"
        aria-label="Next slide"
        onClick={() => go(index + 1)}
      >
        ›
      </button>
      <div className="dots">
        {slides.map((slide, i) => (
          <button
            key={slide.title}
            className={i === index ? "on" : ""}
            aria-label={`Slide ${i + 1}`}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </div>
  );
}
