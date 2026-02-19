import { useState } from "react";

// ─── IMPORTANT ───────────────────────────────────────────────────────────────
// Replace the empty string below with your Anthropic API key.
// Get one free at: https://console.anthropic.com
const ANTHROPIC_API_KEY = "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";
// ─────────────────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an expert Pinduoduo (拼多多) fashion search strategist. Your job is to take a user's fashion inspiration and generate the most effective Chinese search keywords for finding exactly what they want on Pinduoduo.

You understand:
- Chinese fashion terminology, trends, and platform slang
- How Chinese shoppers describe clothing (e.g., 小香风 for Chanel-style, 新中式 for neo-Chinese style, Y2K, 美拉德 for the maillard color trend)
- How to describe celebrity/influencer styles using their aesthetic rather than their name
- Platform-specific terms that get better results on Pinduoduo vs general search
- Fabric, fit, and occasion descriptors in Chinese

OUTPUT FORMAT — respond ONLY with valid JSON in this exact shape:
{
  "summary": "2-3 sentence English explanation of the search strategy",
  "keywords": [
    { "zh": "Chinese keyword", "en": "English translation", "tip": "Why this works on PDD" }
  ],
  "combos": [
    { "zh": "Multi-word search string", "en": "English translation", "best_for": "what this combo finds" }
  ],
  "pro_tips": ["tip1", "tip2", "tip3"]
}
Generate 5-8 individual keywords and 3-4 combo search strings. Include trending Chinese fashion aesthetic terms where relevant.`;

const STYLE_TAGS = ["Y2K","Quiet luxury","Coquette","Dark academia","Cottagecore","Maillard / 美拉德","Mob wife","Clean girl","Dopamine dressing","Old money","Balletcore","Gorpcore","Soft girl / 软妹","小香风","新中式","Streetwear"];
const COLOR_TAGS = ["Black","White","Beige / Cream","Camel / Brown","Burgundy","Dusty rose","Sage green","Navy","Cobalt blue","Lavender","Rust / Terracotta","Forest green","Cherry red","Chocolate","Butter yellow","Grey"];
const OCCASION_TAGS = ["Daily / Casual","Office / Work","Date night","Wedding guest","Party","Travel","Beach / Resort","Gym / Athletic","Loungewear","Winter layering"];
const ITEM_TAGS = ["Dress","Blazer","Trousers / Pants","Skirt","Top / Blouse","Coat / Jacket","Knitwear / Sweater","Jeans","Shorts","Jumpsuit / Romper","Bag","Shoes","Accessories"];

const BLUE  = "#2c5282";
const BLUE2 = "#4a7ab5";
const BLUE3 = "#8aaac8";
const CREAM  = "#f4efe4";
const CREAM2 = "#ede5d6";
const CREAM3 = "#e0d5c2";

/* ── SVG Components ────────────────────────────────────────────────── */

function Deer({ x = 0, y = 0, size = 80, flip = false, opacity = 0.14 }) {
  const s = size / 100;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) ${flip ? `translate(-100,0)` : ""}`} opacity={opacity}>
      <g stroke={BLUE} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M42 22 C40 13 36 6 31 1" />
        <path d="M42 22 C44 13 49 6 53 1" />
        <path d="M40 16 C37 11 33 10 30 10" />
        <path d="M44 16 C47 11 51 10 54 10" />
        <ellipse cx="42" cy="29" rx="7" ry="8.5" />
        <circle cx="39" cy="27" r="1.5" fill={BLUE} />
        <path d="M37 36 C35 42 35 48 37 52" />
        <ellipse cx="45" cy="70" rx="17" ry="24" />
        <path d="M33 87 C31 98 30 108 30 118" />
        <path d="M38 87 C37 98 37 108 38 118" />
        <path d="M52 87 C53 98 54 108 55 118" />
        <path d="M57 87 C59 98 60 108 61 118" />
        <path d="M60 62 C66 57 69 51 65 46" />
        <path d="M18 58 C11 49 8 39 14 29 C20 21 34 26 31 37 C28 46 21 52 18 58Z" />
        <path d="M18 58 C16 49 20 41 26 37" />
        <path d="M70 74 C78 65 82 53 75 43 C68 35 55 42 58 54 C61 63 67 69 70 74Z" />
        <path d="M70 74 C73 64 69 55 63 51" />
        <path d="M10 94 C6 85 9 75 15 72 C21 68 29 74 25 84Z" />
        <path d="M78 90 C84 82 84 72 78 68 C72 64 64 71 68 81Z" />
      </g>
    </g>
  );
}

