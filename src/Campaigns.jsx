import { useEffect, useState } from "react";
import "./Brands.css";
import "./Creators.css";
import "./Campaigns.css";

const KEY = "aivorixa-campaigns";
const statuses = ["Planned", "Active", "Completed", "Cancelled"];
const empty = { name: "", brandId: "", creatorId: "", budget: "", start: "", end: "", status: "Planned", progress: "0" };

// DEMO DATA: not real campaigns
const demoCampaigns = [
  ["Winter Glow", 1, "150000", "2026-12-01", "2026-12-31", "Active", "70"],
  ["Campus Launch", 2, "90000", "2026-12-05", "2027-01-10", "Active", "45"],
  ["New Year Sale", 3, "120000", "2026-12-10", "2027-01-05", "Active", "20"],
  ["Autumn Stories", 4, "60000", "2026-10-01", "2026-11-15", "Completed", "100"],
].map(([name, n, budget, start, end, status, progress], i) => ({
  id: i + 1, name, brandId: String(n), creatorId: String(n), budget, start, end, status, progress,
}));

const starter = (prefix, list) => list.map((x, i) => ({ id: i + 1, name: prefix + x }));
const demoBrands = starter("Demo Brand ", ["A", "B", "C", "D"]);
const demoCreators = starter("Demo Creator ", [1, 2, 3, 4]);

function load(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState(() => load(KEY, demoCampaigns));
  const [brands] = useState(() => load("aivorixa-brands", demoBrands));
  const [creators] = useState(() => load("aivorixa-creators", demoCreators));
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(campaigns));
    } catch {
      // Storage is blocked or full: changes last until refresh
    }
  }, [campaigns]);

  const find = (list, id) => list.find((x) => String(x.id) === id);

  const openForm = (data) => {
    setForm({
      ...data,
      brandId: find(brands, data.brandId) ? data.brandId : "",
      creatorId: find(creators, data.creatorId) ? data.creatorId : "",
    });
    setErrors({});
    window.scrollTo(0, 0);
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = (e) => {
    e.preventDefault();
    const clean = { ...form, name: form.name.trim() };

    const found = {};
    if (clean.name.length < 2) found.name = "Enter at least 2 characters.";
    if (!clean.brandId) found.brandId = "Choose a brand.";
    if (!clean.creatorId) found.creatorId = "Choose a creator.";
    if (!/^\d{1,10}$/.test(clean.budget) || Number(clean.budget) <= 0)
      found.budget = "Enter an amount above 0, digits only.";
    if (!clean.start) found.start = "Choose a start date.";
    if (!clean.end) found.end = "Choose an end date.";
    else if (clean.start && clean.end < clean.start) found.end = "End date cannot be before the start date.";
    if (!/^\d{1,3}$/.test(clean.progress) || Number(clean.progress) > 100)
      found.progress = "Enter a number from 0 to 100.";

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (clean.id) setCampaigns(campaigns.map((c) => (c.id === clean.id ? clean : c)));
    else setCampaigns([{ ...clean, id: Date.now() }, ...campaigns]);
    setForm(null);
    setSearch("");
    setFilter("All");
  };

  const remove = (id) => {
    setCampaigns(campaigns.filter((c) => c.id !== id));
    if (form && form.id === id) setForm(null);
    setDeleteId(null);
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
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
      {error(name)}
    </label>
  );

  const shown = campaigns.filter(
    (c) =>
      c.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (filter === "All" || c.status === filter)
  );

  return (
    <div>
      <div className="b-tools">
        <input placeholder="Search by campaign name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="c-filter" aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="b-btn" onClick={() => openForm(empty)}>Add New Campaign</button>
      </div>

      {form && (
        <form className="d-card b-form c-form" onSubmit={save} noValidate>
          <h2 className="d-heading">{form.id ? "Edit campaign" : "New campaign"}</h2>
          {field("name", "Campaign Name")}
          {select("brandId", "Brand", brands)}
          {select("creatorId", "Creator", creators)}
          {field("budget", "Campaign Budget (BDT)", "text", "numeric")}
          <div className="m-dates">
            {field("start", "Start Date", "date")}
            {field("end", "End Date", "date")}
          </div>
          <label>
            Campaign Status
            <select name="status" value={form.status} onChange={change}>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          {field("progress", "Campaign Progress (%)", "text", "numeric")}
          <div className="b-actions">
            <button className="b-btn" type="submit">Save campaign</button>
            <button className="b-btn soft" type="button" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {shown.length === 0 && <div className="d-card">No campaigns found. Change your search or add a campaign.</div>}

      <div className="b-grid">
        {shown.map((c) => (
          <div className="d-card b-card" key={c.id}>
            <h3>{c.name}</h3>
            <span className={"d-badge m-status " + c.status}>{c.status}</span>
            <p>Brand: {find(brands, c.brandId)?.name || "Removed brand"}</p>
            <p>Creator: {find(creators, c.creatorId)?.name || "Removed creator"}</p>
            <span className="m-budget">৳{Number(c.budget).toLocaleString("en-IN")}</span>
            <small>{c.start} to {c.end}</small>
            <div className="d-track"><div style={{ width: c.progress + "%" }} /></div>
            <small>{c.progress}% complete</small>
            <div className="b-actions">
              {deleteId === c.id ? (
                <>
                  <button className="b-btn danger" onClick={() => remove(c.id)}>Yes, delete</button>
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
