"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: -999, y: -999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let alive = true;

    const points = Array.from({ length: 80 }, () => ({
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

  return (
    <header className="hero" ref={stageRef}>
      <canvas id="cv" ref={canvasRef} />
      <div className="in">
        <span className="eyebrow">Freshly Grounded · Hubballi</span>
        <h1 className="hh" aria-label="Bharanii">
          {"Bharanii".split("").map((char, i) => (
            <i key={i} style={{ "--i": i } as React.CSSProperties}>
              {char}
            </i>
          ))}
        </h1>
        <div className="sub">Spices ✦ Chutneys ✦ Bakery ✦ Chocolates</div>
        <p>
          Stone-ground spices, tangy chutneys, fresh-baked treats and
          handcrafted chocolates, made in small batches from Hubballi.
        </p>
        <Link href="/products" className="btn">
          Shop the range
        </Link>{" "}
        <Link href="/about" className="btn ghost">
          Our story
        </Link>
      </div>
    </header>
  );
}
