import { hasAuthModal, openAuthModal } from "./auth-modal";

export async function isLoggedIn(): Promise<boolean> {
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    return res.ok;
  } catch {
    // treat network error as not logged in
    return false;
  }
}

export async function ensureLoggedIn(): Promise<boolean> {
  if (await isLoggedIn()) return true;

  // Ask for login in a popup. The action continues after login.
  if (hasAuthModal()) {
    return openAuthModal("login");
  }

  // Fallback, if the popup is not on the page.
  window.location.href = "/login";
  return false;
}
