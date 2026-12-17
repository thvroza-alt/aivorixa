import { useEffect, useState } from "react";
import "./Brands.css";

const KEY = "aivorixa-brands";
const empty = { name: "", email: "", phone: "", website: "", description: "" };

// DEMO DATA: not real companies or contacts
const demoBrands = ["A", "B", "C", "D"].map((letter, i) => ({
  id: i + 1,
  name: "Demo Brand " + letter,
  email: "brand" + letter.toLowerCase() + "@example.com",
  phone: "+880 1000-00000" + (i + 1),
  website: "https://example.com",
  description: "Sample brand for testing.",
}));

function loadBrands() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : demoBrands;
  } catch {
    return demoBrands;
  }
}

export default function Brands({ campaigns }) {
  const [brands, setBrands] = useState(loadBrands);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(brands));
    } catch {
      // Storage is blocked or full: changes last until refresh
    }
  }, [brands]);

  const openForm = (data) => {
    setForm(data);
    setErrors({});
    window.scrollTo(0, 0);
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = (e) => {
    e.preventDefault();
    const clean = { ...form };
    Object.keys(empty).forEach((k) => (clean[k] = clean[k].trim()));

    const found = {};
    if (clean.name.length < 2) found.name = "Enter at least 2 characters.";
    else if (brands.some((b) => b.id !== clean.id && b.name.toLowerCase() === clean.name.toLowerCase()))
      found.name = "This brand name already exists.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) found.email = "Enter a valid email.";
    if (!/^\+?[0-9\s-]{7,18}$/.test(clean.phone)) found.phone = "Enter a valid phone number.";
    if (clean.website && !/^https?:\/\/[^\s]+\.[^\s]+$/.test(clean.website))
      found.website = "Start with https://, for example https://example.com";
    if (clean.description.length > 300) found.description = "Use 300 characters or fewer.";

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (clean.id) setBrands(brands.map((b) => (b.id === clean.id ? clean : b)));
    else setBrands([{ ...clean, id: Date.now() }, ...brands]);
    setForm(null);
    setSearch("");
  };

  const remove = (id) => {
    setBrands(brands.filter((b) => b.id !== id));
    if (form && form.id === id) setForm(null);
    setDeleteId(null);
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
            <button className="b-btn" type="submit">Save brand</button>
            <button className="b-btn soft" type="button" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {shown.length === 0 && <div className="d-card">No brands found. Try another name or add a brand.</div>}

      <div className="b-grid">
        {shown.map((b) => (
          <div className="d-card b-card" key={b.id}>
            <h3>{b.name}</h3>
            <p>{b.email}</p>
            <p>{b.phone}</p>
            {b.website && <p><a href={b.website} target="_blank" rel="noreferrer">Visit website</a></p>}
            {b.description && <small>{b.description}</small>}
            <span className="d-badge b-count">
              Active campaigns: {campaigns.filter((c) => c.brandId === b.id && c.status === "Active").length}
            </span>
            <div className="b-actions">
              {deleteId === b.id ? (
                <>
                  <button className="b-btn danger" onClick={() => remove(b.id)}>Yes, delete</button>
                  <button className="b-btn soft" onClick={() => setDeleteId(null)}>Keep</button>
                </>
              ) : (
                <>
                  <button className="b-btn soft" onClick={() => openForm({ ...empty, ...b })}>Edit</button>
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
