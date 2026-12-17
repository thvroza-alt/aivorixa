import { useState } from "react";

const services = [
  ["Influencer campaigns", "Match brands with the right creators and track every post."],
  ["Social content", "Captions, content calendars and creative ideas."],
  ["Marketing strategy", "Clear campaign plans with budgets and deadlines."],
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

  const demo = (text) => {
    setMenuOpen(false);
    setNotice(text);
  };
  const login = () => demo("Login is coming in a later step.");
  const signup = () => demo("Sign up is coming in a later step.");

  return (
    <>
      <header>
        <a className="logo" href="#top">AIVORIXA</a>
        <button className="menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "Close" : "Menu"}
        </button>
        <nav className={menuOpen ? "open" : ""} onClick={() => setMenuOpen(false)}>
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
          <p>AIVORIXA is an AI marketing agency that plans, runs and measures creator campaigns for your brand.</p>
          <a className="btn light" href="#contact">Start a campaign</a>
        </section>

        <section id="about">
          <h2>About us</h2>
          <p>We bring brands, creators and campaigns into one place, with AI helping our team work faster.</p>
        </section>

        <section id="services">
          <h2>Services</h2>
          <div className="grid">
            {services.map(([name, text]) => (
              <article key={name}>
                <h3>{name}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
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
          <h2>Contact us</h2>
          <form onSubmit={(e) => {
            e.preventDefault();
            demo("Demo form: your message was not sent or saved.");
          }}>
            <input placeholder="Your name" required />
            <input type="email" placeholder="Your email" required />
            <textarea rows="4" placeholder="Tell us about your brand" required />
            <button className="btn">Send message</button>
          </form>
        </section>
      </main>

      <footer>© 2026 AIVORIXA. Create. Automate. Grow.</footer>

      {notice && (
        <div className="toast" role="status">
          {notice}
          <button onClick={() => setNotice("")}>OK</button>
        </div>
      )}
    </>
  );
}
