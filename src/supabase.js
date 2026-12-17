import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Read the email link BEFORE Supabase clears it from the address bar
const params = new URLSearchParams(window.location.hash.slice(1));
const FLAG = "aivorixa-recovery";

export const linkError = params.get("error_code");
let recovery = params.get("type") === "recovery" || Boolean(linkError);

try {
  if (recovery) sessionStorage.setItem(FLAG, "1");
  else recovery = sessionStorage.getItem(FLAG) === "1";
} catch {
  // Storage blocked: recovery still works until refresh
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

// null until you add both values in Vercel
export const supabase = url && key ? createClient(url, key) : null;
