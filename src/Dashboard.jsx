import { useEffect, useState } from "react";
import "./Dashboard.css";
import Brands from "./Brands.jsx";
import Creators from "./Creators.jsx";
import Campaigns from "./Campaigns.jsx";
import Finance from "./Finance.jsx";
import Analytics from "./Analytics.jsx";
import AIAssistant from "./AIAssistant.jsx";
import Settings from "./Settings.jsx";

const pages = ["Overview", "Brands", "Creators", "Campaigns", "Finance", "Analytics", "AI Assistant", "Settings"];

// DEMO DATA: not real money or real clients
const months = [
  { name: "Jul", revenue: 220000, expenses: 150000 },
  { name: "Aug", revenue: 260000, expenses: 170000 },
  { name: "Sep", revenue: 240000, expenses: 160000 },
  { name: "Oct", revenue: 310000, expenses: 190000 },
  { name: "Nov", revenue: 360000, expenses: 220000 },
  { name: "Dec", revenue: 410000, expenses: 250000 },
];

const transactions = [
  { id: 1, title: "Payment from Demo Brand A", date: "15 Dec", amount: 120000 },
  { id: 2, title: "Creator fee: Demo Creator 1", date: "12 Dec", amount: -35000 },
  { id: 3, title: "Ad spend", date: "9 Dec", amount: -18000 },
  { id: 4, title: "Payment from Demo Brand B", date: "5 Dec", amount: 85000 },
];

const campaigns = [
  { id: 1, brandId: 1, name: "Winter Glow", brand: "Demo Brand A", progress: 70, status: "Active" },
  { id: 2, brandId: 2, name: "Campus Launch", brand: "Demo Brand B", progress: 45, status: "Active" },
  { id: 3, brandId: 3, name: "New Year Sale", brand: "Demo Brand C", progress: 20, status: "Active" },
  { id: 4, brandId: 4, name: "Autumn Stories", brand: "Demo Brand D", progress: 100, status: "Completed" },
];

const money = (n) => "৳" + n.toLocaleString("en-IN");

export default function Dashboard() {
  const [page, setPage] = useState("Overview");
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("aivorixa-theme") === '"dark"' ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("aivorixa-theme", JSON.stringify(theme));
    } catch {
      // Theme lasts until refresh
    }
  }, [theme]);

  const revenue = months.reduce((sum, m) => sum + m.revenue, 0);
  const expenses = months.reduce((sum, m) => sum + m.expenses, 0);
  const highest = Math.max(...months.map((m) => m.revenue));
  const active = campaigns.filter((c) => c.status === "Active").length;

  const stats = [
    ["Total Revenue", money(revenue), "Last 6 months"],
    ["Total Expenses", money(expenses), "Last 6 months"],
    ["Net Profit", money(revenue - expenses), "Revenue minus expenses"],
    ["Active Campaigns", active, "Running now"],
  ];

  const choose = (name) => {
    setPage(name);
    setOpen(false);
  };

  return (
    <div className={theme === "dark" ? "d-app dark" : "d-app"}>
      <aside className={open ? "d-side open" : "d-side"}>
        <div className="d-logo">AIVORIXA</div>
        {pages.map((name) => (
          <button key={name} className={page === name ? "d-item active" : "d-item"} onClick={() => choose(name)}>
            {name}
          </button>
        ))}
        <a className="d-item" href="#top">Back to website</a>
      </aside>
      {open && <div className="d-shade" onClick={() => setOpen(false)} />}

      <div className="d-main">
        <div className="d-top">
          <button className="d-menu" onClick={() => setOpen(true)}>Menu</button>
          <span className="d-badge">Demo data</span>
        </div>
        <h1 className="d-title">{page}</h1>

        {page === "Brands" ? (
          <Brands campaigns={campaigns} />
        ) : page === "Creators" ? (
          <Creators />
        ) : page === "Campaigns" ? (
          <Campaigns />
        ) : page === "Finance" ? (
          <Finance />
        ) : page === "Analytics" ? (
          <Analytics />
        ) : page === "AI Assistant" ? (
          <AIAssistant />
        ) : page === "Settings" ? (
          <Settings theme={theme} setTheme={setTheme} />
        ) : (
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
                  <div className="d-month" key={m.name}>
                    <div className="d-bars">
                      <div style={{ height: (m.revenue / highest) * 100 + "%" }} />
                      <div className="light" style={{ height: (m.expenses / highest) * 100 + "%" }} />
                    </div>
                    <small>{m.name}</small>
                  </div>
                ))}
              </div>
              <small>Latest month (Dec): {money(months[5].revenue)} revenue, {money(months[5].expenses)} expenses</small>
            </div>

            <div className="d-columns">
              <div className="d-card">
                <h2 className="d-heading">Recent transactions</h2>
                {transactions.map((t) => (
                  <div className="d-row" key={t.id}>
                    <div>{t.title}<small>{t.date}</small></div>
                    <b className={t.amount > 0 ? "d-in" : "d-out"}>
                      {t.amount > 0 ? "+" : "−"}{money(Math.abs(t.amount))}
                    </b>
                  </div>
                ))}
              </div>

              <div className="d-card">
                <h2 className="d-heading">Campaign activity</h2>
                {campaigns.map((c) => (
                  <div className="d-campaign" key={c.id}>
                    <div className="d-row">
                      <div>{c.name}<small>{c.brand}</small></div>
                      <span className="d-badge">{c.status}</span>
                    </div>
                    <div className="d-track"><div style={{ width: c.progress + "%" }} /></div>
                    <small>{c.progress}% complete</small>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
