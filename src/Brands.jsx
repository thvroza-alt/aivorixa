import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";
import "./Brands.css";

const empty = { name: "", email: "", phone: "", website: "", description: "" };

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [active, setActive] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    setLoading(true);
    setProblem("");
    const [list, running] = await Promise.all([
      supabase.from("brands").select("*").order("id", { ascending: false }),
      supabase.from("campaigns").select("brand_id").eq("status", "Active"),
    ]);
    if (list.error || running.error) setProblem("Could not load: " + (list.error || running.error).message);
    else {
      setBrands(list.data);
      setActive(running.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openForm = (data) => {
    setForm(data);
    setErrors({});
    window.scrollTo(0, 0);
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const clean = {};
    Object.keys(empty).forEach((k) => (clean[k] = (form[k] || "").trim()));

    const found = {};
    if (clean.name.length < 2) found.name = "Enter at least 2 characters.";
    else if (brands.some((b) => b.id !== form.id && b.name.toLowerCase() === clean.name.toLowerCase()))
      found.name = "This brand name already exists.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) found.email = "Enter a valid email.";
    if (!/^\+?[0-9\s-]{7,18}$/.test(clean.phone)) found.phone = "Enter a valid phone number.";
    if (clean.website && !/^https?:\/\/[^\s]+\.[^\s]+$/.test(clean.website))
      found.website = "Start with https://, for example https://example.com";
    if (clean.description.length > 300) found.description = "Use 300 characters or fewer.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    setProblem("");
    const table = supabase.from("brands");
    const query = form.id ? table.update(clean).eq("id", form.id) : table.insert(clean);
    const { data, error } = await query.select().single();
    setBusy(false);
    if (error) return setProblem("Could not save: " + error.message);

    setBrands((old) => (form.id ? old.map((b) => (b.id === data.id ? data : b)) : [data, ...old]));
    setForm(null);
    setSearch("");
  };

  const remove = async (id) => {
    setBusy(true);
    setProblem("");
    const { error } = await supabase.from("brands").delete().eq("id", id);
    setBusy(false);
    setDeleteId(null);
    if (error) return setProblem("Could not delete: " + error.message);
    setBrands((old) => old.filter((b) => b.id !== id));
    if (form?.id === id) setForm(null);
  };

  const field = (name, label, type = "text") => (
    <label>
      {label}
      <input name={name} type={type} value={form[name]} onChange={change} />
      {errors[name] && <span className="b-error">{errors[name]}</span>}
    </label>
  );

  const shown = brands.filter((b) => b.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div>
      <div className="b-tools">
        <input placeholder="Search by brand name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="b-btn" onClick={() => openForm(empty)}>Add New Brand</button>
      </div>

      {problem && (
        <div className="d-card" role="alert">
          <p className="b-error">{problem}</p>
          <button className="b-btn soft" onClick={load}>Reload</button>
        </div>
      )}

      {form && (
        <form className="d-card b-form" onSubmit={save} noValidate>
          <h2 className="d-heading">{form.id ? "Edit brand" : "New brand"}</h2>
          {field("name", "Brand Name")}
          {field("email", "Email", "email")}
          {field("phone", "Phone Number", "tel")}
          {field("website", "Website (optional)", "url")}
          <label>
            Brand Description (optional)
            <textarea name="description" rows="3" value={form.description} onChange={change} />
            {errors.description && <span className="b-error">{errors.description}</span>}
          </label>
          <div className="b-actions">
            <button className="b-btn" type="submit" disabled={busy}>{busy ? "Saving..." : "Save brand"}</button>
            <button className="b-btn soft" type="button" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {loading && <div className="d-card">Loading brands...</div>}
      {!loading && !problem && shown.length === 0 && <div className="d-card">No brands found. Add your first brand.</div>}

      <div className="b-grid">
        {shown.map((b) => (
          <div className="d-card b-card" key={b.id}>
            <h3>{b.name}</h3>
            <p>{b.email}</p>
            <p>{b.phone}</p>
            {b.website && <p><a href={b.website} target="_blank" rel="noreferrer">Visit website</a></p>}
            {b.description && <small>{b.description}</small>}
            <span className="d-badge b-count">Active campaigns: {active.filter((c) => c.brand_id === b.id).length}</span>
            <div className="b-actions">
              {deleteId === b.id ? (
                <>
                  <button className="b-btn danger" disabled={busy} onClick={() => remove(b.id)}>Yes, delete</button>
                  <button className="b-btn soft" onClick={() => setDeleteId(null)}>Keep</button>
                </>
              ) : (
                <>
                  <button className="b-btn soft" onClick={() => openForm({ ...b })}>Edit</button>
                  <button className="b-btn soft" onClick={() => setDeleteId(b.id)}>Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
