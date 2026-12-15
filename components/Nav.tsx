"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/products", label: "Products" },
  { href: "/contact", label: "Contact Us" },
];

export default function Nav() {
  const pathname = usePathname();
  const { count, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(
    null,
  );
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let alive = true;
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();
        if (alive) setUser(res.ok ? data.user : null);
      } catch {
        if (alive) setUser(null);
      } finally {
        if (alive) setAuthReady(true);
      }
    }
    loadUser();
    window.addEventListener("auth:changed", loadUser);
    return () => {
      alive = false;
      window.removeEventListener("auth:changed", loadUser);
    };
  }, []);

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore network error and clear local state anyway
    }
    setUser(null);
    setMenuOpen(false);
    window.dispatchEvent(new Event("auth:changed"));
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <nav className="site-nav">
      <Link href="/" className="brand" onClick={() => setMenuOpen(false)}>
        <Image
          src="/images/logo.webp"
          alt="Bharanii – Homemade Goodness"
          width={185}
          height={74}
          priority
        />
      </Link>
      <button
        type="button"
        className={`nav-toggle${menuOpen ? " on" : ""}`}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="nav-links"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>
      <button
        type="button"
        className="cart-icon"
        aria-label={`Open cart, ${count} items`}
        onClick={() => {
          setMenuOpen(false);
          openDrawer();
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M5.5 8h13l-1.2 11.5H6.7L5.5 8Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M9 8V6.5a3 3 0 0 1 6 0V8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <b>{count}</b>
      </button>
      <div id="nav-links" className={`links${menuOpen ? " open" : ""}`}>
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setMenuOpen(false)}
            className={
              link.href === "/"
                ? pathname === "/"
                  ? "on"
                  : ""
                : pathname.startsWith(link.href)
                  ? "on"
                  : ""
            }
          >
            {link.label}
          </Link>
        ))}
        {authReady &&
          (user ? (
            <>
              <span className="nav-user" title={user.email ?? ""}>
                Hi, {(user.name || user.email || "there").split(" ")[0]}
              </span>
              <button
                type="button"
                className="nav-auth-btn"
                onClick={logout}
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className={pathname.startsWith("/login") ? "on" : ""}
              onClick={() => setMenuOpen(false)}
            >
              Login
            </Link>
          ))}
        <button
          className="btn"
          id="cartBtn"
          style={{ padding: "9px 16px" }}
          onClick={() => {
            setMenuOpen(false);
            openDrawer();
          }}
        >
          Cart<b>{count}</b>
        </button>
      </div>
    </nav>
  );
}
