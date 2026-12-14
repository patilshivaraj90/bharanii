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

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    setError("");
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
        throw new Error(data.error ?? "Could not continue");
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Could not continue");
    }
  }

  return (
    <form className="fm" onSubmit={submit}>
      {mode === "register" && (
        <input
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={2}
          autoComplete="name"
        />
      )}
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={8}
        autoComplete={mode === "login" ? "current-password" : "new-password"}
      />
      {error && <p className="note" style={{ color: "#a33" }}>{error}</p>}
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
