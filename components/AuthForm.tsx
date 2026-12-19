"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Mode = "login" | "register";
type Method = "otp" | "password";
type Busy = "send" | "verify" | "submit" | null;

function validPhone(raw: string): boolean {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10) digits = `91${digits}`;
  return digits.length >= 11 && digits.length <= 15;
}

function EyeIcon({ off }: { off: boolean }) {
  return off ? (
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
  );
}

export default function AuthForm({
  mode,
  onSuccess,
  onSwitch,
}: {
  mode: Mode;
  onSuccess?: () => void;
  onSwitch?: (mode: Mode) => void;
}) {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("otp");

  // Shared fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // OTP state
  const [otpToken, setOtpToken] = useState("");
  const [otpPhone, setOtpPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpIsNew, setOtpIsNew] = useState(false);
  const [devCode, setDevCode] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const [busy, setBusy] = useState<Busy>(null);
  const [success, setSuccess] = useState(false);
  const [shake, setShake] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState<Record<string, string>>({});

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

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

  function clearMessage(key: string) {
    setFieldError((prev) => ({ ...prev, [key]: "" }));
  }

  function clearAll() {
    setError("");
    setFieldError({});
  }

  function fail(message: string) {
    setError(message);
    setShake(true);
  }

  function applyServerError(
    data: { field?: string; message?: string; error?: string },
    fallback: string
  ) {
    if (data.field && data.message) {
      setFieldError({ [data.field]: data.message });
      setShake(true);
      return;
    }
    fail(data.error ?? data.message ?? fallback);
  }

  function validatePassword(value: string): string | null {
    if (!value) return "Password is required";
    if (value.length < 8) return "Password needs at least 8 characters";
    return null;
  }

  function finishSuccess() {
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
  }

  async function sendOtp() {
    if (busy) return;
    clearAll();
    if (!validPhone(phone)) {
      setFieldError({ phone: "Enter a valid 10-digit mobile number" });
      setShake(true);
      return;
    }
    setBusy("send");
    try {
      const response = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        applyServerError(data, "Could not send the code");
        return;
      }
      setOtpToken(data.token);
      setOtpPhone(data.phone);
      setOtpIsNew(Boolean(data.isNew));
      setDevCode(data.devCode ?? "");
      setOtpCode("");
      setCooldown(30);
    } catch {
      fail("Could not send the code. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function verifyOtp() {
    if (busy) return;
    clearAll();
    if (otpIsNew && name.trim().length < 2) {
      setFieldError({ name: "Enter your name" });
      setShake(true);
      return;
    }
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setFieldError({ code: "Enter the 6-digit code" });
      setShake(true);
      return;
    }
    setBusy("verify");
    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: otpToken,
          code: otpCode.trim(),
          name: otpIsNew ? name : undefined,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        applyServerError(data, "Could not log in");
        return;
      }
      finishSuccess();
    } catch {
      fail("Could not log in. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function submitForm(kind: Mode) {
    if (busy) return;
    clearAll();
    const errors: Record<string, string> = {};

    if (kind === "register") {
      if (name.trim().length < 2) errors.name = "Name needs at least 2 characters";
      if (!validPhone(phone)) {
        errors.phone = "Enter a valid 10-digit mobile number";
      }
      if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.email = "Enter a valid email";
      }
    } else if (!identifier.trim()) {
      errors.identifier = "Enter your mobile number or email";
    }

    const passwordError = validatePassword(password);
    if (passwordError) errors.password = passwordError;

    if (Object.keys(errors).length) {
      setFieldError(errors);
      setShake(true);
      setError("Fix the fields below before continuing");
      return;
    }

    setBusy("submit");
    try {
      const response =
        kind === "login"
          ? await fetch("/api/auth/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ identifier, password }),
            })
          : await fetch("/api/auth/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name, phone, email, password }),
            });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        applyServerError(data, "Could not continue");
        return;
      }
      finishSuccess();
    } catch (err) {
      fail(err instanceof Error ? err.message : "Could not continue");
    } finally {
      setBusy(null);
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (mode === "register") {
      void submitForm("register");
      return;
    }
    if (method === "otp") {
      if (otpToken) void verifyOtp();
      else void sendOtp();
      return;
    }
    void submitForm("login");
  }

  function switchMethod(next: Method) {
    if (busy || next === method) return;
    clearAll();
    setMethod(next);
  }

  const spam = busy === "submit" && mode === "login" && method === "password";

  return (
    <form
      className={`fm auth-form${shake ? " shake" : ""}`}
      onSubmit={handleSubmit}
      onAnimationEnd={() => setShake(false)}
      noValidate
    >
      {mode === "login" && (
        <div className="auth-tabs" role="tablist" aria-label="Login method">
          <button
            type="button"
            role="tab"
            aria-selected={method === "otp"}
            className={`auth-tab${method === "otp" ? " on" : ""}`}
            onClick={() => switchMethod("otp")}
          >
            WhatsApp OTP
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={method === "password"}
            className={`auth-tab${method === "password" ? " on" : ""}`}
            onClick={() => switchMethod("password")}
          >
            Password
          </button>
        </div>
      )}

      {mode === "register" && (
        <div className="auth-field">
          <input
            placeholder="Your name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearMessage("name");
            }}
            autoComplete="name"
            aria-invalid={!!fieldError.name}
          />
          {name.trim().length >= 2 && !fieldError.name && (
            <span className="auth-ok" aria-hidden="true">
              ✓
            </span>
          )}
          {fieldError.name && <p className="note auth-err">{fieldError.name}</p>}
        </div>
      )}

      {mode === "register" && (
        <>
          <div className="auth-field">
            <input
              type="tel"
              inputMode="tel"
              placeholder="Mobile number"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearMessage("phone");
              }}
              autoComplete="tel"
              aria-invalid={!!fieldError.phone}
            />
            {validPhone(phone) && !fieldError.phone && (
              <span className="auth-ok" aria-hidden="true">
                ✓
              </span>
            )}
            {fieldError.phone ? (
              <p className="note auth-err">{fieldError.phone}</p>
            ) : (
              <p className="note auth-hint">
                Use this number with WhatsApp OTP or your password.
              </p>
            )}
          </div>
          <div className="auth-field">
            <input
              type="email"
              placeholder="Email (optional)"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearMessage("email");
              }}
              autoComplete="email"
              aria-invalid={!!fieldError.email}
            />
            {fieldError.email && (
              <p className="note auth-err">{fieldError.email}</p>
            )}
          </div>
        </>
      )}

      {mode === "login" && method === "otp" && !otpToken && (
        <div className="auth-field">
          <input
            type="tel"
            inputMode="tel"
            placeholder="Mobile number"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearMessage("phone");
            }}
            autoComplete="tel"
            aria-invalid={!!fieldError.phone}
          />
          {fieldError.phone ? (
            <p className="note auth-err">{fieldError.phone}</p>
          ) : (
            <p className="note auth-hint">
              We send a 6-digit code to this WhatsApp number.
            </p>
          )}
        </div>
      )}

      {mode === "login" && method === "otp" && otpToken && (
        <>
          <p className="note auth-info">
            Code sent on WhatsApp to <b>+{otpPhone}</b>.
          </p>
          {devCode && <p className="auth-dev">Test code: {devCode}</p>}
          {otpIsNew && (
            <div className="auth-field">
              <input
                placeholder="Your name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearMessage("name");
                }}
                autoComplete="name"
                aria-invalid={!!fieldError.name}
              />
              {fieldError.name ? (
                <p className="note auth-err">{fieldError.name}</p>
              ) : (
                <p className="note auth-hint">
                  New number. Add your name to create the account.
                </p>
              )}
            </div>
          )}
          <div className="auth-field">
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="6-digit code"
              value={otpCode}
              onChange={(e) => {
                setOtpCode(e.target.value.replace(/\D/g, ""));
                clearMessage("code");
              }}
              aria-invalid={!!fieldError.code}
            />
            {fieldError.code && (
              <p className="note auth-err">{fieldError.code}</p>
            )}
          </div>
          <button
            className="btn auth-submit"
            type="submit"
            disabled={busy === "verify" || success}
          >
            {success ? (
              "✓ Done"
            ) : busy === "verify" ? (
              <span className="auth-spin">
                <i aria-hidden="true" /> Checking…
              </span>
            ) : (
              "Verify and log in"
            )}
          </button>
          <div className="auth-actions">
            <button
              type="button"
              className="auth-switch"
              onClick={() => {
                setOtpToken("");
                setOtpCode("");
                setDevCode("");
                setOtpIsNew(false);
                clearAll();
              }}
            >
              Change number
            </button>
            <button
              type="button"
              className="auth-switch"
              onClick={() => void sendOtp()}
              disabled={cooldown > 0 || busy === "send" || success}
            >
              {cooldown > 0
                ? `Resend code in ${cooldown}s`
                : busy === "send"
                  ? "Sending…"
                  : "Resend code"}
            </button>
          </div>
        </>
      )}

      {mode === "login" && method === "password" && (
        <div className="auth-field">
          <input
            placeholder="Mobile number or email"
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              clearMessage("identifier");
            }}
            autoComplete="username"
            aria-invalid={!!fieldError.identifier}
          />
          {fieldError.identifier && (
            <p className="note auth-err">{fieldError.identifier}</p>
          )}
        </div>
      )}

      {(mode === "register" ||
        (mode === "login" && method === "password")) && (
        <div className="auth-field">
          <div className="auth-pass">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearMessage("password");
              }}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              aria-invalid={!!fieldError.password}
            />
            <button
              type="button"
              className="auth-eye"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              <EyeIcon off={showPassword} />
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
            <p className="note auth-err">{fieldError.password}</p>
          )}
        </div>
      )}

      {mode === "login" && method === "otp" && !otpToken && (
        <button
          className="btn auth-submit"
          type="submit"
          disabled={busy === "send" || success}
        >
          {busy === "send" ? (
            <span className="auth-spin">
              <i aria-hidden="true" /> Sending…
            </span>
          ) : (
            "Send OTP on WhatsApp"
          )}
        </button>
      )}

      {(mode === "register" ||
        (mode === "login" && method === "password")) && (
        <button
          className="btn auth-submit"
          type="submit"
          disabled={spam || success}
        >
          {success ? (
            "✓ Done"
          ) : spam ? (
            <span className="auth-spin">
              <i aria-hidden="true" /> Please wait…
            </span>
          ) : mode === "login" ? (
            "Log in"
          ) : (
            "Create account"
          )}
        </button>
      )}

      {mode === "login" && method === "password" && (
        <p className="note auth-hint">
          No password yet? Use WhatsApp OTP to log in. Then set a password in
          your profile.
        </p>
      )}
      {mode === "register" && (
        <p className="note auth-hint">
          You can also log in with WhatsApp OTP. No password is needed then.
        </p>
      )}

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
