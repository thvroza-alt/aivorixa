import { useEffect, useState } from "react";
import "./Brands.css";
import "./Creators.css";
import "./Finance.css";

const KEY = "aivorixa-transactions";
const categories = {
  Income: ["Brand payment", "Other income"],
  Expense: ["Creator payment", "Advertising", "Salaries", "Office", "Software", "Other"],
};
const empty = { title: "", type: "Income", category: "", amount: "", date: "" };

// DEMO DATA: not real money
const rows = [
  ["2026-07-10", "Income", "Brand payment", "Demo Brand A campaign", 220000],
  ["2026-07-18", "Expense", "Creator payment", "Creator fees", 70000],
  ["2026-07-28", "Expense", "Salaries", "Team salaries", 80000],
  ["2026-08-10", "Income", "Brand payment", "Demo Brand B campaign", 260000],
  ["2026-08-18", "Expense", "Creator payment", "Creator fees", 85000],
  ["2026-08-28", "Expense", "Salaries", "Team salaries", 85000],
  ["2026-09-10", "Income", "Brand payment", "Demo Brand C campaign", 240000],
  ["2026-09-18", "Expense", "Creator payment", "Creator fees", 75000],
  ["2026-09-28", "Expense", "Salaries", "Team salaries", 85000],
  ["2026-10-10", "Income", "Brand payment", "Demo Brand D campaign", 310000],
  ["2026-10-18", "Expense", "Creator payment", "Creator fees", 100000],
  ["2026-10-28", "Expense", "Salaries", "Team salaries", 90000],
  ["2026-11-10", "Income", "Brand payment", "Demo Brand A campaign", 360000],
  ["2026-11-18", "Expense", "Creator payment", "Creator fees", 125000],
  ["2026-11-28", "Expense", "Salaries", "Team salaries", 95000],
  ["2026-12-02", "Income", "Brand payment", "Demo Brand C campaign", 205000],
  ["2026-12-03", "Expense", "Salaries", "Team salaries", 150000],
  ["2026-12-05", "Income", "Brand payment", "Payment from Demo Brand B", 85000],
  ["2026-12-08", "Expense", "Office", "Office rent", 47000],
  ["2026-12-09", "Expense", "Advertising", "Ad spend", 18000],
  ["2026-12-12", "Expense", "Creator payment", "Creator fee: Demo Creator 1", 35000],
  ["2026-12-15", "Income", "Brand payment", "Payment from Demo Brand A", 120000],
];
const demo = rows.map(([date, type, category, title, amount], i) => ({ id: i + 1, date, type, category, title, amount: String(amount) }));

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : demo;
  } catch {
    return demo;
  }
}

const money = (n) => (n < 0 ? "−" : "") + "৳" + Math.abs(n).toLocaleString("en-IN");
const total = (list, type) => list.filter((t) => t.type === type).reduce((s, t) => s + Number(t.amount), 0);

export default function Finance() {
  const [items, setItems] = useState(load);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [category, setCategory] = useState("All");
  const [month, setMonth] = useState("All");
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // Storage is blocked or full: changes last until refresh
    }
  }, [items]);

  const openForm = (data) => {
    setForm(data);
    setErrors({});
    window.scrollTo(0, 0);
  };

  const change = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    if (e.target.name === "type") next.category = "";
    setForm(next);
  };

  const save = (e) => {
    e.preventDefault();
    const clean = { ...form, title: form.title.trim() };
    const found = {};
    if (clean.title.length < 2) found.title = "Enter at least 2 characters.";
    if (!clean.category) found.category = "Choose a category.";
    if (!/^\d{1,10}$/.test(clean.amount) || Number(clean.amount) <= 0) found.amount = "Enter an amount above 0, digits only.";
    if (!clean.date) found.date = "Choose a date.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (clean.id) setItems(items.map((t) => (t.id === clean.id ? clean : t)));
    else setItems([{ ...clean, id: Date.now() }, ...items]);
    setForm(null);
    setSearch("");
    setType("All");
    setCategory("All");
    setMonth("All");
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
            <button className="b-btn" type="submit">Save transaction</button>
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
        {shown.length === 0 && <p>No transactions found. Change your filters or add one.</p>}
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
                  <button className="b-btn danger" onClick={() => { setItems(items.filter((x) => x.id !== t.id)); if (form?.id === t.id) setForm(null); setDeleteId(null); }}>Yes, delete</button>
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
