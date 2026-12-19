"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
  const [user, setUser] = useState<{
    name?: string;
    email?: string;
    phone?: string;
  } | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [line, setLine] = useState<{ left: number; width: number } | null>(
    null,
  );
  const accountRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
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
    setAccountOpen(false);
    window.dispatchEvent(new Event("auth:changed"));
  }

  useEffect(() => {
    if (!accountOpen) return;
    const onDown = (event: MouseEvent | TouchEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Move the underline to the active link. The CSS transition slides it.
  useEffect(() => {
    const update = () => {
      const wrap = linksRef.current;
      const el = wrap?.querySelector<HTMLElement>(":scope > a.on");
      if (!wrap || !el) {
        setLine(null);
        return;
      }
      const wrapRect = wrap.getBoundingClientRect();
      // Measure the text only, not the padded link box.
      const range = document.createRange();
      range.selectNodeContents(el);
      const textRect = range.getBoundingClientRect();
      if (!textRect.width) {
        setLine(null);
        return;
      }
      setLine({ left: textRect.left - wrapRect.left, width: textRect.width });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [pathname, authReady, user, menuOpen]);

  return (
    <nav className="site-nav">
      <Link href="/" className="brand" onClick={() => setMenuOpen(false)}>
        <Image
          src="/images/logo.webp"
          alt="Bharanii – Homemade Goodness"
          width={185}
          height={55}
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
      <div
        id="nav-links"
        className={`links${menuOpen ? " open" : ""}`}
        ref={linksRef}
      >
        <span
          className="nav-line"
          aria-hidden="true"
          style={
            line
              ? {
                  width: line.width,
                  transform: `translateX(${line.left}px)`,
                  opacity: 1,
                }
              : { width: 0, opacity: 0 }
          }
        />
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
            <div className="nav-account" ref={accountRef}>
              <button
                type="button"
                className={`nav-user${accountOpen ? " open" : ""}`}
                title={user.email || (user.phone ? `+${user.phone}` : "")}
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((open) => !open)}
              >
                Hi, {(user.name || user.email || user.phone || "there").split(" ")[0]}
                <span className="nav-caret" aria-hidden="true">
                  ▾
                </span>
              </button>
              {accountOpen && (
                <div className="nav-drop" role="menu">
                  <div className="nav-drop-head">
                    <strong>{user.name}</strong>
                    {user.email && <small>{user.email}</small>}
                    {user.phone && <small>+{user.phone}</small>}
                  </div>
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    className="nav-drop-item"
                    onClick={() => {
                      setAccountOpen(false);
                      setMenuOpen(false);
                    }}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/profile"
                    role="menuitem"
                    className="nav-drop-item"
                    onClick={() => {
                      setAccountOpen(false);
                      setMenuOpen(false);
                    }}
                  >
                    Profile
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    className="nav-drop-item nav-drop-logout"
                    onClick={logout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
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
