import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";
import "./Creators.css";
import "./Brands.css";
import "./Analytics.css";

const money = (n) => (n < 0 ? "−" : "") + "৳" + Math.abs(n).toLocaleString("en-IN");
const label = (m) => new Date(m + "-01T00:00:00").toLocaleString("en-GB", { month: "short", year: "2-digit" });
const sum = (list, key) => list.reduce((s, x) => s + Number(x[key]), 0);
const average = (list) => (list.length ? Math.round(sum(list, "progress") / list.length) : 0);
const nextMonth = (m) => {
  const [y, n] = m.split("-").map(Number);
  return n === 12 ? `${y + 1}-01` : `${y}-${String(n + 1).padStart(2, "0")}`;
};

export default function Analytics() {
  const [records, setRecords] = useState(null);
  const [problem, setProblem] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [picked, setPicked] = useState("");

  const load = async () => {
    setProblem("");
    const results = await Promise.all([
      supabase.from("transactions").select("*"),
      supabase.from("campaigns").select("*"),
      supabase.from("creators").select("id, name"),
    ]);
    const failed = results.find((r) => r.error);
    if (failed) setProblem("Could not load: " + failed.error.message);
    else setRecords({ transactions: results[0].data, campaigns: results[1].data, creators: results[2].data });
  };

  useEffect(() => {
    load();
  }, []);

  if (problem)
    return (
      <div className="d-card" role="alert">
        <p>{problem}</p>
        <button className="b-btn" onClick={load}>Reload</button>
      </div>
    );
  if (!records) return <div className="d-card">Loading analytics...</div>;

  const { transactions, campaigns, creators } = records;

  // Every month from the first record to the last, including empty ones
  const found = [...transactions.map((t) => t.date), ...campaigns.map((c) => c.start_date)]
    .map((d) => d.slice(0, 7))
    .sort();
  const allMonths = [];
  if (found.length) {
    for (let m = found[0]; m <= found[found.length - 1]; m = nextMonth(m)) allMonths.push(m);
  }
  const start = from || allMonths[0] || "";
  const end = to || allMonths[allMonths.length - 1] || "";

  const data = allMonths.map((m) => {
    const list = transactions.filter((t) => t.date.startsWith(m));
    const revenue = sum(list.filter((t) => t.type === "Income"), "amount");
    const expense = sum(list.filter((t) => t.type === "Expense"), "amount");
    return { m, revenue, expense, profit: revenue - expense };
  });
  data.forEach((d, i) => {
    const before = i > 0 ? data[i - 1].revenue : 0;
    d.growth = before ? Math.round(((d.revenue - before) / before) * 100) : null;
  });

  const shown = data.filter((d) => d.m >= start && d.m <= end);
  const current = shown.find((d) => d.m === picked) || shown[shown.length - 1];
  const highest = Math.max(1, ...shown.flatMap((d) => [d.revenue, d.expense, Math.abs(d.profit)]));
  const height = (n) => ({ height: (Math.abs(n) / highest) * 100 + "%" });

  const inRange = campaigns.filter(
    (c) => (!to || c.start_date.slice(0, 7) <= to) && (!from || c.end_date.slice(0, 7) >= from)
  );
  const completed = inRange.filter((c) => c.status === "Completed").length;
  const performance = creators
    .map((p) => {
      const list = inRange.filter((c) => c.creator_id === p.id);
      return {
        id: p.id, name: p.name, count: list.length, budget: sum(list, "budget"),
        done: list.filter((c) => c.status === "Completed").length, progress: average(list),
      };
    })
    .sort((a, b) => b.budget - a.budget);

  const preset = (count) => {
    setFrom(count ? allMonths.slice(-count)[0] || "" : "");
    setTo("");
  };

  const monthSelect = (text, value, change) => (
    <select className="c-filter" aria-label={text} value={value} onChange={(e) => change(e.target.value)}>
      {allMonths.map((m) => <option key={m} value={m}>{text} {label(m)}</option>)}
    </select>
  );

  const chart = (title, bars) => (
    <div className="d-card">
      <h2 className="d-heading">{title}</h2>
      {shown.length === 0 && <p>No data yet. Add transactions in Finance.</p>}
      <div className="a-scroll">
        {shown.map((d) => (
          <button key={d.m} className={current?.m === d.m ? "a-col on" : "a-col"} onClick={() => setPicked(d.m)}>
            <span className="a-bars">
              {bars(d).map(([kind, value]) => <span key={kind} className={"a-bar " + kind} style={height(value)} />)}
            </span>
            <small>{label(d.m)}</small>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div className="b-tools">
        {monthSelect("From", start, (v) => { setFrom(v); if (v > end) setTo(v); })}
        {monthSelect("To", end, (v) => { setTo(v); if (v < start) setFrom(v); })}
        <button className="b-btn soft" onClick={() => preset(3)}>Last 3 months</button>
        <button className="b-btn soft" onClick={() => preset(6)}>Last 6 months</button>
        <button className="b-btn soft" onClick={() => preset(0)}>All time</button>
      </div>

      <div className="d-stats">
        <div className="d-card d-stat"><span>Total Campaigns</span><b>{inRange.length}</b></div>
        <div className="d-card d-stat"><span>Completed Campaigns</span><b>{completed}</b></div>
      </div>

      {chart("Monthly revenue growth", (d) => [["revenue", d.revenue]])}
      {current && (
        <div className="d-card">
          <b>{label(current.m)}</b> (tap a month to change)
          <p>Revenue: {money(current.revenue)}</p>
          <p>Growth from previous month: {current.growth === null ? "not available" : current.growth + "%"}</p>
          <p>Expenses: {money(current.expense)}</p>
          <p>Profit: {money(current.profit)}</p>
        </div>
      )}
      {chart("Expenses and profit", (d) => [["expense", d.expense], [d.profit < 0 ? "loss" : "profit", d.profit]])}
      <small>Light purple: expenses. Green: profit. Red: loss.</small>

      <div className="d-card">
        <h2 className="d-heading">Campaign performance</h2>
        <p>Average progress: {average(inRange)}%. Total budget: {money(sum(inRange, "budget"))}</p>
        {inRange.map((c) => (
          <div className="a-item" key={c.id}>
            <div className="d-row"><div>{c.name}<small>{money(Number(c.budget))}</small></div><span className="d-badge">{c.status}</span></div>
            <div className="d-track"><div style={{ width: c.progress + "%" }} /></div>
            <small>{c.progress}% complete</small>
          </div>
        ))}
      </div>

      <div className="d-card">
        <h2 className="d-heading">Creator performance</h2>
        {performance.map((p) => (
          <div className="a-item" key={p.id}>
            <div className="d-row"><div>{p.name}<small>{p.count} campaigns, {p.done} completed</small></div><b>{money(p.budget)}</b></div>
            <div className="d-track"><div style={{ width: p.progress + "%" }} /></div>
            <small>{p.progress}% average progress</small>
          </div>
        ))}
      </div>
    </div>
  );
            }
