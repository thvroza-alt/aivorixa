import { useState } from "react";
import "./Brands.css";
import "./Creators.css";
import "./AIAssistant.css";

const tools = ["Strategy", "Captions", "Hashtags", "Content ideas", "Campaign ideas", "Promotion ideas"];
const platforms = {
  Facebook: { format: "photo posts and short videos", action: "Comment or message us" },
  Instagram: { format: "Reels, carousels and Stories", action: "Save this and send us a DM" },
  TikTok: { format: "short vertical videos", action: "Follow and comment" },
  YouTube: { format: "Shorts and review videos", action: "Subscribe and check the description" },
};

// Fill-in-the-blank templates. This is NOT an AI model.
function build(tool, { product, audience, goal, platform }) {
  const { format, action } = platforms[platform];
  const tag = (text) => "#" + text.replace(/[^\p{L}\p{M}\p{N}]+/gu, "");

  if (tool === "Strategy")
    return [
      `Goal: ${goal} for ${product}\nAudience: ${audience}\nPlatform: ${platform} (${format})`,
      `Week 1: Introduce ${product} and the problem it solves for ${audience}.`,
      `Week 2: Share how-to content and answer common questions.`,
      `Week 3: Work with 2 or 3 creators your audience already follows.`,
      `Week 4: Make a clear offer, then compare results with your goal.`,
    ];
  if (tool === "Captions")
    return [
      `Meet ${product}, made with ${audience} in mind. ${action}!`,
      `Still looking for the right choice? Give ${product} a look. ${action}.`,
      `${audience}, this one is for you: ${product}. What would you like to know?`,
      `A closer look at ${product}. ${action} for details.`,
    ];
  if (tool === "Hashtags")
    return [[tag(product), tag(audience), tag(platform), tag(product + "Bangladesh"), "#SmallBusiness", "#ShopLocal", "#NewArrival"].join(" ")];
  if (tool === "Content ideas")
    return [
      `Behind the scenes: how ${product} is made or packed.`,
      `Three questions ${audience} often ask about ${product}.`,
      `A step-by-step demo using ${format}.`,
      `A day with ${product}, filmed by a creator.`,
    ];
  if (tool === "Campaign ideas")
    return [
      `"First Try" campaign: creators share honest first impressions of ${product}.`,
      `"Your Turn" challenge: invite ${audience} to post how they use ${product}.`,
      `"7 Days" series: one ${platform} post a day, each showing one benefit.`,
    ];
  return [
    `Limited-time bundle: pair ${product} with a small extra.`,
    `Creator discount code, so you can track sales from each creator.`,
    `Giveaway for ${audience}: follow and comment to enter.`,
    `Referral reward for customers who bring a friend.`,
  ];
}

export default function AIAssistant() {
  const [tool, setTool] = useState(tools[0]);
  const [form, setForm] = useState({ product: "", audience: "", goal: "Brand awareness", platform: "Facebook" });
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const reset = () => {
    setResults([]);
    setError("");
    setMessage("");
  };

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    reset();
  };

  const generate = (e) => {
    e.preventDefault();
    reset();
    const product = form.product.trim();
    const audience = form.audience.trim();
    if (product.length < 2 || audience.length < 2) {
      setError("Enter a product and an audience (at least 2 characters each).");
      return;
    }
    setResults(build(tool, { ...form, product, audience }));
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied to clipboard.");
    } catch {
      setMessage("Copy failed. Press and hold the text to copy it.");
    }
  };

  const select = (name, text, options) => (
    <label>
      {text}
      <select name={name} value={form[name]} onChange={change}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <div>
      <div className="d-card s-note">
        <b>Demo feature: no AI is connected.</b> Results come from ready-made templates filled with your words. Edit them before posting.
      </div>

      <div className="s-chips">
        {tools.map((t) => (
          <button key={t} className={t === tool ? "s-chip on" : "s-chip"} onClick={() => { setTool(t); reset(); }}>
            {t}
          </button>
        ))}
      </div>

      <form className="d-card b-form c-form" onSubmit={generate} noValidate>
        <label>
          Product or brand
          <input name="product" maxLength="60" value={form.product} onChange={change} placeholder="Example: herbal face wash" />
        </label>
        <label>
          Target audience
          <input name="audience" maxLength="60" value={form.audience} onChange={change} placeholder="Example: university students" />
        </label>
        {select("platform", "Platform", Object.keys(platforms))}
        {select("goal", "Goal", ["Brand awareness", "More sales", "More followers", "Product launch"])}
        {error && <span className="b-error">{error}</span>}
        <button className="b-btn" type="submit">Create {tool.toLowerCase()}</button>
      </form>

      {results.length > 0 && (
        <div className="d-card">
          <h2 className="d-heading">{tool} (template)</h2>
          <button className="b-btn" onClick={() => copy(results.join("\n\n"))}>Copy all</button>
          <p role="status">{message}</p>
          {results.map((text) => (
            <div className="s-result" key={text}>
              {text}
              <button className="b-btn soft" onClick={() => copy(text)}>Copy</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
