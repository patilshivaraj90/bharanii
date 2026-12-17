"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AuthForm from "./AuthForm";
import { registerAuthModal } from "@/lib/auth-modal";

type Mode = "login" | "register";

export default function AuthModal() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("login");
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    const unregister = registerAuthModal((nextMode = "login") => {
      return new Promise<boolean>((resolve) => {
        resolver.current?.(false);
        resolver.current = resolve;
        setMode(nextMode);
        setOpen(true);
      });
    });
    return unregister;
  }, []);

  const finish = useCallback((ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, finish]);

  if (!open) return null;

  return (
    <div
      className="auth-ov"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "login" ? "Log in" : "Create account"}
      onClick={() => finish(false)}
    >
      <div className="auth-modal" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="x auth-x"
          onClick={() => finish(false)}
          aria-label="Close"
        >
          ×
        </button>
        <span className="eyebrow">
          {mode === "login" ? "Welcome back" : "Join Bharanii"}
        </span>
        <h3 className="pf auth-title">
          {mode === "login" ? (
            <>
              Log <span className="gt">in</span>
            </>
          ) : (
            <>
              Create an <span className="gt">account</span>
            </>
          )}
        </h3>
        <p className="auth-lead">Log in or register to continue.</p>
        <AuthForm
          key={mode}
          mode={mode}
          onSuccess={() => finish(true)}
          onSwitch={setMode}
        />
      </div>
    </div>
  );
}