function Branch({ x = 0, y = 0, width = 300, flip = false, opacity = 0.15 }) {
  const scaleX = flip ? -1 : 1;
  const tx = flip ? x + width : x;
  return (
    <g transform={`translate(${tx},${y}) scale(${scaleX},1)`} opacity={opacity}>
      <g stroke={BLUE} strokeWidth="0.9" strokeLinecap="round" fill="none">
        <path d="M0 20 C40 12 90 28 140 18 C190 8 240 26 290 16 C310 10 295 20 300 17" />
        <path d="M60 15 C57 8 53 3 49 0" /><path d="M60 15 C63 8 66 3 70 1" />
        <ellipse cx="47" cy="-1" rx="7" ry="4" transform="rotate(-25 47 -1)" />
        <ellipse cx="72" cy="0" rx="7" ry="4" transform="rotate(20 72 0)" />
        <path d="M160 12 C157 5 153 0 149 -3" /><path d="M160 12 C163 5 166 0 170 -2" />
        <ellipse cx="147" cy="-4" rx="6" ry="3.5" transform="rotate(-20 147 -4)" />
        <ellipse cx="172" cy="-3" rx="6" ry="3.5" transform="rotate(15 172 -3)" />
        <path d="M240 14 C238 7 234 2 230 -1" />
        <ellipse cx="228" cy="-2" rx="6" ry="3.5" transform="rotate(-15 228 -2)" />
      </g>
    </g>
  );
}

function Ornament({ cx = 80, cy = 11 }) {
  return (
    <g>
      <line x1="0" y1={cy} x2={cx - 18} y2={cy} stroke={BLUE} strokeWidth="0.75" opacity="0.5" />
      <path d={`M${cx-14} ${cy} C${cx-10} ${cy-7} ${cx-5} ${cy-9} ${cx} ${cy-9} C${cx+5} ${cy-9} ${cx+10} ${cy-7} ${cx+14} ${cy} C${cx+10} ${cy+7} ${cx+5} ${cy+9} ${cx} ${cy+9} C${cx-5} ${cy+9} ${cx-10} ${cy+7} ${cx-14} ${cy}Z`}
        stroke={BLUE} strokeWidth="0.8" fill="none" opacity="0.6" />
      <circle cx={cx} cy={cy} r="2.2" fill={BLUE} opacity="0.5" />
      <line x1={cx + 14} y1={cy} x2={cx * 2} y2={cy} stroke={BLUE} strokeWidth="0.75" opacity="0.5" />
    </g>
  );
}

/* ── Background SVG canvas ─────────────────────────────────────────── */
function ToileBackground() {
  return (
    <svg
      style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 390 844"
    >
      {/* top-left */}
      <Deer x={-10} y={10} size={100} opacity={0.13} />
      {/* top-right */}
      <Deer x={290} y={20} size={80} flip opacity={0.11} />
      {/* mid-left */}
      <Deer x={-15} y={330} size={65} opacity={0.08} />
      {/* mid-right */}
      <Deer x={325} y={310} size={70} flip opacity={0.08} />
      {/* bottom-left */}
      <Deer x={5} y={680} size={80} opacity={0.1} />
      {/* bottom-right */}
      <Deer x={295} y={700} size={85} flip opacity={0.11} />

      {/* top branch */}
      <Branch x={20} y={5} width={350} opacity={0.14} />
      {/* bottom branch */}
      <Branch x={20} y={820} width={350} flip opacity={0.13} />
    </svg>
  );
}

