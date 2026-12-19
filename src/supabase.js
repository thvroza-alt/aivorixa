import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Read the email link before Supabase changes the address bar
const hash = new URLSearchParams(window.location.hash.slice(1));
const query = new URLSearchParams(window.location.search);
const get = (name) => hash.get(name) || query.get(name);

const FLAG = "aivorixa-recovery";
export const linkError = get("error_code");
const tokenHash = query.get("token_hash");
let recovery = get("type") === "recovery" || Boolean(linkError);

try {
  if (recovery) sessionStorage.setItem(FLAG, "1");
  else recovery = sessionStorage.getItem(FLAG) === "1";
} catch {
  // Storage blocked
}

export const isRecovery = () => recovery;

export function setRecovery(on) {
  recovery = on;
  try {
    if (on) sessionStorage.setItem(FLAG, "1");
    else sessionStorage.removeItem(FLAG);
  } catch {
    // Storage blocked
  }
}

export const supabase = url && key ? createClient(url, key) : null;

// Resolves to true if a token_hash link could not be verified
export const linkCheck =
  supabase && tokenHash && query.get("type") === "recovery"
    ? supabase.auth
        .verifyOtp({ token_hash: tokenHash, type: "recovery" })
        .then(({ error }) => {
          window.history.replaceState(null, "", window.location.pathname);
          return Boolean(error);
        })
        .catch(() => true)
    : Promise.resolve(false);
