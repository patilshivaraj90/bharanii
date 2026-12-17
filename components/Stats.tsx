"use client";

import { useEffect, useRef } from "react";

type Stat = { value: number; label: string };

export default function Stats({
  items,
  words,
}: {
  items?: Stat[];
  words?: { value: string; label: string }[];
}) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!items) return;
    const el = root.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        el.querySelectorAll<HTMLElement>(".rv").forEach((node) =>
          node.classList.add("show")
        );
        el.querySelectorAll<HTMLElement>("[data-n]").forEach((node) => {
          const target = Number(node.dataset.n ?? 0);
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - start) / 1600, 1);
            node.textContent = String(
              Math.round(target * (1 - Math.pow(1 - p, 3)))
            );
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
        observer.disconnect();
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [items]);

  if (words) {
    return (
      <section className="stats">
        {words.map((w) => (
          <div key={w.label}>
            <h2 className="pf gt">{w.value}</h2>
            <p>{w.label}</p>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section className="stats" ref={root}>
      {(items ?? []).map((item) => (
        <div className="rv" key={item.label}>
          <div className="n gt" data-n={item.value}>
            0
          </div>
          <p>{item.label}</p>
        </div>
      ))}
    </section>
  );
}
