import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";

const money = (n) => (n < 0 ? "−" : "") + "৳" + Math.abs(n).toLocaleString("en-IN");

// The last six calendar months, ending with this month
function lastSixMonths() {
  const now = new Date();
  return [5, 4, 3, 2, 1, 0].map((back) => {
    const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
    return {
      key: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"),
      name: d.toLocaleString("en-GB", { month: "short" }),
    };
  });
}

export default function Overview() {
  const [data, setData] = useState(null);
  const [problem, setProblem] = useState("");

  const load = async () => {
    setProblem("");
    const results = await Promise.all([
      supabase.from("transactions").select("*").order("date", { ascending: false }).order("id", { ascending: false }),
      supabase.from("campaigns").select("*").order("id", { ascending: false }),
      supabase.from("brands").select("id, name"),
    ]);
    const failed = results.find((r) => r.error);
    if (failed) setProblem("Could not load: " + failed.error.message);
    else setData({ transactions: results[0].data, campaigns: results[1].data, brands: results[2].data });
  };

  useEffect(() => {
    load();
  }, []);

  if (problem)
    return (
      <div className="d-card" role="alert">
        <p>{problem}</p>
        <button className="d-menu" onClick={load}>Reload</button>
      </div>
    );
  if (!data) return <div className="d-card">Loading your dashboard...</div>;

  const { transactions, campaigns, brands } = data;
  const sum = (list, type) => list.filter((t) => t.type === type).reduce((s, t) => s + Number(t.amount), 0);
  const months = lastSixMonths().map((m) => {
    const list = transactions.filter((t) => t.date.startsWith(m.key));
    return { ...m, revenue: sum(list, "Income"), expenses: sum(list, "Expense") };
  });
  const revenue = months.reduce((s, m) => s + m.revenue, 0);
  const expenses = months.reduce((s, m) => s + m.expenses, 0);
  const highest = Math.max(1, ...months.flatMap((m) => [m.revenue, m.expenses]));
  const latest = months[5];

  const stats = [
    ["Total Revenue", money(revenue), "Last 6 months"],
    ["Total Expenses", money(expenses), "Last 6 months"],
    ["Net Profit", money(revenue - expenses), "Revenue minus expenses"],
    ["Active Campaigns", campaigns.filter((c) => c.status === "Active").length, "Running now"],
  ];

  return (
    <>
      <div className="d-stats">
        {stats.map(([label, value, note]) => (
          <div className="d-card d-stat" key={label}>
            <span>{label}</span>
            <b>{value}</b>
            <small>{note}</small>
          </div>
        ))}
      </div>

      <div className="d-card">
        <h2 className="d-heading">Revenue and expenses</h2>
        <div className="d-legend"><i /> Revenue <i className="light" /> Expenses</div>
        <div className="d-chart">
          {months.map((m) => (
            <div className="d-month" key={m.key}>
              <div className="d-bars">
                <div style={{ height: (m.revenue / highest) * 100 + "%" }} />
                <div className="light" style={{ height: (m.expenses / highest) * 100 + "%" }} />
              </div>
              <small>{m.name}</small>
            </div>
          ))}
        </div>
        <small>{latest.name}: {money(latest.revenue)} revenue, {money(latest.expenses)} expenses</small>
      </div>

      <div className="d-columns">
        <div className="d-card">
          <h2 className="d-heading">Recent transactions</h2>
          {transactions.length === 0 && <p>No transactions yet.</p>}
          {transactions.slice(0, 4).map((t) => (
            <div className="d-row" key={t.id}>
              <div>{t.title}<small>{t.date}</small></div>
              <b className={t.type === "Income" ? "d-in" : "d-out"}>
                {t.type === "Income" ? "+" : "−"}{money(Number(t.amount))}
              </b>
            </div>
          ))}
        </div>

        <div className="d-card">
          <h2 className="d-heading">Campaign activity</h2>
          {campaigns.length === 0 && <p>No campaigns yet.</p>}
          {campaigns.slice(0, 4).map((c) => (
            <div className="d-campaign" key={c.id}>
              <div className="d-row">
                <div>{c.name}<small>{brands.find((b) => b.id === c.brand_id)?.name || "Removed brand"}</small></div>
                <span className="d-badge">{c.status}</span>
              </div>
              <div className="d-track"><div style={{ width: c.progress + "%" }} /></div>
              <small>{c.progress}% complete</small>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
