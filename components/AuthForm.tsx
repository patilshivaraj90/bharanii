"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthForm({
  mode,
  onSuccess,
  onSwitch,
}: {
  mode: "login" | "register";
  onSuccess?: () => void;
  onSwitch?: (mode: "login" | "register") => void;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [success, setSuccess] = useState(false);
  const [shake, setShake] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState<Record<string, string>>({});

  const strength = useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[A-Za-z]/.test(password) && /\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return Math.min(score, 4);
  }, [password]);

  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][strength];

  function showFieldErrors(
    errors: Record<string, string>,
    setAll?: boolean,
  ) {
    setFieldError((old) =>
      setAll
        ? errors
        : { ...old, ...errors },
    );
    setShake(true);
  }

  function validate(): string | null {
    const e: Record<string, string> = {};
    if (mode === "register") {
      if (name.trim().length < 2) e.name = "Name needs at least 2 characters";
    }
    if (!email.trim()) {
      e.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      e.email = "Enter a valid email";
    }
    if (!password) {
      e.password = "Password is required";
    } else if (password.length < 8) {
      e.password = "Password needs at least 8 characters";
    }
    if (Object.keys(e).length) {
      setFieldError(e);
      setShake(true);
      return "Fix the fields below before continuing";
    }
    return null;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    setError("");
    setFieldError({});
    const top = validate();
    if (top) {
      setError(top);
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "register" ? { name, email, password } : { email, password }
        ),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus("idle");
        if (data.field && data.message) {
          showFieldErrors({ [data.field]: data.message }, true);
        } else if (data.error) {
          setError(data.error);
          setShake(true);
        } else {
          setError(data.message ?? "Could not continue");
          setShake(true);
        }
        return;
      }
      setSuccess(true);
      window.dispatchEvent(new Event("auth:changed"));
      window.setTimeout(() => {
        if (onSuccess) {
          onSuccess();
          return;
        }
        router.push("/dashboard");
        router.refresh();
      }, 600);
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Could not continue");
      setShake(true);
    }
  }

  return (
    <form
      className={`fm auth-form${shake ? " shake" : ""}`}
      onSubmit={submit}
      onAnimationEnd={() => setShake(false)}
      noValidate
    >
      {mode === "register" && (
        <div className="auth-field">
          <input
            placeholder="Your name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFieldError((p) => ({ ...p, name: "" }));
            }}
            autoComplete="name"
            aria-invalid={!!fieldError.name}
            aria-describedby={fieldError.name ? "err-name" : undefined}
          />
          {name.trim().length >= 2 && !fieldError.name && (
            <span className="auth-ok" aria-hidden="true">
              ✓
            </span>
          )}
          {fieldError.name && (
            <p id="err-name" className="note auth-err">
              {fieldError.name}
            </p>
          )}
        </div>
      )}
      <div className="auth-field">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setFieldError((p) => ({ ...p, email: "" }));
          }}
          autoComplete="email"
          aria-invalid={!!fieldError.email}
          aria-describedby={fieldError.email ? "err-email" : undefined}
        />
        {email.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && (
          <span className="auth-ok" aria-hidden="true">
            ✓
          </span>
        )}
        {fieldError.email && (
          <p id="err-email" className="note auth-err">
            {fieldError.email}
          </p>
        )}
      </div>
      <div className="auth-field">
        <div className="auth-pass">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldError((p) => ({ ...p, password: "" }));
            }}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            aria-invalid={!!fieldError.password}
            aria-describedby={fieldError.password ? "err-password" : undefined}
          />
          <button
            type="button"
            className="auth-eye"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M3 3l18 18M10.6 10.7a2 2 0 002.8 2.8M9.9 5.2A9.7 9.7 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.1 2.2-2.2 3.4M6.2 6.7C4.4 8 3.2 10 2.5 12c1 2.5 4.5 7 9.5 7 1.4 0 2.7-.3 3.8-.8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M2.5 12C3.5 9.5 7 5 12 5s8.5 4.5 9.5 7c-1 2.5-4.5 7-9.5 7s-8.5-4.5-9.5-7Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            )}
          </button>
        </div>
        {mode === "register" && password && (
          <div className="auth-strength" data-level={strength}>
            <div className="auth-strength-bars">
              <span />
              <span />
              <span />
              <span />
            </div>
            <small>{strengthLabel}</small>
          </div>
        )}
        {fieldError.password && (
          <p id="err-password" className="note auth-err">
            {fieldError.password}
          </p>
        )}
      </div>
      {error && !Object.keys(fieldError).length && (
        <p className="note auth-err" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="note auth-success" role="status">
          {mode === "login"
            ? onSuccess
              ? "Logged in. Continuing…"
              : "Logged in. Taking you to your dashboard…"
            : onSuccess
              ? "Account created. Continuing…"
              : "Account created. Taking you to your dashboard…"}
        </p>
      )}
      <button
        className="btn auth-submit"
        type="submit"
        disabled={status === "sending" || success}
      >
        {success ? (
          "✓ Done"
        ) : status === "sending" ? (
          <span className="auth-spin">
            <i aria-hidden="true" /> Please wait…
          </span>
        ) : mode === "login" ? (
          "Log in"
        ) : (
          "Create account"
        )}
      </button>
      <p className="note">
        {mode === "login" ? (
          <>
            New here?{" "}
            {onSwitch ? (
              <button
                type="button"
                className="auth-switch"
                onClick={() => onSwitch("register")}
              >
                Create an account
              </button>
            ) : (
              <a href="/register">Create an account</a>
            )}
          </>
        ) : (
          <>
            Already have an account?{" "}
            {onSwitch ? (
              <button
                type="button"
                className="auth-switch"
                onClick={() => onSwitch("login")}
              >
                Log in
              </button>
            ) : (
              <a href="/login">Log in</a>
            )}
          </>
        )}
      </p>
    </form>
  );
}
