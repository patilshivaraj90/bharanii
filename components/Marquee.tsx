import { Fragment } from "react";

export default function Marquee() {
  const words = ["Spices", "Chutney", "Bakery", "Chocolates"];
  const items = Array.from({ length: 12 }, (_, i) => words[i % words.length]);

  return (
    <div className="marq">
      <div>
        {items.map((word, i) => (
          <Fragment key={i}>
            <span className="gt">{word}</span>
            <span>✦</span>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
