import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";
import "./Brands.css";
import "./Creators.css";

const platforms = ["Facebook", "Instagram", "YouTube", "TikTok", "Other"];
const categories = ["Fashion", "Beauty", "Tech", "Food", "Lifestyle", "Education"];
const empty = { name: "", email: "", phone: "", platform: "", url: "", followers: "", category: "" };

export default function Creators() {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    setLoading(true);
    setProblem("");
    const { data, error } = await supabase.from("creators").select("*").order("id", { ascending: false });
    if (error) setProblem("Could not load: " + error.message);
    else setCreators(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openForm = (data) => {
    setForm({ ...data, followers: String(data.followers) });
    setErrors({});
    window.scrollTo(0, 0);
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const clean = {};
    Object.keys(empty).forEach((k) => (clean[k] = String(form[k] ?? "").trim()));

    const found = {};
    if (clean.name.length < 2) found.name = "Enter at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) found.email = "Enter a valid email.";
    else if (creators.some((c) => c.id !== form.id && c.email.toLowerCase() === clean.email.toLowerCase()))
      found.email = "A creator with this email already exists.";
    if (!/^\+?[0-9\s-]{7,18}$/.test(clean.phone)) found.phone = "Enter a valid phone number.";
    if (!clean.platform) found.platform = "Choose a platform.";
    if (!/^https?:\/\/[^\s]+\.[^\s]+$/.test(clean.url)) found.url = "Start with https://";
    if (!/^\d{1,10}$/.test(clean.followers)) found.followers = "Enter digits only, for example 25000.";
    if (!clean.category) found.category = "Choose a category.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    setProblem("");
    const row = { ...clean, followers: Number(clean.followers) };
    const table = supabase.from("creators");
    const query = form.id ? table.update(row).eq("id", form.id) : table.insert(row);
    const { data, error } = await query.select().single();
    setBusy(false);
    if (error) return setProblem("Could not save: " + error.message);

    setCreators((old) => (form.id ? old.map((c) => (c.id === data.id ? data : c)) : [data, ...old]));
    setForm(null);
    setSearch("");
    setFilter("All");
  };

  const remove = async (id) => {
    setBusy(true);
    setProblem("");
    const { error } = await supabase.from("creators").delete().eq("id", id);
    setBusy(false);
    setDeleteId(null);
    if (error) return setProblem("Could not delete: " + error.message);
    setCreators((old) => old.filter((c) => c.id !== id));
    if (form?.id === id) setForm(null);
  };

  const error = (name) => errors[name] && <span className="b-error">{errors[name]}</span>;

  const field = (name, label, type = "text", mode) => (
    <label>
      {label}
      <input name={name} type={type} inputMode={mode} value={form[name]} onChange={change} />
      {error(name)}
    </label>
  );

  const select = (name, label, options) => (
    <label>
      {label}
      <select name={name} value={form[name]} onChange={change}>
        <option value="">Choose one</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      {error(name)}
    </label>
  );

  const shown = creators.filter(
    (c) =>
      c.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (filter === "All" || c.platform === filter)
  );

  return (
    <div>
      <div className="b-tools">
        <input placeholder="Search by creator name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="c-filter" aria-label="Filter by platform" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All platforms</option>
          {platforms.map((p) => <option key={p}>{p}</option>)}
        </select>
        <button className="b-btn" onClick={() => openForm(empty)}>Add New Creator</button>
      </div>

      {problem && (
        <div className="d-card" role="alert">
          <p className="b-error">{problem}</p>
          <button className="b-btn soft" onClick={load}>Reload</button>
        </div>
      )}

      {form && (
        <form className="d-card b-form c-form" onSubmit={save} noValidate>
          <h2 className="d-heading">{form.id ? "Edit creator" : "New creator"}</h2>
          {field("name", "Creator Name")}
          {field("email", "Email", "email")}
          {field("phone", "Phone Number", "tel")}
          {select("platform", "Social Media Platform", platforms)}
          {field("url", "Profile URL", "url")}
          {field("followers", "Follower Count", "text", "numeric")}
          {select("category", "Content Category", categories)}
          <div className="b-actions">
            <button className="b-btn" type="submit" disabled={busy}>{busy ? "Saving..." : "Save creator"}</button>
            <button className="b-btn soft" type="button" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {loading && <div className="d-card">Loading creators...</div>}
      {!loading && !problem && shown.length === 0 && <div className="d-card">No creators found. Add your first creator.</div>}

      <div className="b-grid">
        {shown.map((c) => (
          <div className="d-card b-card" key={c.id}>
            <h3>{c.name}</h3>
            <div className="c-tags">
              <span className="d-badge">{c.platform}</span>
              <span className="d-badge">{c.category}</span>
            </div>
            <span className="c-followers">{Number(c.followers).toLocaleString("en-IN")}</span>
            <small>followers</small>
            <p>{c.email}</p>
            <p>{c.phone}</p>
            <p><a href={c.url} target="_blank" rel="noreferrer">View profile</a></p>
            <div className="b-actions">
              {deleteId === c.id ? (
                <>
                  <button className="b-btn danger" disabled={busy} onClick={() => remove(c.id)}>Yes, delete</button>
                  <button className="b-btn soft" onClick={() => setDeleteId(null)}>Keep</button>
                </>
              ) : (
                <>
                  <button className="b-btn soft" onClick={() => openForm(c)}>Edit</button>
                  <button className="b-btn soft" onClick={() => setDeleteId(c.id)}>Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
