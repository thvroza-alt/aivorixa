import { useState } from "react";
import { supabase, linkError, setRecovery } from "./supabase.js";
import "./Auth.css";

export default function ResetPassword({ session, onFinish }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");

  const leave = async () => {
    if (session) await supabase.auth.signOut();
    onFinish();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 8) return setMessage("Use at least 8 characters.");
    if (password !== confirm) return setMessage("The passwords do not match.");

    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) setMessage(error.message);
      else {
        setDone(true);
        setRecovery(false);
        await supabase.auth.signOut();
        setTimeout(onFinish, 3000);
      }
    } catch {
      setMessage("Could not connect. Please try again.");
    }
    setBusy(false);
  };

  let content;
  if (done) {
    content = <p className="l-msg" role="status">Password updated. Taking you to the login page...</p>;
  } else if (session === undefined) {
    content = <p>Checking your link...</p>;
  } else if (!session) {
    content = (
      <>
        <p className="l-msg">This link is invalid, expired or already used. Request a new recovery email.</p>
        <button className="btn" onClick={leave}>Go to login</button>
      </>
    );
  } else {
    content = (
      <form onSubmit={submit} noValidate>
        {message && <p className="l-msg" role="alert">{message}</p>}
        <label>
          New Password
          <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </label>
        <label>
          Confirm New Password
          <input type={show ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </label>
        <button type="button" className="l-show" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"} passwords</button>
        <button className="btn" disabled={busy}>{busy ? "Updating..." : "Update password"}</button>
        <button type="button" className="l-show" onClick={leave}>Cancel</button>
      </form>
    );
  }

  return (
    <div className="l-page">
      <div className="l-card">
        <h2 className="l-title">Reset Password</h2>
        {content}
      </div>
    </div>
  );
}
