import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import Dashboard from "./Dashboard.jsx";

function Root() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const update = () => {
      setHash(window.location.hash);
      if (window.location.hash === "#dashboard") window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  if (hash === "#dashboard") return <Dashboard />;

  return (
    <>
      <App />
      <a className="d-open" href="#dashboard">View demo dashboard</a>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<Root />);
