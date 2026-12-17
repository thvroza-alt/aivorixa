import { useEffect, useState } from "react";
import "./Dashboard.css";
import Overview from "./Overview.jsx";
import Brands from "./Brands.jsx";
import Creators from "./Creators.jsx";
import Campaigns from "./Campaigns.jsx";
import Finance from "./Finance.jsx";
import Analytics from "./Analytics.jsx";
import AIAssistant from "./AIAssistant.jsx";
import Settings from "./Settings.jsx";

const pages = ["Overview", "Brands", "Creators", "Campaigns", "Finance", "Analytics", "AI Assistant", "Settings"];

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
          {page === "Analytics" && <span className="d-badge">Not connected yet</span>}
        </div>
        <h1 className="d-title">{page}</h1>

        {page === "Overview" && <Overview />}
        {page === "Brands" && <Brands />}
        {page === "Creators" && <Creators />}
        {page === "Campaigns" && <Campaigns />}
        {page === "Finance" && <Finance />}
        {page === "Analytics" && <Analytics />}
        {page === "AI Assistant" && <AIAssistant />}
        {page === "Settings" && <Settings theme={theme} setTheme={setTheme} />}
      </div>
    </div>
  );
}
