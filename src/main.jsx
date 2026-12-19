import React, { Suspense, lazy, useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import "./Auth.css";
import { supabase, isRecovery, setRecovery, linkError, linkCheck } from "./supabase.js";

// These load only when someone opens login, the dashboard or a reset link
const Dashboard = lazy(() => import("./Dashboard.jsx"));
const Auth = lazy(() => import("./Auth.jsx"));
const ResetPassword = lazy(() => import("./ResetPassword.jsx"));

const wait = <p style={{ padding: 20 }}>Loading...</p>;

const openLink = {
  position: "fixed",
  right: 16,
  bottom: 90,
  zIndex: 2,
  background: "#2e1065",
  color: "#fff",
  borderRadius: 30,
  padding: "12px 20px",
  fontWeight: 600,
  boxShadow: "0 6px 20px rgba(46, 16, 101, 0.4)",
};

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
    return (
      <Suspense fallback={wait}>
        <ResetPassword session={resetSession} onFinish={finishReset} />
      </Suspense>
    );
  }

  if (["#dashboard", "#login", "#signup"].includes(hash)) {
    if (session === undefined) return wait;
    if (!session)
      return (
        <Suspense fallback={wait}>
          <Auth key={hash} mode={hash === "#signup" ? "signup" : "login"} />
        </Suspense>
      );
    return (
      <>
        <Suspense fallback={wait}>
          <Dashboard />
        </Suspense>
        <button className="l-logout" onClick={logout}>Log out</button>
      </>
    );
  }

  return (
    <>
      <App />
      <a href="#dashboard" style={openLink}>Open dashboard</a>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<Root />);
