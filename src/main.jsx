import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import Dashboard from "./Dashboard.jsx";
import Auth from "./Auth.jsx";
import ResetPassword from "./ResetPassword.jsx";
import { supabase, isRecovery, setRecovery, linkError, linkCheck } from "./supabase.js";

function Root() {
  const [hash, setHash] = useState(window.location.hash);
  const [session, setSession] = useState(supabase ? undefined : null);
  const [resetting, setResetting] = useState(isRecovery());
  const [linkFailed, setLinkFailed] = useState(undefined);

  useEffect(() => {
    linkCheck.then(setLinkFailed);
    const update = () => {
      setHash(window.location.hash);
      if (["#dashboard", "#login", "#signup"].includes(window.location.hash)) window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecovery(true);
        setResetting(true);
      }
      setSession(next);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const logout = async () => {
    await supabase.auth.signOut({ scope: "local" });
    window.location.hash = "#login";
  };

  const finishReset = () => {
    setRecovery(false);
    setResetting(false);
    window.location.hash = "#login";
  };

  if (resetting) {
    if (!supabase) return <p style={{ padding: 20 }}>Supabase variables are missing in Vercel. Add them and redeploy.</p>;
    const resetSession = linkFailed === undefined ? undefined : linkError || linkFailed ? null : session;
    return <ResetPassword session={resetSession} onFinish={finishReset} />;
  }

  if (["#dashboard", "#login", "#signup"].includes(hash)) {
    if (session === undefined) return <p style={{ padding: 20 }}>Loading...</p>;
    if (!session) return <Auth key={hash} mode={hash === "#signup" ? "signup" : "login"} />;
    return (
      <>
        <Dashboard />
        <button className="l-logout" onClick={logout}>Log out</button>
      </>
    );
  }

  return (
    <>
      <App />
      <a className="d-open" href="#dashboard">Open dashboard</a>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<Root />);
