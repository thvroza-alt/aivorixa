import { useState } from "react";
import { supabase } from "./supabase.js";
import "./Brands.css";
import "./Settings.css";

const KEY = "aivorixa-settings";
const TABLES = ["brands", "creators", "campaigns", "transactions"];
const defaults = {
  agencyName: "AIVORIXA", logo: "", agencyEmail: "hello@example.com", agencyPhone: "+880 1000-000000", website: "https://example.com",
  userName: "Demo Admin", userEmail: "admin@example.com", userPhone: "+880 1000-000001",
  notifyCampaigns: true, notifyPayments: true, notifyWeekly: false,
};

function readSettings() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return defaults;
  }
}

export default function Settings({ theme, setTheme }) {
  const [saved, setSaved] = useState(readSettings);
  const [form, setForm] = useState(saved);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const store = (next) => {
    setSaved(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setMessage("Settings saved in this browser.");
    } catch {
      setMessage("This browser blocked saving.");
    }
  };

  const save = (e) => {
    e.preventDefault();
    const clean = { ...form };
    Object.keys(clean).forEach((k) => typeof clean[k] === "string" && (clean[k] = clean[k].trim()));
    const found = {};
    if (clean.agencyName.length < 2) found.agencyName = "Enter the agency name.";
    if (clean.userName.length < 2) found.userName = "Enter your name.";
    ["agencyEmail", "userEmail"].forEach((k) => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean[k])) found[k] = "Enter a valid email.";
    });
    ["agencyPhone", "userPhone"].forEach((k) => {
      if (clean[k] && !/^\+?[0-9\s-]{7,18}$/.test(clean[k])) found[k] = "Enter a valid phone number.";
    });
    ["logo", "website"].forEach((k) => {
      if (clean[k] && !/^https:\/\/[^\s]+\.[^\s]+$/.test(clean[k])) found[k] = "Start with https://";
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    store(clean);
    setForm(clean);
    setEditing(false);
  };

  const cancel = () => {
    setForm(saved);
    setErrors({});
    setEditing(false);
  };

  const backup = async () => {
    const results = await Promise.all(TABLES.map((t) => supabase.from(t).select("*").order("id")));
    const failed = results.find((r) => r.error);
    if (failed) throw new Error(failed.error.message);
    const records = Object.fromEntries(TABLES.map((t, i) => [t, results[i].data]));
    return JSON.stringify({ ...records, settings: saved }, null, 2);
  };

  const exportData = async (copy) => {
    setBusy(true);
    setMessage("Preparing your data...");
    try {
      const text = await backup();
      if (copy) {
        await navigator.clipboard.writeText(text);
        setMessage("JSON copied.");
      } else {
        const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "aivorixa-data.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setMessage("Download started. If no file appears, open the site in Chrome or use Copy JSON.");
      }
    } catch (err) {
      setMessage("Export failed: " + err.message);
    }
    setBusy(false);
  };

  const reset = () => {
    try {
      localStorage.removeItem(KEY);
      setSaved(defaults);
      setForm(defaults);
      setTheme("light");
      setEditing(false);
      setErrors({});
      setMessage("Settings reset. Your database records were not touched.");
    } catch {
      setMessage("This browser blocked the reset.");
    }
    setConfirmReset(false);
  };

  const field = (name, label, type = "text") => (
    <label>
      {label}
      <input type={type} value={form[name]} disabled={!editing} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
      {errors[name] && <span className="b-error">{errors[name]}</span>}
    </label>
  );

  const toggle = (name, label) => (
    <label className="t-check">
      <input type="checkbox" checked={saved[name]} onChange={(e) => {
        const value = e.target.checked;
        store({ ...saved, [name]: value });
        setForm({ ...form, [name]: value });
      }} />
      {label}
    </label>
  );

  return (
    <div>
      {message && <div className="d-card" role="status">{message}</div>}

      <form className="b-form" onSubmit={save} noValidate>
        <div className="d-card b-form">
          <h2 className="d-heading">Agency profile</h2>
          {saved.logo && <img className="t-logo" src={saved.logo} alt="Agency logo" />}
          {field("agencyName", "Agency name")}
          {field("logo", "Logo URL (optional)", "url")}
          {field("agencyEmail", "Agency email", "email")}
          {field("agencyPhone", "Agency phone", "tel")}
          {field("website", "Website", "url")}
        </div>
        <div className="d-card b-form">
          <h2 className="d-heading">Personal profile</h2>
          {field("userName", "Name")}
          {field("userEmail", "Email", "email")}
          {field("userPhone", "Phone", "tel")}
        </div>
        <div className="b-tools">
          {editing ? (
            <>
              <button key="save" className="b-btn" type="submit">Save settings</button>
              <button key="cancel" className="b-btn soft" type="button" onClick={cancel}>Cancel</button>
            </>
          ) : (
            <button key="edit" className="b-btn" type="button" onClick={() => { setEditing(true); setMessage(""); }}>Edit settings</button>
          )}
        </div>
      </form>

      <div className="d-card">
        <h2 className="d-heading">Theme</h2>
        <button className="b-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          Switch to {theme === "dark" ? "light" : "dark"} theme
        </button>
      </div>

      <div className="d-card">
        <h2 className="d-heading">Notification preferences</h2>
        <small>Demo: your choices are saved, but no notifications are sent.</small>
        {toggle("notifyCampaigns", "Campaign deadlines")}
        {toggle("notifyPayments", "Payment records")}
        {toggle("notifyWeekly", "Weekly summary")}
      </div>

      <div className="d-card">
        <h2 className="d-heading">Data management</h2>
        <small>Export includes your database records (up to 1,000 per table) and these settings.</small>
        <div className="b-actions">
          <button className="b-btn" disabled={busy} onClick={() => exportData(false)}>Export as JSON</button>
          <button className="b-btn soft" disabled={busy} onClick={() => exportData(true)}>Copy JSON</button>
          {confirmReset ? (
            <>
              <button className="b-btn danger" onClick={reset}>Yes, reset settings</button>
              <button className="b-btn soft" onClick={() => setConfirmReset(false)}>Keep them</button>
            </>
          ) : (
            <button className="b-btn soft" onClick={() => setConfirmReset(true)}>Reset settings</button>
          )}
        </div>
      </div>
    </div>
  );
}