/* ── Small UI components ───────────────────────────────────────────── */

function SectionLabel({ title, color }) {
  const c = color || BLUE;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "22px 0 12px" }}>
      <div style={{ height: 1, flex: 1, background: `linear-gradient(to right, ${c}55, transparent)` }} />
      <span style={{ fontSize: 10, letterSpacing: 3.5, color: c, textTransform: "uppercase", fontFamily: "'EB Garamond', serif", fontStyle: "italic", whiteSpace: "nowrap" }}>{title}</span>
      <div style={{ height: 1, flex: 1, background: `linear-gradient(to left, ${c}55, transparent)` }} />
    </div>
  );
}

function Pill({ label, active, onClick, color }) {
  const c = color || BLUE;
  return (
    <button onClick={onClick} style={{
      padding: "5px 13px", borderRadius: 20,
      border: `1.5px solid ${active ? c : CREAM3}`,
      background: active ? c + "1a" : CREAM2,
      color: active ? c : BLUE3,
      fontSize: 12.5, fontFamily: "'EB Garamond', serif",
      fontStyle: active ? "italic" : "normal",
      cursor: "pointer", transition: "all 0.18s",
      fontWeight: active ? 600 : 400,
    }}>{label}</button>
  );
}

function CopyBtn({ text }) {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800); }}
      style={{
        padding: "3px 10px", borderRadius: 8,
        border: `1px solid ${ok ? BLUE2 : CREAM3}`,
        background: ok ? BLUE2 + "18" : CREAM2,
        color: ok ? BLUE2 : BLUE3,
        fontSize: 11, fontFamily: "'EB Garamond', serif",
        cursor: "pointer", flexShrink: 0, transition: "all 0.2s",
      }}>{ok ? "✓ copied" : "copy"}</button>
  );
}

/* ── Main App ──────────────────────────────────────────────────────── */

