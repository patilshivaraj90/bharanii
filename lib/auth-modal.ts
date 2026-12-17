type Mode = "login" | "register";
type OpenAuthModal = (mode?: Mode) => Promise<boolean>;

let opener: OpenAuthModal | null = null;

export function registerAuthModal(fn: OpenAuthModal) {
  opener = fn;
  return () => {
    if (opener === fn) opener = null;
  };
}

export function hasAuthModal() {
  return Boolean(opener);
}

export function openAuthModal(mode: Mode = "login"): Promise<boolean> {
  if (opener) return opener(mode);
  return Promise.resolve(false);
}
