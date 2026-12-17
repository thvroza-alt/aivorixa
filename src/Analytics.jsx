import { useState } from "react";
import "./Creators.css";
import "./Brands.css";
import "./Analytics.css";

// DEMO DATA, used only if a page has not saved anything yet
const demoTransactions = [
  ["07", 220000, 150000], ["08", 260000, 170000], ["09", 240000, 160000],
  ["10", 310000, 190000], ["11", 360000, 220000], ["12", 410000, 250000],
].flatMap(([m, income, expense]) => [
  { date: `2026-${m}-10`, type: "Income", amount: income },
  { date: `2026-${m}-20`, type: "Expense", amount: expense },
]);
const demoCampaigns = [
  ["Winter Glow", "1", 150000, "2026-12-01", "2026-12-31", "Active", 70],
  ["Campus Launch", "2", 90000, "2026-12-05", "2027-01-10", "Active", 45],
  ["New Year Sale", "3", 120000, "2026-12-10", "2027-01-05", "Active", 20],
  ["Autumn Stories", "4", 60000, "2026-10-01", "2026-11-15", "Completed", 100],
].map(([name, creatorId, budget, start, end, status, progress], i) => ({ id: i + 1, name, creatorId, budget, start, end, status, progress }));
const demoCreators = [1, 2, 3, 4].map((n) => ({ id: n, name: "Demo Creator " + n }));

function load(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

const money = (n) => (n < 0 ? "−" : "") + "৳" + Math.abs(n).toLocaleString("en-IN");
const label = (m) => new Date(m + "-01T00:00:00").toLocaleString("en-GB", { month: "short", year: "2-digit" });
const sum = (list, key) => list.reduce((s, x) => s + Number(x[key]), 0);
const average = (list) => (list.length ? Math.round(sum(list, "progress") / list.length) : 0);

export default function Analytics() {
  const [transactions] = useState(() => load("aivorixa-transactions", demoTransactions));
  const [campaigns] = useState(() => load("aivorixa-campaigns", demoCampaigns));
  const [creators] = useState(() => load("aivorixa-creators", demoCreators));
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [picked, setPicked] = useState("");

  const allMonths = [...new Set([
    ...transactions.map((t) => t.date.slice(0, 7)),
    ...campaigns.map((c) => c.start.slice(0, 7)),
  ])].sort();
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
    (c) => (!to || c.start.slice(0, 7) <= to) && (!from || c.end.slice(0, 7) >= from)
  );
  const completed = inRange.filter((c) => c.status === "Completed").length;

  const performance = creators
    .map((p) => {
      const list = inRange.filter((c) => String(c.creatorId) === String(p.id));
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
      {shown.length === 0 && <p>No data for these dates.</p>}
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
