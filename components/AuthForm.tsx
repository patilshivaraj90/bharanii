"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState<Record<string, string>>({});

  function showFieldErrors(
    errors: Record<string, string>,
    setAll?: boolean,
  ) {
    setFieldError((old) =>
      setAll
        ? errors
        : { ...old, ...errors },
    );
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
      const data = await response.json();
      if (!response.ok) {
        setStatus("idle");
        if (data.field && data.message) {
          showFieldErrors({ [data.field]: data.message }, true);
        } else if (data.error) {
          setError(data.error);
        } else {
          setError(data.message ?? "Could not continue");
        }
        return;
      }
      window.dispatchEvent(new Event("auth:changed"));
      router.push("/");
      router.refresh();
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Could not continue");
    }
  }

  return (
    <form className="fm" onSubmit={submit} noValidate>
      {mode === "register" && (
        <input
          placeholder="Your name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setFieldError((p) => ({ ...p, name: "" }));
          }}
          autoComplete="name"
          aria-describedby={fieldError.name ? "err-name" : undefined}
        />
      )}
      {mode === "register" && fieldError.name && (
        <p id="err-name" className="note" style={{ color: "#a33" }}>
          {fieldError.name}
        </p>
      )}
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setFieldError((p) => ({ ...p, email: "" }));
        }}
        autoComplete="email"
        aria-describedby={fieldError.email ? "err-email" : undefined}
      />
      {fieldError.email && (
        <p id="err-email" className="note" style={{ color: "#a33" }}>
          {fieldError.email}
        </p>
      )}
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setFieldError((p) => ({ ...p, password: "" }));
        }}
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        aria-describedby={fieldError.password ? "err-password" : undefined}
      />
      {fieldError.password && (
        <p id="err-password" className="note" style={{ color: "#a33" }}>
          {fieldError.password}
        </p>
      )}
      {error && !Object.keys(fieldError).length && (
        <p className="note" style={{ color: "#a33" }}>
          {error}
        </p>
      )}
      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending"
          ? "Please wait…"
          : mode === "login"
            ? "Log in"
            : "Create account"}
      </button>
      <p className="note">
        {mode === "login" ? (
          <>
            New here? <a href="/register">Create an account</a>
          </>
        ) : (
          <>
            Already have an account? <a href="/login">Log in</a>
          </>
        )}
      </p>
    </form>
  );
}