export default function App() {
  const [styles, setStyles] = useState([]);
  const [colors, setColors] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [items, setItems] = useState([]);
  const [txt, setTxt] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const tog = (arr, set) => (v) => set(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);

  const generate = async () => {
    if (!txt.trim() && !styles.length && !items.length) {
      setErr("Tell me a little about what you're dreaming of~"); return;
    }
    setErr(""); setLoading(true); setResult(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-opus-4-6",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: `Style: ${styles.join(", ")||"any"}\nColors: ${colors.join(", ")||"any"}\nOccasion: ${occasions.join(", ")||"any"}\nItems: ${items.join(", ")||"any"}\nInspo: ${txt||"none"}` }],
        }),
      });
      const data = await res.json();
      setResult(JSON.parse((data.content?.[0]?.text || "").replace(/```json|```/g, "").trim()));
    } catch { setErr("Something went wrong — please try again."); }
    setLoading(false);
  };

  const reset = () => { setResult(null); setStyles([]); setColors([]); setOccasions([]); setItems([]); setTxt(""); setErr(""); };

  return (
    <div style={{ minHeight: "100vh", background: CREAM, fontFamily: "'EB Garamond', serif", color: BLUE, position: "relative", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: ${CREAM3}; border-radius: 2px; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .fade-in { animation: fadeUp 0.45s ease forwards; }
        .gen-btn:hover:not(:disabled) { background: ${BLUE} !important; color: ${CREAM} !important; }
        .krow:hover { background: ${CREAM2} !important; }
        .ccard:hover { border-color: ${BLUE2} !important; }
        .reset-btn:hover { border-color: ${BLUE} !important; color: ${BLUE} !important; }
        textarea:focus { outline: none; border-color: ${BLUE2} !important; box-shadow: 0 0 0 3px ${BLUE}14 !important; }
        button { font-family: 'EB Garamond', serif; }
      `}</style>

      <ToileBackground />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 600, margin: "0 auto", padding: "0 22px 70px" }}>

        {/* ── Header ── */}
        <div style={{ textAlign: "center", padding: "48px 0 28px" }}>
          <svg width="160" height="22" viewBox="0 0 160 22" style={{ marginBottom: 18 }}>
            <Ornament cx={80} cy={11} />
          </svg>
          <p style={{ fontSize: 10, letterSpacing: 5, color: BLUE3, textTransform: "uppercase", marginBottom: 10, fontStyle: "italic" }}>拼多多 · Pinduoduo</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(30px, 7vw, 50px)", fontWeight: 300, color: BLUE, lineHeight: 1.2, marginBottom: 12 }}>
            The Fashion<br /><em style={{ fontWeight: 400 }}>Keyword Atelier</em>
          </h1>
          <p style={{ color: BLUE3, fontSize: 14.5, lineHeight: 1.85, maxWidth: 360, margin: "0 auto", fontStyle: "italic" }}>
            Describe your style in English — receive perfect Chinese search words to find your dream pieces on Pinduoduo.
          </p>
          <svg width="160" height="22" viewBox="0 0 160 22" style={{ marginTop: 16 }}>
            <Ornament cx={80} cy={11} />
          </svg>
        </div>

        {/* top branch */}
        <svg width="100%" height="40" viewBox="0 0 380 40" preserveAspectRatio="none" style={{ display: "block", marginBottom: 6 }}>
          <Branch x={0} y={20} width={380} opacity={0.14} />
        </svg>

        {!result ? (
          <div>
            <SectionLabel title="Your inspiration" />
            <textarea value={txt} onChange={e => setTxt(e.target.value)} rows={3}
              placeholder="Describe the feeling or vision… e.g. 'Zendaya's quiet glamour at Challengers', 'BLACKPINK airport fashion', 'effortless French countryside look', 'cozy grandpa cardigan vibes'"
              style={{ width: "100%", background: CREAM2, border: `1px solid ${CREAM3}`, borderRadius: 12, padding: "13px 16px", color: BLUE, fontSize: 14, fontFamily: "'EB Garamond', serif", fontStyle: "italic", resize: "none", lineHeight: 1.75, transition: "all 0.2s" }}
            />

            {[
              { title: "Aesthetic", tags: STYLE_TAGS, arr: styles, set: setStyles, color: BLUE },
              { title: "Colour palette", tags: COLOR_TAGS, arr: colors, set: setColors, color: BLUE3 },
              { title: "Occasion", tags: OCCASION_TAGS, arr: occasions, set: setOccasions, color: "#5c8a6e" },
              { title: "Item type", tags: ITEM_TAGS, arr: items, set: setItems, color: "#9a6e5c" },
            ].map(({ title, tags, arr, set, color }) => (
              <div key={title}>
                <SectionLabel title={title} color={color} />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                  {tags.map(t => <Pill key={t} label={t} active={arr.includes(t)} onClick={tog(arr, set)(t)} color={color} />)}
                </div>
              </div>
            ))}

            {err && <p style={{ color: "#a05050", fontSize: 13, fontStyle: "italic", textAlign: "center", marginTop: 14 }}>{err}</p>}

            <svg width="100%" height="40" viewBox="0 0 380 40" preserveAspectRatio="none" style={{ display: "block", marginTop: 24 }}>
              <Branch x={0} y={20} width={380} flip opacity={0.13} />
            </svg>

            <button className="gen-btn" onClick={generate} disabled={loading} style={{
              width: "100%", marginTop: 16, padding: "15px", borderRadius: 12,
              border: `1.5px solid ${BLUE}`, background: CREAM2, color: BLUE,
              fontSize: 15, fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", letterSpacing: 1.5,
              cursor: loading ? "not-allowed" : "pointer", transition: "all 0.25s",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            }}>
              {loading
                ? <><span style={{ width: 14, height: 14, border: `1.5px solid ${BLUE}44`, borderTopColor: BLUE, borderRadius: "50%", display: "block", animation: "spin 0.9s linear infinite" }} /><span>Composing your keywords…</span></>
                : "✦  Generate My Keywords  ✦"}
            </button>
          </div>
        ) : (
          <div className="fade-in">
            {/* Strategy */}
            <div style={{ background: CREAM2, border: `1px solid ${BLUE2}44`, borderRadius: 14, padding: "17px 20px", marginBottom: 6, position: "relative", overflow: "hidden" }}>
              <p style={{ fontSize: 10, letterSpacing: 3, color: BLUE, textTransform: "uppercase", fontStyle: "italic", marginBottom: 8 }}>Search Strategy</p>
              <p style={{ fontSize: 14, lineHeight: 1.8, color: BLUE, fontStyle: "italic" }}>{result.summary}</p>
            </div>

            <SectionLabel title="Individual Keywords" />
            <div style={{ background: CREAM2, border: `1px solid ${CREAM3}`, borderRadius: 14, overflow: "hidden" }}>
              {result.keywords?.map((kw, i) => (
                <div key={i} className="krow" style={{
                  padding: "13px 16px", display: "flex", alignItems: "flex-start", gap: 12,
                  borderBottom: i < result.keywords.length - 1 ? `1px solid ${CREAM3}` : "none",
                  transition: "background 0.15s",
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", marginBottom: 3 }}>
                      <span style={{ fontSize: 22, fontWeight: 500, color: BLUE, letterSpacing: 1 }}>{kw.zh}</span>
                      <span style={{ fontSize: 12, color: BLUE3, fontStyle: "italic" }}>{kw.en}</span>
                    </div>
                    {kw.tip && <p style={{ fontSize: 12, color: BLUE3, fontStyle: "italic", lineHeight: 1.5 }}>↳ {kw.tip}</p>}
                  </div>
                  <CopyBtn text={kw.zh} />
                </div>
              ))}
            </div>

            <SectionLabel title="Paste These Into PDD" color={BLUE3} />
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {result.combos?.map((c, i) => (
                <div key={i} className="ccard" style={{ background: CREAM2, border: `1px solid ${CREAM3}`, borderRadius: 12, padding: "14px 16px", transition: "border-color 0.2s" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 20, fontWeight: 500, color: BLUE, letterSpacing: 1, marginBottom: 4 }}>{c.zh}</p>
                      <p style={{ fontSize: 12, color: BLUE3, fontStyle: "italic" }}>{c.en}</p>
                      {c.best_for && <p style={{ fontSize: 12, color: BLUE2, marginTop: 5, fontStyle: "italic" }}>✦ {c.best_for}</p>}
                    </div>
                    <CopyBtn text={c.zh} />
                  </div>
                </div>
              ))}
            </div>

            {result.pro_tips?.length > 0 && <>
              <SectionLabel title="Shopping Secrets" color="#5c8a6e" />
              <div style={{ background: CREAM2, border: "1px solid #bad4c0", borderRadius: 14, overflow: "hidden" }}>
                {result.pro_tips.map((tip, i) => (
                  <div key={i} style={{
                    padding: "12px 18px", display: "flex", gap: 10, fontSize: 13.5,
                    color: BLUE, lineHeight: 1.75, fontStyle: "italic",
                    borderBottom: i < result.pro_tips.length - 1 ? `1px solid ${CREAM3}` : "none",
                  }}>
                    <span style={{ color: "#5c8a6e", flexShrink: 0 }}>✦</span>{tip}
                  </div>
                ))}
              </div>
            </>}

            <svg width="100%" height="40" viewBox="0 0 380 40" preserveAspectRatio="none" style={{ display: "block", marginTop: 24 }}>
              <Branch x={0} y={20} width={380} opacity={0.13} />
            </svg>

            <button onClick={reset} className="reset-btn" style={{
              width: "100%", marginTop: 16, padding: "13px", borderRadius: 12,
              border: `1px solid ${CREAM3}`, background: CREAM2,
              color: BLUE3, fontSize: 14, fontFamily: "'EB Garamond', serif",
              fontStyle: "italic", cursor: "pointer", transition: "all 0.2s", letterSpacing: 0.5,
            }}>← Begin a new search</button>
          </div>
        )}
      </div>
    </div>
  );
}
