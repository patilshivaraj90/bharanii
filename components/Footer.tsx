import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer>
      <Image
        src="/images/logo.webp"
        alt="Bharanii – Homemade Goodness"
        width={275}
        height={88}
        quality={95}
      />
      <div className="fl">
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        <Link href="/products">Products</Link>
        <Link href="/contact">Contact Us</Link>
      </div>
      <p>© 2026 Bharanii · Homemade Goodness</p>
    </footer>
  );
}
