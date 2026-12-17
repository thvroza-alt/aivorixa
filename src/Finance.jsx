import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";
import "./Brands.css";
import "./Creators.css";
import "./Finance.css";

const categories = {
  Income: ["Brand payment", "Other income"],
  Expense: ["Creator payment", "Advertising", "Salaries", "Office", "Software", "Other"],
};
const empty = { title: "", type: "Income", category: "", amount: "", date: "" };

const money = (n) => (n < 0 ? "−" : "") + "৳" + Math.abs(n).toLocaleString("en-IN");
const total = (list, type) => list.filter((t) => t.type === type).reduce((s, t) => s + Number(t.amount), 0);

export default function Finance() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [category, setCategory] = useState("All");
  const [month, setMonth] = useState("All");
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    setLoading(true);
    setProblem("");
    const { data, error } = await supabase.from("transactions").select("*").order("date", { ascending: false });
    if (error) setProblem("Could not load: " + error.message);
    else setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openForm = (data) => {
    setForm({ ...data, amount: String(data.amount) });
    setErrors({});
    window.scrollTo(0, 0);
  };

  const change = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    if (e.target.name === "type") next.category = "";
    setForm(next);
  };

  const save = async (e) => {
    e.preventDefault();
    const title = form.title.trim();
    const found = {};
    if (title.length < 2) found.title = "Enter at least 2 characters.";
    if (!form.category) found.category = "Choose a category.";
    if (!/^\d{1,10}$/.test(form.amount) || Number(form.amount) <= 0) found.amount = "Enter an amount above 0, digits only.";
    if (!form.date) found.date = "Choose a date.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const row = { title, type: form.type, category: form.category, amount: Number(form.amount), date: form.date };
    setBusy(true);
    setProblem("");
    const table = supabase.from("transactions");
    const query = form.id ? table.update(row).eq("id", form.id) : table.insert(row);
    const { data, error } = await query.select().single();
    setBusy(false);
    if (error) return setProblem("Could not save: " + error.message);

    setItems((old) => (form.id ? old.map((t) => (t.id === data.id ? data : t)) : [data, ...old]));
    setForm(null);
    setSearch("");
    setType("All");
    setCategory("All");
    setMonth("All");
  };

  const remove = async (id) => {
    setBusy(true);
    setProblem("");
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    setBusy(false);
    setDeleteId(null);
    if (error) return setProblem("Could not delete: " + error.message);
    setItems((old) => old.filter((t) => t.id !== id));
    if (form?.id === id) setForm(null);
  };

  const error = (name) => errors[name] && <span className="b-error">{errors[name]}</span>;

  const field = (name, label, inputType = "text", mode) => (
    <label>
      {label}
      <input name={name} type={inputType} inputMode={mode} value={form[name]} onChange={change} />
      {error(name)}
    </label>
  );

  const filterBox = (label, value, set, options) => (
    <select className="c-filter" aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
      <option value="All">{label}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  const months = [...new Set(items.map((t) => t.date.slice(0, 7)))].sort();
  const chart = months.slice(-6).map((m) => {
    const list = items.filter((t) => t.date.startsWith(m));
    return { m, income: total(list, "Income"), expense: total(list, "Expense") };
  });
  const highest = Math.max(1, ...chart.flatMap((c) => [c.income, c.expense]));

  const shown = items
    .filter(
      (t) =>
        t.title.toLowerCase().includes(search.trim().toLowerCase()) &&
        (type === "All" || t.type === type) &&
        (category === "All" || t.category === category) &&
        (month === "All" || t.date.startsWith(month))
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const income = total(shown, "Income");
  const expense = total(shown, "Expense");

  return (
    <div>
      <div className="b-tools">
        <button className="b-btn" onClick={() => openForm(empty)}>Add Transaction</button>
      </div>

      {problem && (
        <div className="d-card" role="alert">
          <p className="b-error">{problem}</p>
          <button className="b-btn soft" onClick={load}>Reload</button>
        </div>
      )}

      {form && (
        <form className="d-card b-form c-form" onSubmit={save} noValidate>
          <h2 className="d-heading">{form.id ? "Edit transaction" : "New transaction"}</h2>
          <label>
            Type
            <select name="type" value={form.type} onChange={change}>
              <option>Income</option>
              <option>Expense</option>
            </select>
          </label>
          {field("title", "Description")}
          <label>
            Category
            <select name="category" value={form.category} onChange={change}>
              <option value="">Choose one</option>
              {categories[form.type].map((c) => <option key={c}>{c}</option>)}
            </select>
            {error("category")}
          </label>
          {field("amount", "Amount (BDT)", "text", "numeric")}
          {field("date", "Date", "date")}
          <div className="b-actions">
            <button className="b-btn" type="submit" disabled={busy}>{busy ? "Saving..." : "Save transaction"}</button>
            <button className="b-btn soft" type="button" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="b-tools">
        <input placeholder="Search transactions" value={search} onChange={(e) => setSearch(e.target.value)} />
        {filterBox("All types", type, setType, ["Income", "Expense"])}
        {filterBox("All categories", category, setCategory, [...categories.Income, ...categories.Expense])}
        {filterBox("All months", month, setMonth, months)}
      </div>

      <small>Totals for the transactions shown below</small>
      <div className="d-stats f-stats">
        <div className="d-card d-stat"><span>Income</span><b>{money(income)}</b></div>
        <div className="d-card d-stat"><span>Expenses</span><b>{money(expense)}</b></div>
        <div className="d-card d-stat"><span>Profit</span><b>{money(income - expense)}</b></div>
      </div>

      <div className="d-card">
        <h2 className="d-heading">Monthly income and expenses</h2>
        <div className="d-legend"><i /> Income <i className="light" /> Expenses</div>
        <div className="d-chart">
          {chart.map((c) => (
            <div className="d-month" key={c.m}>
              <div className="d-bars">
                <div style={{ height: (c.income / highest) * 100 + "%" }} />
                <div className="light" style={{ height: (c.expense / highest) * 100 + "%" }} />
              </div>
              <small>{c.m.slice(5)}/{c.m.slice(2, 4)}</small>
            </div>
          ))}
        </div>
      </div>

      <div className="d-card">
        <h2 className="d-heading">Transaction history ({shown.length})</h2>
        {loading && <p>Loading transactions...</p>}
        {!loading && !problem && shown.length === 0 && <p>No transactions found. Add one.</p>}
        {shown.map((t) => (
          <div className="f-item" key={t.id}>
            <div className="d-row">
              <div>{t.title}<small>{t.date}, {t.category}</small></div>
              <b className={t.type === "Income" ? "d-in" : "d-out"}>
                {t.type === "Income" ? "+" : "−"}{money(Number(t.amount))}
              </b>
            </div>
            <div className="b-actions">
              {deleteId === t.id ? (
                <>
                  <button className="b-btn danger" disabled={busy} onClick={() => remove(t.id)}>Yes, delete</button>
                  <button className="b-btn soft" onClick={() => setDeleteId(null)}>Keep</button>
                </>
              ) : (
                <>
                  <button className="b-btn soft" onClick={() => openForm(t)}>Edit</button>
                  <button className="b-btn soft" onClick={() => setDeleteId(t.id)}>Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
                                       }
