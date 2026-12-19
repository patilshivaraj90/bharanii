"use client";

import { useState } from "react";

export default function SetPasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setFieldError({});
    setSaved(false);

    const errors: Record<string, string> = {};
    if (hasPassword && !currentPassword) {
      errors.currentPassword = "Enter your current password";
    }
    if (newPassword.length < 8) {
      errors.newPassword = "Password needs at least 8 characters";
    }
    if (Object.keys(errors).length) {
      setFieldError(errors);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.field && data.message) {
          setFieldError({ [data.field]: data.message });
        } else {
          setError(data.error ?? "Could not save the password");
        }
        return;
      }
      setSaved(true);
      setCurrentPassword("");
      setNewPassword("");
    } catch {
      setError("Could not save the password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="fm" onSubmit={submit} noValidate>
      {hasPassword && (
        <div className="auth-field">
          <input
            type="password"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              setFieldError((p) => ({ ...p, currentPassword: "" }));
            }}
            autoComplete="current-password"
          />
          {fieldError.currentPassword && (
            <p className="note auth-err">{fieldError.currentPassword}</p>
          )}
        </div>
      )}
      <div className="auth-field">
        <input
          type="password"
          placeholder={hasPassword ? "New password" : "Set a password"}
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            setFieldError((p) => ({ ...p, newPassword: "" }));
          }}
          autoComplete="new-password"
        />
        {fieldError.newPassword ? (
          <p className="note auth-err">{fieldError.newPassword}</p>
        ) : (
          <p className="note auth-hint">At least 8 characters.</p>
        )}
      </div>
      {error && (
        <p className="note auth-err" role="alert">
          {error}
        </p>
      )}
      {saved && (
        <p className="note auth-success" role="status">
          Password saved. You can now log in with your mobile number and
          password.
        </p>
      )}
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Saving…" : hasPassword ? "Change password" : "Set password"}
      </button>
    </form>
  );
}
