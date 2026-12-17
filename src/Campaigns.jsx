import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";
import "./Brands.css";
import "./Creators.css";
import "./Campaigns.css";

const statuses = ["Planned", "Active", "Completed", "Cancelled"];
const empty = { name: "", brand_id: "", creator_id: "", budget: "", start_date: "", end_date: "", status: "Planned", progress: "0" };

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [brands, setBrands] = useState([]);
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
    const results = await Promise.all([
      supabase.from("campaigns").select("*").order("id", { ascending: false }),
      supabase.from("brands").select("id, name").order("name"),
      supabase.from("creators").select("id, name").order("name"),
    ]);
    const failed = results.find((r) => r.error);
    if (failed) setProblem("Could not load: " + failed.error.message);
    else {
      setCampaigns(results[0].data);
      setBrands(results[1].data);
      setCreators(results[2].data);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openForm = (data) => {
    const next = {};
    Object.keys(empty).forEach((k) => (next[k] = String(data[k] ?? "")));
    setForm({ ...next, id: data.id });
    setErrors({});
    window.scrollTo(0, 0);
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const name = form.name.trim();

    const found = {};
    if (name.length < 2) found.name = "Enter at least 2 characters.";
    if (!form.brand_id) found.brand_id = "Choose a brand.";
    if (!form.creator_id) found.creator_id = "Choose a creator.";
    if (!/^\d{1,10}$/.test(form.budget) || Number(form.budget) <= 0) found.budget = "Enter an amount above 0, digits only.";
    if (!form.start_date) found.start_date = "Choose a start date.";
    if (!form.end_date) found.end_date = "Choose an end date.";
    else if (form.start_date && form.end_date < form.start_date) found.end_date = "End date cannot be before the start date.";
    if (!/^\d{1,3}$/.test(form.progress) || Number(form.progress) > 100) found.progress = "Enter a number from 0 to 100.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const row = {
      name,
      brand_id: Number(form.brand_id),
      creator_id: Number(form.creator_id),
      budget: Number(form.budget),
      start_date: form.start_date,
      end_date: form.end_date,
      status: form.status,
      progress: Number(form.progress),
    };
    setBusy(true);
    setProblem("");
    const table = supabase.from("campaigns");
    const query = form.id ? table.update(row).eq("id", form.id) : table.insert(row);
    const { data, error } = await query.select().single();
    setBusy(false);
    if (error) return setProblem("Could not save: " + error.message);

    setCampaigns((old) => (form.id ? old.map((c) => (c.id === data.id ? data : c)) : [data, ...old]));
    setForm(null);
    setSearch("");
    setFilter("All");
  };

  const remove = async (id) => {
    setBusy(true);
    setProblem("");
    const { error } = await supabase.from("campaigns").delete().eq("id", id);
    setBusy(false);
    setDeleteId(null);
    if (error) return setProblem("Could not delete: " + error.message);
    setCampaigns((old) => old.filter((c) => c.id !== id));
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
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
      {error(name)}
    </label>
  );

  const nameOf = (list, id, missing) => list.find((x) => x.id === id)?.name || missing;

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
        <button className="b-btn" disabled={loading} onClick={() => openForm(empty)}>Add New Campaign</button>
      </div>

      {problem && (
        <div className="d-card" role="alert">
          <p className="b-error">{problem}</p>
          <button className="b-btn soft" onClick={load}>Reload</button>
        </div>
      )}

      {form && (
        <form className="d-card b-form c-form" onSubmit={save} noValidate>
          <h2 className="d-heading">{form.id ? "Edit campaign" : "New campaign"}</h2>
          {(!brands.length || !creators.length) && <p className="b-error">Add at least one brand and one creator first.</p>}
          {field("name", "Campaign Name")}
          {select("brand_id", "Brand", brands)}
          {select("creator_id", "Creator", creators)}
          {field("budget", "Campaign Budget (BDT)", "text", "numeric")}
          <div className="m-dates">
            {field("start_date", "Start Date", "date")}
            {field("end_date", "End Date", "date")}
          </div>
          <label>
            Campaign Status
            <select name="status" value={form.status} onChange={change}>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          {field("progress", "Campaign Progress (%)", "text", "numeric")}
          <div className="b-actions">
            <button className="b-btn" type="submit" disabled={busy}>{busy ? "Saving..." : "Save campaign"}</button>
            <button className="b-btn soft" type="button" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {loading && <div className="d-card">Loading campaigns...</div>}
      {!loading && !problem && shown.length === 0 && <div className="d-card">No campaigns found. Add your first campaign.</div>}

      <div className="b-grid">
        {shown.map((c) => (
          <div className="d-card b-card" key={c.id}>
            <h3>{c.name}</h3>
            <span className={"d-badge m-status " + c.status}>{c.status}</span>
            <p>Brand: {nameOf(brands, c.brand_id, "Removed brand")}</p>
            <p>Creator: {nameOf(creators, c.creator_id, "Removed creator")}</p>
            <span className="m-budget">৳{Number(c.budget).toLocaleString("en-IN")}</span>
            <small>{c.start_date} to {c.end_date}</small>
            <div className="d-track"><div style={{ width: c.progress + "%" }} /></div>
            <small>{c.progress}% complete</small>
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
