import { useState } from "react";
import { supabase } from "./supabase.js";
import "./Auth.css";

export default function Auth({ mode }) {
  const signup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (signup && name.trim().length < 2) return setMessage("Enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setMessage("Enter a valid email.");
    if (!password) return setMessage("Enter your password.");
    if (signup && password.length < 8) return setMessage("Use at least 8 characters.");

    setBusy(true);
    setMessage("");
    try {
      const { data, error } = signup
        ? await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { name: name.trim() }, emailRedirectTo: window.location.origin },
          })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setMessage(error.message);
      else if (!data.session) setMessage("Check your email for a confirmation link, then log in.");
    } catch {
      setMessage("Could not connect. Check your internet and try again.");
    }
    setBusy(false);
  };

  return (
    <div className="l-page">
      <div className="l-card">
        <a href="#top">← AIVORIXA</a>
        <h2 className="l-title">{signup ? "Create your account" : "Welcome back"}</h2>
        {!supabase && <p className="l-msg">Login is not set up yet. Add the Supabase variables in Vercel, then redeploy.</p>}
        {message && <p className="l-msg" role="alert">{message}</p>}
        <form onSubmit={submit} noValidate>
          {signup && (
            <label>Name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
          )}
          <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
          <label>
            Password
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={signup ? "new-password" : "current-password"} />
          </label>
          <button type="button" className="l-show" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"} password</button>
          <button className="btn" disabled={busy || !supabase}>{busy ? "Please wait..." : signup ? "Sign up" : "Log in"}</button>
        </form>
        <p>
          {signup ? "Already have an account? " : "New here? "}
          <a href={signup ? "#login" : "#signup"}>{signup ? "Log in" : "Sign up"}</a>
        </p>
      </div>
    </div>
  );
}
