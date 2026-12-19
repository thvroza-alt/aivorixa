import { useState } from "react";
import { supabase } from "./supabase.js";

const services = [
  ["Influencer marketing", "Match your brand with creators your audience follows, and track every campaign from brief to results."],
  ["Social media marketing", "Plan and manage content for Facebook, Instagram, TikTok and YouTube."],
  ["Content creation", "Captions, content ideas and content calendars that fit your brand."],
  ["AI-assisted marketing strategy", "Clear campaign plans with budgets and deadlines, drafted faster with AI tools."],
];

// Demo prices only. No real payments happen on this site.
const plans = [
  ["Starter", "৳10,000", "1 campaign a month, up to 3 creators"],
  ["Growth", "৳30,000", "4 campaigns a month, up to 15 creators"],
  ["Scale", "Custom", "Unlimited campaigns and a dedicated manager"],
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);

  const login = () => (window.location.hash = "#login");
  const signup = () => (window.location.hash = "#signup");

  const send = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    if (data.get("company")) return; // hidden spam trap
    const row = {
      name: data.get("name").trim(),
      email: data.get("email").trim(),
      message: data.get("message").trim(),
    };
    if (row.name.length < 2) return setNotice("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) return setNotice("Please enter a valid email.");
    if (row.message.length < 5) return setNotice("Please write a longer message.");
    if (!supabase) return setNotice("The form is not set up yet.");

    setSending(true);
    try {
      const { error } = await supabase.from("contact_messages").insert(row);
      if (error) setNotice("Your message could not be sent. Please try again.");
      else {
        form.reset();
        setNotice("Thank you! Your message was sent.");
      }
    } catch {
      setNotice("Could not connect. Check your internet.");
    }
    setSending(false);
  };

  return (
    <>
      <header>
        <a className="logo" href="#top">AIVORIXA</a>
        <button className="menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "Close" : "Menu"}
        </button>
        <nav aria-label="Main" className={menuOpen ? "open" : ""} onClick={() => setMenuOpen(false)}>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#pricing">Pricing</a>
          <a href="#contact">Contact</a>
          <button className="link" onClick={login}>Log in</button>
          <button className="btn" onClick={signup}>Sign up</button>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <h1>Create.<br />Automate.<br />Grow.</h1>
          <p>AIVORIXA is a digital and AI marketing agency in Dhaka, Bangladesh. We plan, run and measure influencer campaigns, social media marketing and content for your brand.</p>
          <a className="btn light" href="#contact">Start a campaign</a>
        </section>

        <section id="about">
          <h2>About AIVORIXA</h2>
          <p>AIVORIXA is a Dhaka-based marketing agency. We bring brands, creators and campaigns together in one place, and use AI tools to help our team plan and write faster.</p>
        </section>

        <section id="services">
          <h2>Our digital marketing services</h2>
          <div className="grid">
            {services.map(([name, text]) => (
              <article key={name}>
                <h3>{name}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <p style={{ marginTop: 16 }}><a className="btn" href="#contact">Talk to us about your brand</a></p>
        </section>

        <section id="pricing">
          <h2>Pricing</h2>
          <p className="demo">Demo prices for testing only</p>
          <div className="grid">
            {plans.map(([name, price, text]) => (
              <article key={name}>
                <h3>{name}</h3>
                <strong>{price}</strong>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="contact">
          <h2>Contact AIVORIXA in Dhaka</h2>
          <p style={{ marginBottom: 14 }}>Send us a message about your brand and your goals.</p>
          <form onSubmit={send} noValidate>
            <input name="name" aria-label="Your name" placeholder="Your name" maxLength="80" />
            <input name="email" type="email" aria-label="Your email" placeholder="Your email" maxLength="120" />
            <textarea name="message" rows="4" aria-label="Your message" placeholder="Tell us about your brand" maxLength="1000" />
            <input name="company" tabIndex="-1" autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
            <button className="btn" disabled={sending}>{sending ? "Sending..." : "Send message"}</button>
            <small>We use your details only to reply to you.</small>
          </form>
        </section>
      </main>

      <footer>
        <p style={{ marginBottom: 8 }}>
          <a href="#about">About</a> · <a href="#services">Services</a> · <a href="#contact">Contact</a> · <a href="#login">Log in</a>
        </p>
        © 2026 AIVORIXA, digital marketing agency in Dhaka, Bangladesh. Create. Automate. Grow.
      </footer>

      {notice && (
        <div className="toast" role="status">
          {notice}
          <button onClick={() => setNotice("")}>OK</button>
        </div>
      )}
    </>
  );
}
