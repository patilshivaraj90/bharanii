export async function ensureLoggedIn(): Promise<boolean> {
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (res.ok) return true;
  } catch {
    // treat network error as not logged in
  }
  window.location.href = "/login";
  return false;
}
