"use client";


import { useState, useEffect, useRef, useCallback } from "react";

/* ─── THEME ─────────────────────────────────────────────────────────── */
const T = {
  red:   "#E63946",
  gold:  "#F4A261",
  dark:  "#0D0D1A",
  navy:  "#0F172A",
  teal:  "#2DD4BF",
  pink:  "#F72585",
  blue:  "#4361EE",
  purp:  "#7209B7",
};

/* ─── CLAUDE API HELPER ──────────────────────────────────────────────── */
async function fetchFromClaude(systemPrompt, userPrompt) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const data = await response.json();
  const text = data.content.map(b => b.text || "").join("");
  // Strip any markdown code fences
  const clean = text.replace(/```json[\s\S]*?```|```[\s\S]*?```/g, t =>
    t.replace(/```json\n?|```\n?/g, "")
  ).trim();
  try {
    return JSON.parse(clean);
  } catch {
    // Try extracting the first JSON object/array in the text
    const match = clean.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
    if (match) return JSON.parse(match[1]);
    throw new Error("Failed to parse JSON from API response");
  }
}

/* ─── STATIC FALLBACK DATA ────────────────────────────────────────────
   Used when the API hasn't loaded yet or if it fails.                  */
const DEFAULT_SLIDES = [
  { bg:"linear-gradient(135deg,#0D0D1A 0%,#1a0533 50%,#2d1b69 100%)",
    orb1:"#7209B7", orb2:"#4361EE",
    tag:"Grand Sale", title:"Up to 70% Off\nThis Weekend",
    sub:"200+ stores — biggest sale of the year", cta:"Shop Now", accent:T.pink },
  { bg:"linear-gradient(135deg,#0a1628 0%,#1a2f4a 50%,#0f4c75 100%)",
    orb1:"#4361EE", orb2:"#2DD4BF",
    tag:"New Opening", title:"Apple Store\nNow Open",
    sub:"Level 2, Wing B — come experience the future", cta:"Explore", accent:T.gold },
  { bg:"linear-gradient(135deg,#0d1f0d 0%,#1a3a1a 50%,#2d5a27 100%)",
    orb1:"#06d6a0", orb2:"#118ab2",
    tag:"Weekend Event", title:"Live Music &\nFood Festival",
    sub:"Saturday & Sunday — Centre Court, Ground Floor", cta:"Get Tickets", accent:"#06d6a0" },
];

const DEFAULT_STORE_DIRS = [
  { icon:"👗", name:"Fashion & Apparel", count:"48 Stores",  grad:"linear-gradient(135deg,#f72585,#b5179e)" },
  { icon:"🍔", name:"Food & Dining",     count:"32 Outlets", grad:"linear-gradient(135deg,#f4a261,#e76f51)" },
  { icon:"💻", name:"Electronics",       count:"14 Stores",  grad:"linear-gradient(135deg,#4361ee,#3a0ca3)" },
  { icon:"💄", name:"Beauty & Wellness", count:"22 Stores",  grad:"linear-gradient(135deg,#e63946,#c1121f)" },
  { icon:"🎮", name:"Entertainment",     count:"8 Venues",   grad:"linear-gradient(135deg,#7209b7,#560bad)" },
  { icon:"👟", name:"Footwear",          count:"18 Stores",  grad:"linear-gradient(135deg,#2dd4bf,#0096c7)" },
];

const DEFAULT_SERVICES = [
  { icon:"🅿️", name:"Parking",          desc:"4 levels · 2,000+ spots",     col:"#4361EE" },
  { icon:"♿", name:"Accessibility",     desc:"Full wheelchair access",        col:"#2DD4BF" },
  { icon:"🛎️", name:"Concierge",        desc:"Level 1, Main Atrium",         col:"#F4A261" },
  { icon:"💱", name:"Currency Exchange", desc:"Ground Floor, East Wing",       col:"#F72585" },
  { icon:"📦", name:"Parcel Storage",   desc:"Drop & collect service",         col:"#7209B7" },
  { icon:"🕌", name:"Prayer Room",      desc:"Level 3, North Block",           col:"#06d6a0" },
];

const DEFAULT_PROMOS = [
  { tag:"FLASH DEAL",   title:"Buy 2 Get 1 Free",           store:"H&M",          expiry:"Ends Sunday",    grad:"linear-gradient(135deg,#f72585,#b5179e)" },
  { tag:"WEEKEND ONLY", title:"20% Cashback on All Dining", store:"Food Court",   expiry:"Sat & Sun",      grad:"linear-gradient(135deg,#f4a261,#e76f51)" },
  { tag:"MEMBERS",      title:"Triple Points Day",           store:"All Stores",   expiry:"Members Only",   grad:"linear-gradient(135deg,#4361ee,#7209b7)" },
  { tag:"NEW ARRIVAL",  title:"Season Launch Event",         store:"Zara & Mango", expiry:"Starting Friday",grad:"linear-gradient(135deg,#2dd4bf,#0096c7)" },
];

const DEFAULT_OFFERS = [
  { pct:"50%", store:"Nike",      cat:"Footwear",     img:"👟", col:"#E63946" },
  { pct:"30%", store:"Samsung",   cat:"Electronics",  img:"📱", col:"#4361EE" },
  { pct:"40%", store:"Sephora",   cat:"Beauty",       img:"💄", col:"#F72585" },
  { pct:"25%", store:"IKEA",      cat:"Home & Living",img:"🪑", col:"#F4A261" },
];

const DEFAULT_TICKER = [
  "🕙 Open: 10AM – 10PM", "📞 +91 44 2345 6789", "📍 Anna Salai, Chennai",
  "⭐ Members get Triple Points This Weekend!", "🛍️ 200+ World-Class Brands", "🎉 Food Festival This Saturday"
];

const DEFAULT_MALL_INFO = {
  name: "Meridian Mall",
  tagline: "Chennai's Favourite Shopping Destination",
  established: "2001",
  address: "123 Anna Salai, Chennai, TN 600002",
  phone: "+91 44 2345 6789",
  email: "info@meridianmall.in",
  hours: "Daily: 10:00 AM – 10:00 PM",
  about: [
    "Meridian Mall has been at the heart of Chennai's retail and entertainment scene for over two decades. Spread across 1.2 million sq ft, we bring an unparalleled shopping, dining, and lifestyle experience.",
    "With 200+ stores, 30+ dining options, a cinema, arcade, and a dedicated kids' zone — Meridian Mall is more than a mall, it's a destination."
  ],
  stats: [
    { num:200, suffix:"+", label:"Stores" },
    { num:30,  suffix:"+", label:"Dining Options" },
    { num:12,  suffix:"L", label:"Sq Ft Area" },
    { num:50,  suffix:"K+",label:"Daily Visitors" },
  ],
};

const DEFAULT_TNC = [
  { title:"General Terms", content:"By entering Meridian Mall premises, visitors agree to abide by all mall rules and regulations. Management reserves the right to refuse entry." },
  { title:"Shopping Policy", content:"All purchases are subject to individual store policies. Meridian Mall is not responsible for disputes between customers and store operators." },
  { title:"Parking", content:"Parking is at the owner's risk. Lost tickets will be charged at the maximum daily rate. No overnight parking is permitted." },
  { title:"Promotions & Offers", content:"Offers and promotions are subject to availability and may change without prior notice. Terms apply per individual promotion." },
  { title:"Code of Conduct", content:"Visitors must maintain respectful conduct. Any disruptive, illegal, or unsafe behaviour may result in removal from the premises." },
  { title:"Privacy", content:"CCTV is in operation throughout the mall for security purposes. Data is handled per our Privacy Policy in compliance with applicable law." },
];

const NAV_LINKS = ["Store Directory","Services","Promotions","Offers","About","Mall Map","Contact"];

const TOP_BRANDS = ["Zara","H&M","Nike","Apple","Samsung","Sephora","Starbucks","McDonald's","Mango","Forever 21","LEVI'S","Adidas","Puma","Zudio"];

const FLOORS = [
  { floor:"GF", label:"Ground Floor", areas:[{n:"Supermarket",i:"🛒"},{n:"Food Court",i:"🍽️"},{n:"Currency Exchange",i:"💱"},{n:"Concierge",i:"🛎️"}] },
  { floor:"L1", label:"Level 1",      areas:[{n:"Fashion",i:"👗"},{n:"Footwear",i:"👟"},{n:"Accessories",i:"💍"},{n:"Pharmacy",i:"💊"}] },
  { floor:"L2", label:"Level 2",      areas:[{n:"Electronics",i:"💻"},{n:"Apple Store",i:"🍎"},{n:"Gaming",i:"🎮"},{n:"Telecom",i:"📱"}] },
  { floor:"L3", label:"Level 3",      areas:[{n:"Beauty & Wellness",i:"💄"},{n:"Spa",i:"💆"},{n:"Prayer Room",i:"🕌"},{n:"Kids Zone",i:"🎠"}] },
];

/* ─── SYSTEM PROMPTS FOR EACH SECTION ────────────────────────────────── */
const SYSTEM_PROMPTS = {
  slides: `You are a content API for Meridian Mall, a premium shopping mall in Chennai, India. 
Return ONLY a valid JSON array of exactly 3 hero banner slide objects with this structure:
[{ "bg": "<CSS gradient string>", "orb1": "<hex color>", "orb2": "<hex color>", "tag": "<short tag>", "title": "<headline with \\n for line break>", "sub": "<subtitle>", "cta": "<button text>", "accent": "<hex color>" }]
Make the content fresh, exciting and relevant to an Indian mall audience. Use dark dramatic CSS gradients.`,

  storeCategories: `You are a content API for Meridian Mall, Chennai. 
Return ONLY a valid JSON array of exactly 6 store category objects:
[{ "icon": "<emoji>", "name": "<category name>", "count": "<N Stores/Outlets>", "grad": "<CSS linear-gradient string>" }]
Use vibrant gradient colors. Categories should reflect a modern Indian mall.`,

  services: `You are a content API for Meridian Mall, Chennai.
Return ONLY a valid JSON array of exactly 6 mall service objects:
[{ "icon": "<emoji>", "name": "<service name>", "desc": "<short description, max 6 words>", "col": "<hex accent color>" }]
Services should be practical and relevant to a large modern shopping mall in India.`,

  promotions: `You are a content API for Meridian Mall, Chennai.
Return ONLY a valid JSON array of exactly 4 current promotion/event objects:
[{ "tag": "<UPPERCASE SHORT TAG>", "title": "<promotion title>", "store": "<store or area>", "expiry": "<validity text>", "grad": "<CSS linear-gradient string>" }]
Make them feel like real, current promotional offers in an Indian mall context.`,

  offers: `You are a content API for Meridian Mall, Chennai.
Return ONLY a valid JSON array of exactly 4 store offer objects:
[{ "pct": "<XX%>", "store": "<brand name>", "cat": "<category>", "img": "<relevant emoji>", "col": "<hex color>" }]
Use real international and Indian brands present in Indian malls. Make discounts feel realistic.`,

  ticker: `You are a content API for Meridian Mall, Chennai.
Return ONLY a valid JSON array of 6 short ticker/announcement strings (with emoji):
["<announcement 1>", "<announcement 2>", ...]
Keep each under 60 characters. Include hours, events, offers, and contact info. Relevant to Chennai.`,

  mallInfo: `You are a content API for Meridian Mall, Chennai, India.
Return ONLY a valid JSON object with this exact structure:
{
  "name": "Meridian Mall",
  "tagline": "<catchy tagline>",
  "established": "2001",
  "address": "123 Anna Salai, Chennai, TN 600002",
  "phone": "+91 44 2345 6789",
  "email": "info@meridianmall.in",
  "hours": "Daily: 10:00 AM – 10:00 PM",
  "about": ["<paragraph 1>", "<paragraph 2>"],
  "stats": [
    { "num": 200, "suffix": "+", "label": "Stores" },
    { "num": 30, "suffix": "+", "label": "Dining Options" },
    { "num": 12, "suffix": "L", "label": "Sq Ft Area" },
    { "num": 50, "suffix": "K+", "label": "Daily Visitors" }
  ]
}
Write compelling, factually plausible about copy for a large Chennai shopping mall. Keep stats the same.`,

  tnc: `You are a content API for Meridian Mall, Chennai.
Return ONLY a valid JSON array of exactly 6 terms and conditions section objects:
[{ "title": "<section title>", "content": "<2–3 sentence policy text>" }]
Write realistic, legally plausible T&C sections for a large Indian shopping mall covering general terms, shopping, parking, promotions, conduct, and privacy.`,
};

/* ─── useMallData HOOK ────────────────────────────────────────────────── */
function useMallData() {
  const [data, setData] = useState({
    slides:          DEFAULT_SLIDES,
    storeCategories: DEFAULT_STORE_DIRS,
    services:        DEFAULT_SERVICES,
    promotions:      DEFAULT_PROMOS,
    offers:          DEFAULT_OFFERS,
    ticker:          DEFAULT_TICKER,
    mallInfo:        DEFAULT_MALL_INFO,
    tnc:             DEFAULT_TNC,
  });
  const [loading, setLoading] = useState({});
  const [errors,  setErrors]  = useState({});

  const fetchSection = useCallback(async (key, userPrompt) => {
    setLoading(l => ({ ...l, [key]: true }));
    setErrors(e => ({ ...e, [key]: null }));
    try {
      const result = await fetchFromClaude(SYSTEM_PROMPTS[key], userPrompt);
      setData(d => ({ ...d, [key]: result }));
    } catch (err) {
      setErrors(e => ({ ...e, [key]: err.message }));
    } finally {
      setLoading(l => ({ ...l, [key]: false }));
    }
  }, []);

  // Fetch all sections on mount
  useEffect(() => {
    fetchSection("slides",          "Generate 3 fresh hero banner slides for Meridian Mall today.");
    fetchSection("storeCategories", "Generate 6 store categories for Meridian Mall's store directory.");
    fetchSection("services",        "Generate 6 mall services for Meridian Mall's services section.");
    fetchSection("promotions",      "Generate 4 current promotions and events for this week.");
    fetchSection("offers",          "Generate 4 hot store discount offers for Meridian Mall.");
    fetchSection("ticker",          "Generate 6 scrolling ticker announcements for Meridian Mall.");
    fetchSection("mallInfo",        "Generate the about section and contact details for Meridian Mall.");
    fetchSection("tnc",             "Generate 6 terms and conditions sections for Meridian Mall.");
  }, [fetchSection]);

  return { data, loading, errors, refetch: fetchSection };
}

/* ─── HOOKS ──────────────────────────────────────────────────────────── */
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function useCounter(target, active, duration = 1800) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(p * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [active, target, duration]);
  return val;
}

/* ─── ANIMATED SECTION WRAPPER ───────────────────────────────────────── */
function Reveal({ children, delay = 0, dir = "up", style = {} }) {
  const [ref, inView] = useInView();
  const tx = dir === "left" ? "-40px" : dir === "right" ? "40px" : "0px";
  const ty = dir === "up" ? "40px" : dir === "down" ? "-40px" : "0px";
  return (
    <div ref={ref} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? "translate(0,0)" : `translate(${tx},${ty})`,
      transition: `opacity 0.7s ${delay}s ease, transform 0.7s ${delay}s ease`,
      ...style
    }}>{children}</div>
  );
}

/* ─── SKELETON LOADER ────────────────────────────────────────────────── */
function Skeleton({ width = "100%", height = 80, radius = 16, style = {} }) {
  return (
    <div style={{
      width, height, borderRadius: radius,
      background: "linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.05) 75%)",
      backgroundSize: "400px 100%",
      animation: "shimmer 1.5s infinite",
      ...style
    }} />
  );
}

/* ─── SECTION REFRESH BUTTON ─────────────────────────────────────────── */
function RefreshBtn({ onClick, loading, label = "↻ Refresh" }) {
  return (
    <button onClick={onClick} disabled={loading} style={{
      background: loading ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.08)",
      border: "1px solid rgba(255,255,255,0.15)",
      color: loading ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.7)",
      borderRadius: 20, padding: "6px 16px", fontSize: 12, fontWeight: 700,
      cursor: loading ? "not-allowed" : "pointer",
      transition: "all 0.2s",
      letterSpacing: 0.5,
    }}>
      {loading ? "Loading…" : label}
    </button>
  );
}

/* ─── COUNTER STAT ───────────────────────────────────────────────────── */
function StatCard({ num, suffix, label, active }) {
  const val = useCounter(num, active);
  return (
    <div style={{
      background: "rgba(255,255,255,0.05)",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 16, padding: "28px 20px", textAlign: "center",
      backdropFilter: "blur(10px)",
      transition: "transform 0.3s, border-color 0.3s",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.borderColor="rgba(230,57,70,0.5)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.borderColor="rgba(255,255,255,0.12)"; }}
    >
      <div style={{ fontSize:36, fontWeight:900, background:`linear-gradient(135deg,${T.red},${T.gold})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
        {val}{suffix}
      </div>
      <div style={{ fontSize:13, color:"rgba(255,255,255,0.5)", marginTop:6 }}>{label}</div>
    </div>
  );
}

/* ─── FLOATING PARTICLES ─────────────────────────────────────────────── */
function Particles({ count = 18, colors }) {
  const particles = useRef(
    Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100, y: Math.random() * 100,
      size: 3 + Math.random() * 5,
      dur: 6 + Math.random() * 8, delay: Math.random() * 5,
      col: colors[Math.floor(Math.random() * colors.length)],
    }))
  ).current;
  return (
    <div style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none" }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position:"absolute", left:`${p.x}%`, top:`${p.y}%`,
          width:p.size, height:p.size, borderRadius:"50%",
          background:p.col, opacity:0.35,
          animation:`float${p.id % 3} ${p.dur}s ${p.delay}s infinite ease-in-out`,
        }} />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════ */
export default function MallWebsite() {
  const [slide, setSlide]           = useState(0);
  const [menuOpen, setMenuOpen]     = useState(false);
  const [activeFloor, setActiveFloor] = useState("GF");
  const [scrolled, setScrolled]     = useState(false);
  const [showTnc, setShowTnc]       = useState(false);
  const timerRef = useRef(null);
  const [aboutRef, aboutInView]     = useInView(0.3);

  const { data, loading, errors, refetch } = useMallData();

  const slides    = data.slides;
  const mallInfo  = data.mallInfo;

  /* Auto-slide */
  useEffect(() => {
    timerRef.current = setInterval(() => setSlide(s => (s + 1) % slides.length), 5000);
    return () => clearInterval(timerRef.current);
  }, [slides.length]);

  /* Scroll header */
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  /* Reset slide index if slides refresh to fewer items */
  useEffect(() => {
    setSlide(s => Math.min(s, slides.length - 1));
  }, [slides.length]);

  const goSlide = (i) => {
    clearInterval(timerRef.current);
    setSlide(i);
    timerRef.current = setInterval(() => setSlide(s => (s + 1) % slides.length), 5000);
  };
  const scrollTo = id => { document.getElementById(id)?.scrollIntoView({ behavior:"smooth" }); setMenuOpen(false); };

  const s = slides[slide] || DEFAULT_SLIDES[0];

  return (
    <div style={{ fontFamily:"'Segoe UI',system-ui,sans-serif", background:"#07070f", color:"#fff", minHeight:"100vh", overflowX:"hidden" }}>

      {/* ══ GLOBAL KEYFRAMES ══ */}
      <style>{`
        @keyframes float0 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-20px) scale(1.1)} }
        @keyframes float1 { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-14px) rotate(180deg)} }
        @keyframes float2 { 0%,100%{transform:translate(0,0)} 33%{transform:translate(12px,-10px)} 66%{transform:translate(-8px,14px)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{opacity:0.4;transform:scale(1)} 50%{opacity:0.8;transform:scale(1.08)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        @keyframes marquee { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        @keyframes borderGlow { 0%,100%{box-shadow:0 0 0 0 rgba(230,57,70,0)} 50%{box-shadow:0 0 20px 4px rgba(230,57,70,0.35)} }
        @media(max-width:768px){
          .desktop-nav{display:none!important}
          .burger{display:block!important}
          .about-grid{grid-template-columns:1fr!important}
          .contact-grid{grid-template-columns:1fr!important}
        }
      `}</style>

      {/* ══ HEADER ══ */}
      <header style={{
        position:"fixed", top:0, left:0, right:0, zIndex:200,
        background: scrolled ? "rgba(7,7,15,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.08)" : "none",
        transition:"all 0.4s ease",
      }}>
        <div style={{ maxWidth:1200, margin:"0 auto", padding:"0 24px", height:68, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}>
            <div style={{
              width:40, height:40, borderRadius:10,
              background:`linear-gradient(135deg,${T.red},${T.pink})`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontWeight:900, fontSize:20, color:"#fff",
              boxShadow:`0 4px 16px rgba(230,57,70,0.4)`,
            }}>M</div>
            <div>
              <div style={{ fontWeight:800, fontSize:16, letterSpacing:1, color:"#fff", lineHeight:1 }}>MERIDIAN MALL</div>
              <div style={{ fontSize:9, color:"rgba(255,255,255,0.4)", letterSpacing:3 }}>SHOPPING CENTRE</div>
            </div>
          </div>

          <nav style={{ display:"flex", gap:2, alignItems:"center" }} className="desktop-nav">
            {NAV_LINKS.map(link => (
              <button key={link} onClick={() => scrollTo(link.toLowerCase().replace(/\s/g,"-"))}
                style={{ background:"none", border:"none", cursor:"pointer", padding:"8px 14px", fontSize:13, fontWeight:500, color:"rgba(255,255,255,0.75)", borderRadius:8, transition:"all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.color="#fff"; e.currentTarget.style.background="rgba(255,255,255,0.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.color="rgba(255,255,255,0.75)"; e.currentTarget.style.background="none"; }}
              >{link}</button>
            ))}
          </nav>

          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <button style={{
              background:`linear-gradient(135deg,${T.red},${T.pink})`,
              color:"#fff", border:"none", borderRadius:24, padding:"9px 20px",
              fontSize:13, fontWeight:700, cursor:"pointer",
              boxShadow:`0 4px 16px rgba(230,57,70,0.35)`,
              transition:"transform 0.2s, box-shadow 0.2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.transform="scale(1.05)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform="scale(1)"; }}
            >🔍 Search</button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="burger"
              style={{ display:"none", background:"none", border:"none", color:"#fff", fontSize:26, cursor:"pointer" }}>☰</button>
          </div>
        </div>

        {menuOpen && (
          <div style={{ background:"rgba(7,7,15,0.97)", borderTop:"1px solid rgba(255,255,255,0.08)", padding:"12px 24px", animation:"slideUp 0.2s ease" }}>
            {NAV_LINKS.map(link => (
              <button key={link} onClick={() => scrollTo(link.toLowerCase().replace(/\s/g,"-"))}
                style={{ display:"block", width:"100%", textAlign:"left", padding:"12px 0", background:"none", border:"none", cursor:"pointer", fontSize:15, color:"rgba(255,255,255,0.8)", borderBottom:"1px solid rgba(255,255,255,0.06)" }}
              >{link}</button>
            ))}
          </div>
        )}
      </header>

      {/* ══ HERO BANNER ══ */}
      <section style={{ position:"relative", height:"100vh", minHeight:560, overflow:"hidden" }}>
        <div style={{ position:"absolute", inset:0, background: s.bg || DEFAULT_SLIDES[0].bg, transition:"background 1s ease" }} />
        <div style={{ position:"absolute", inset:0, overflow:"hidden" }}>
          <div style={{ position:"absolute", top:"10%", right:"15%", width:340, height:340, borderRadius:"50%", background:s.orb1||"#7209B7", opacity:0.18, filter:"blur(80px)", animation:"pulse 6s infinite" }} />
          <div style={{ position:"absolute", bottom:"15%", left:"10%", width:260, height:260, borderRadius:"50%", background:s.orb2||"#4361EE", opacity:0.15, filter:"blur(60px)", animation:"pulse 8s 2s infinite" }} />
        </div>
        <Particles count={20} colors={[s.orb1||"#7209B7", s.orb2||"#4361EE", "#fff"]} />

        {/* Slide controls top-right */}
        <div style={{ position:"absolute", top:90, right:24, zIndex:10, display:"flex", gap:8 }}>
          <RefreshBtn
            onClick={() => refetch("slides", "Generate 3 fresh hero banner slides for Meridian Mall today.")}
            loading={loading.slides}
            label="↻ Refresh Slides"
          />
        </div>

        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", padding:"0 60px", paddingTop:80 }}>
          {loading.slides ? (
            <div style={{ maxWidth:640 }}>
              <Skeleton width={120} height={28} radius={6} style={{ marginBottom:18 }} />
              <Skeleton width="80%" height={70} radius={10} style={{ marginBottom:16 }} />
              <Skeleton width="60%" height={24} radius={8} style={{ marginBottom:32 }} />
              <div style={{ display:"flex", gap:14 }}>
                <Skeleton width={140} height={50} radius={32} />
                <Skeleton width={120} height={50} radius={32} />
              </div>
            </div>
          ) : (
            <div key={slide} style={{ maxWidth:640, animation:"slideUp 0.6s ease" }}>
              <div style={{
                display:"inline-block", background:s.accent||T.pink, color:"#fff",
                borderRadius:6, padding:"5px 14px", fontSize:11, fontWeight:800,
                letterSpacing:3, marginBottom:18,
                boxShadow:`0 4px 20px ${s.accent||T.pink}55`,
              }}>{s.tag}</div>
              <h1 style={{ fontSize:"clamp(36px,6vw,64px)", fontWeight:900, lineHeight:1.1, margin:"0 0 18px", color:"#fff", whiteSpace:"pre-line",
                textShadow:"0 2px 30px rgba(0,0,0,0.4)" }}>{s.title}</h1>
              <p style={{ fontSize:17, color:"rgba(255,255,255,0.7)", marginBottom:32, lineHeight:1.6 }}>{s.sub}</p>
              <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
                <button style={{
                  background:s.accent||T.pink, color:"#fff", border:"none", borderRadius:32,
                  padding:"14px 36px", fontSize:15, fontWeight:800, cursor:"pointer",
                  boxShadow:`0 6px 24px ${s.accent||T.pink}60`,
                  transition:"transform 0.2s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform="scale(1.06)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform="scale(1)"; }}
                >{s.cta} →</button>
                <button style={{
                  background:"rgba(255,255,255,0.1)", color:"#fff",
                  border:"1px solid rgba(255,255,255,0.25)", borderRadius:32,
                  padding:"14px 28px", fontSize:15, fontWeight:600, cursor:"pointer",
                  backdropFilter:"blur(10px)", transition:"background 0.2s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.18)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.1)"; }}
                >Learn More</button>
              </div>
            </div>
          )}
        </div>

        <div style={{ position:"absolute", bottom:32, left:"50%", transform:"translateX(-50%)", display:"flex", gap:8 }}>
          {slides.map((_, i) => (
            <button key={i} onClick={() => goSlide(i)} style={{
              width: i===slide ? 32 : 8, height:8, borderRadius:4, border:"none", cursor:"pointer",
              background: i===slide ? "#fff" : "rgba(255,255,255,0.3)", transition:"all 0.4s",
            }} />
          ))}
        </div>
        {[-1, 1].map((dir, idx) => (
          <button key={dir} onClick={() => goSlide((slide + dir + slides.length) % slides.length)} style={{
            position:"absolute", [idx===0?"left":"right"]:20, top:"50%", transform:"translateY(-50%)",
            background:"rgba(255,255,255,0.12)", border:"1px solid rgba(255,255,255,0.2)",
            color:"#fff", width:46, height:46, borderRadius:"50%", cursor:"pointer", fontSize:20,
            backdropFilter:"blur(10px)", transition:"background 0.2s",
          }}>{dir < 0 ? "‹" : "›"}</button>
        ))}
        <div style={{ position:"absolute", bottom:0, left:0, right:0, height:120, background:"linear-gradient(to bottom,transparent,#07070f)" }} />
      </section>

      {/* ══ TICKER BAR ══ */}
      <div style={{
        background:`linear-gradient(90deg,${T.red},${T.pink},${T.purp},${T.blue},${T.teal},${T.red})`,
        backgroundSize:"300% 100%",
        animation:"shimmer 6s linear infinite",
        padding:"10px 0", overflow:"hidden",
      }}>
        {loading.ticker ? (
          <div style={{ display:"flex", gap:64, padding:"0 40px", alignItems:"center" }}>
            {Array.from({length:4}).map((_,i) => <Skeleton key={i} width={180} height={18} radius={4} />)}
          </div>
        ) : (
          <div style={{ display:"flex", animation:"marquee 22s linear infinite", width:"max-content", gap:64, alignItems:"center" }}>
            {[...Array(2)].map((_, rep) =>
              data.ticker.map((t, i) => (
                <span key={`${rep}-${i}`} style={{ fontSize:13, fontWeight:700, color:"#fff", whiteSpace:"nowrap", letterSpacing:0.5 }}>{t}</span>
              ))
            )}
          </div>
        )}
      </div>

      {/* ══ STORE DIRECTORY ══ */}
      <section id="store-directory" style={{ padding:"80px 24px", background:"#0d0d1a", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:600, height:600, borderRadius:"50%", background:T.purp, opacity:0.04, filter:"blur(100px)" }} />
        <div style={{ maxWidth:1200, margin:"0 auto", position:"relative" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:48, display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
              <span style={{ color:T.red, fontWeight:700, fontSize:12, letterSpacing:4 }}>EXPLORE</span>
              <h2 style={{ fontSize:42, fontWeight:900, margin:0, background:`linear-gradient(135deg,#fff,rgba(255,255,255,0.6))`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Store Directory</h2>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:15, margin:0 }}>200+ stores across 4 floors</p>
              <RefreshBtn
                onClick={() => refetch("storeCategories","Generate 6 store categories for Meridian Mall's store directory.")}
                loading={loading.storeCategories}
              />
            </div>
          </Reveal>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:18 }}>
            {loading.storeCategories
              ? Array.from({length:6}).map((_,i) => <Skeleton key={i} height={180} radius={20} />)
              : data.storeCategories.map((cat, i) => (
                <Reveal key={cat.name || i} delay={i * 0.08}>
                  <div style={{
                    borderRadius:20, overflow:"hidden", cursor:"pointer",
                    transition:"transform 0.3s, box-shadow 0.3s",
                    animation:`borderGlow 4s ${i*0.5}s infinite`,
                    border:"1px solid rgba(255,255,255,0.08)",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform="translateY(-8px) scale(1.02)"; e.currentTarget.style.boxShadow="0 20px 40px rgba(0,0,0,0.4)"; }}
                    onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=""; }}
                  >
                    <div style={{ background:cat.grad||DEFAULT_STORE_DIRS[i%6].grad, padding:"28px 20px 20px", textAlign:"center" }}>
                      <div style={{ fontSize:42, marginBottom:10, filter:"drop-shadow(0 4px 8px rgba(0,0,0,0.3))" }}>{cat.icon}</div>
                      <div style={{ fontWeight:800, fontSize:15, color:"#fff", marginBottom:4 }}>{cat.name}</div>
                      <div style={{ fontSize:12, color:"rgba(255,255,255,0.7)", fontWeight:600 }}>{cat.count}</div>
                    </div>
                    <div style={{ background:"rgba(255,255,255,0.04)", padding:"12px 20px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <span style={{ fontSize:12, color:"rgba(255,255,255,0.5)" }}>View Stores</span>
                      <span style={{ fontSize:18, color:"rgba(255,255,255,0.6)" }}>→</span>
                    </div>
                  </div>
                </Reveal>
              ))
            }
          </div>
          <Reveal delay={0.4}>
            <div style={{ textAlign:"center", marginTop:36 }}>
              <button style={{
                background:`linear-gradient(135deg,${T.red},${T.pink})`,
                color:"#fff", border:"none", borderRadius:32, padding:"14px 40px",
                fontWeight:800, fontSize:15, cursor:"pointer",
                boxShadow:`0 8px 28px rgba(230,57,70,0.35)`,
                transition:"transform 0.2s",
              }}
                onMouseEnter={e => e.currentTarget.style.transform="scale(1.05)"}
                onMouseLeave={e => e.currentTarget.style.transform=""}
              >View Full Directory →</button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ SERVICES ══ */}
      <section id="services" style={{ padding:"80px 24px", background:"linear-gradient(180deg,#07070f 0%,#0a0f1e 100%)", position:"relative" }}>
        <div style={{ position:"absolute", top:0, right:"20%", width:400, height:400, borderRadius:"50%", background:T.blue, opacity:0.06, filter:"blur(90px)" }} />
        <div style={{ maxWidth:1200, margin:"0 auto", position:"relative" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:48, display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
              <span style={{ color:T.teal, fontWeight:700, fontSize:12, letterSpacing:4 }}>WE CARE</span>
              <h2 style={{ fontSize:42, fontWeight:900, margin:0, background:`linear-gradient(135deg,#fff,rgba(255,255,255,0.6))`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Services</h2>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:15, margin:0 }}>Everything for a comfortable visit</p>
              <RefreshBtn
                onClick={() => refetch("services","Generate 6 mall services for Meridian Mall.")}
                loading={loading.services}
              />
            </div>
          </Reveal>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:18 }}>
            {loading.services
              ? Array.from({length:6}).map((_,i) => <Skeleton key={i} height={160} radius={20} />)
              : data.services.map((sv, i) => (
                <Reveal key={sv.name||i} delay={i*0.08}>
                  <div style={{
                    background:"rgba(255,255,255,0.04)",
                    border:"1px solid rgba(255,255,255,0.07)",
                    borderRadius:20, padding:"32px 24px", textAlign:"center",
                    cursor:"pointer", transition:"all 0.3s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background=`${sv.col||T.teal}18`; e.currentTarget.style.borderColor=`${sv.col||T.teal}50`; e.currentTarget.style.transform="translateY(-6px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; e.currentTarget.style.transform=""; }}
                  >
                    <div style={{ fontSize:38, marginBottom:12 }}>{sv.icon}</div>
                    <div style={{ fontWeight:800, color:"#fff", marginBottom:8, fontSize:15 }}>{sv.name}</div>
                    <div style={{ fontSize:13, color:"rgba(255,255,255,0.45)", lineHeight:1.5 }}>{sv.desc}</div>
                    <div style={{ marginTop:16, width:32, height:3, borderRadius:2, background:sv.col||T.teal, margin:"16px auto 0" }} />
                  </div>
                </Reveal>
              ))
            }
          </div>
        </div>
      </section>

      {/* ══ PROMOTIONS ══ */}
      <section id="promotions" style={{ padding:"80px 24px", background:"#0d0d1a", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", bottom:0, left:"30%", width:500, height:300, background:T.pink, opacity:0.05, filter:"blur(100px)" }} />
        <div style={{ maxWidth:1200, margin:"0 auto", position:"relative" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:48, display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
              <span style={{ color:T.gold, fontWeight:700, fontSize:12, letterSpacing:4 }}>THIS WEEK</span>
              <h2 style={{ fontSize:42, fontWeight:900, margin:0, background:`linear-gradient(135deg,#fff,rgba(255,255,255,0.6))`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Promotions & Events</h2>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:15, margin:0 }}>Don't miss what's happening</p>
              <RefreshBtn
                onClick={() => refetch("promotions","Generate 4 current promotions and events for this week.")}
                loading={loading.promotions}
              />
            </div>
          </Reveal>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))", gap:22 }}>
            {loading.promotions
              ? Array.from({length:4}).map((_,i) => <Skeleton key={i} height={180} radius={22} />)
              : data.promotions.map((p, i) => (
                <Reveal key={p.title||i} delay={i*0.1}>
                  <div style={{
                    borderRadius:22, overflow:"hidden", cursor:"pointer",
                    transition:"transform 0.3s, box-shadow 0.3s",
                    border:"1px solid rgba(255,255,255,0.07)",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform="translateY(-8px)"; e.currentTarget.style.boxShadow="0 24px 48px rgba(0,0,0,0.5)"; }}
                    onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=""; }}
                  >
                    <div style={{ background:p.grad||DEFAULT_PROMOS[i%4].grad, padding:"24px 22px 20px" }}>
                      <span style={{ background:"rgba(255,255,255,0.2)", color:"#fff", fontSize:10, fontWeight:800, letterSpacing:2, padding:"4px 10px", borderRadius:20, backdropFilter:"blur(4px)" }}>{p.tag}</span>
                      <h3 style={{ color:"#fff", fontSize:22, fontWeight:900, margin:"14px 0 0", lineHeight:1.2 }}>{p.title}</h3>
                    </div>
                    <div style={{ background:"rgba(255,255,255,0.04)", padding:"16px 22px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <div>
                        <div style={{ fontWeight:700, fontSize:14, color:"#fff" }}>{p.store}</div>
                        <div style={{ fontSize:12, color:"rgba(255,255,255,0.4)" }}>{p.expiry}</div>
                      </div>
                      <span style={{ background:"rgba(255,255,255,0.1)", borderRadius:20, padding:"6px 16px", fontSize:12, fontWeight:700, color:"rgba(255,255,255,0.8)" }}>View →</span>
                    </div>
                  </div>
                </Reveal>
              ))
            }
          </div>
        </div>
      </section>

      {/* ══ OFFERS ══ */}
      <section id="offers" style={{ padding:"80px 24px", background:"linear-gradient(180deg,#07070f,#0d0d1a)", position:"relative" }}>
        <div style={{ position:"absolute", top:"50%", right:0, width:350, height:350, background:T.red, opacity:0.06, filter:"blur(80px)", borderRadius:"50%" }} />
        <div style={{ maxWidth:1200, margin:"0 auto", position:"relative" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:48, display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
              <span style={{ color:T.red, fontWeight:700, fontSize:12, letterSpacing:4 }}>HOT DEALS</span>
              <h2 style={{ fontSize:42, fontWeight:900, margin:0, background:`linear-gradient(135deg,${T.red},${T.gold})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Offers</h2>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:15, margin:0 }}>Exclusive deals, only at Meridian Mall</p>
              <RefreshBtn
                onClick={() => refetch("offers","Generate 4 hot store discount offers for Meridian Mall.")}
                loading={loading.offers}
              />
            </div>
          </Reveal>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:22 }}>
            {loading.offers
              ? Array.from({length:4}).map((_,i) => <Skeleton key={i} height={220} radius={22} />)
              : data.offers.map((o, i) => (
                <Reveal key={o.store||i} delay={i*0.1}>
                  <div style={{
                    background:"rgba(255,255,255,0.04)",
                    border:`1px solid ${o.col||T.red}30`,
                    borderRadius:22, padding:"36px 22px", textAlign:"center",
                    cursor:"pointer", transition:"all 0.3s", position:"relative", overflow:"hidden",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background=`${o.col||T.red}14`; e.currentTarget.style.borderColor=`${o.col||T.red}60`; e.currentTarget.style.transform="scale(1.04)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor=`${o.col||T.red}30`; e.currentTarget.style.transform=""; }}
                  >
                    <div style={{ fontSize:48, marginBottom:12 }}>{o.img}</div>
                    <div style={{ fontSize:52, fontWeight:900, color:o.col||T.red, lineHeight:1 }}>{o.pct}</div>
                    <div style={{ fontSize:12, color:"rgba(255,255,255,0.4)", fontWeight:700, letterSpacing:2, marginBottom:8 }}>OFF</div>
                    <div style={{ fontWeight:800, fontSize:17, color:"#fff" }}>{o.store}</div>
                    <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)" }}>{o.cat}</div>
                    <div style={{ marginTop:18, background:o.col||T.red, borderRadius:20, padding:"8px 22px", fontSize:13, fontWeight:700, color:"#fff", display:"inline-block" }}>Grab Deal</div>
                  </div>
                </Reveal>
              ))
            }
          </div>
        </div>
      </section>

      {/* ══ TOP BRANDS ══ */}
      <section id="top-brands" style={{ padding:"80px 24px", background:"#0a0f1e", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:600, height:200, background:T.blue, opacity:0.05, filter:"blur(80px)" }} />
        <div style={{ maxWidth:1200, margin:"0 auto", position:"relative" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:44 }}>
              <span style={{ color:T.teal, fontWeight:700, fontSize:12, letterSpacing:4 }}>FEATURED</span>
              <h2 style={{ fontSize:42, fontWeight:900, margin:"10px 0 8px", background:`linear-gradient(135deg,#fff,rgba(255,255,255,0.6))`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Top Brands</h2>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:15 }}>World-class names, all under one roof</p>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <div style={{ display:"flex", flexWrap:"wrap", gap:12, justifyContent:"center" }}>
              {TOP_BRANDS.map((brand) => (
                <div key={brand} style={{
                  border:"1px solid rgba(255,255,255,0.12)",
                  borderRadius:40, padding:"11px 26px",
                  fontWeight:700, fontSize:14, color:"rgba(255,255,255,0.75)",
                  cursor:"pointer", transition:"all 0.25s",
                  background:"rgba(255,255,255,0.04)",
                  backdropFilter:"blur(6px)",
                }}
                  onMouseEnter={e => { e.currentTarget.style.background=`linear-gradient(135deg,${T.red},${T.pink})`; e.currentTarget.style.color="#fff"; e.currentTarget.style.borderColor="transparent"; e.currentTarget.style.transform="scale(1.08)"; e.currentTarget.style.boxShadow=`0 8px 24px rgba(230,57,70,0.35)`; }}
                  onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.color="rgba(255,255,255,0.75)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.12)"; e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=""; }}
                >{brand}</div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ ABOUT ══ */}
      <section id="about" style={{ padding:"90px 24px", background:"linear-gradient(135deg,#0d0d1a 0%,#0a1628 50%,#0d0d1a 100%)", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:0, left:0, right:0, bottom:0, overflow:"hidden" }}>
          <div style={{ position:"absolute", top:"20%", right:"10%", width:300, height:300, borderRadius:"50%", background:T.purp, opacity:0.08, filter:"blur(60px)", animation:"pulse 7s infinite" }} />
          <div style={{ position:"absolute", bottom:"10%", left:"5%", width:250, height:250, borderRadius:"50%", background:T.blue, opacity:0.08, filter:"blur(50px)", animation:"pulse 9s 3s infinite" }} />
        </div>
        <div ref={aboutRef} style={{ maxWidth:1100, margin:"0 auto", display:"grid", gridTemplateColumns:"1fr 1fr", gap:70, alignItems:"center", position:"relative" }} className="about-grid">
          <Reveal dir="left">
            <div>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ color:T.gold, fontWeight:700, fontSize:12, letterSpacing:4 }}>SINCE {mallInfo.established || "2001"}</span>
                <RefreshBtn
                  onClick={() => refetch("mallInfo","Generate the about section and contact details for Meridian Mall.")}
                  loading={loading.mallInfo}
                />
              </div>
              {loading.mallInfo ? (
                <div style={{ display:"flex", flexDirection:"column", gap:12, marginTop:12 }}>
                  <Skeleton width="80%" height={42} radius={8} />
                  <Skeleton width="100%" height={18} radius={6} />
                  <Skeleton width="95%" height={18} radius={6} />
                  <Skeleton width="90%" height={18} radius={6} />
                  <Skeleton width="100%" height={18} radius={6} />
                  <Skeleton width="80%" height={18} radius={6} />
                  <Skeleton width={140} height={48} radius={32} style={{ marginTop:12 }} />
                </div>
              ) : (
                <>
                  <h2 style={{ fontSize:42, fontWeight:900, color:"#fff", margin:"12px 0 18px", lineHeight:1.15 }}>{mallInfo.tagline || "Chennai's Favourite Shopping Destination"}</h2>
                  {(mallInfo.about || DEFAULT_MALL_INFO.about).map((para, i) => (
                    <p key={i} style={{ color:"rgba(255,255,255,0.55)", fontSize:15, lineHeight:1.9, marginBottom:16 }}>{para}</p>
                  ))}
                  <button style={{
                    background:`linear-gradient(135deg,${T.gold},${T.red})`,
                    color:"#fff", border:"none", borderRadius:32, padding:"13px 32px",
                    fontSize:14, fontWeight:800, cursor:"pointer",
                    boxShadow:`0 6px 20px rgba(244,162,97,0.35)`,
                  }}>Our Story →</button>
                </>
              )}
            </div>
          </Reveal>
          <Reveal dir="right" delay={0.15}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              {(mallInfo.stats || DEFAULT_MALL_INFO.stats).map((st) => (
                <StatCard key={st.label} {...st} active={aboutInView} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ MALL MAP ══ */}
      <section id="mall-map" style={{ padding:"80px 24px", background:"#07070f", position:"relative" }}>
        <div style={{ position:"absolute", top:"40%", right:"15%", width:300, height:300, background:T.teal, opacity:0.05, filter:"blur(80px)", borderRadius:"50%" }} />
        <div style={{ maxWidth:1200, margin:"0 auto", position:"relative" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:48 }}>
              <span style={{ color:T.teal, fontWeight:700, fontSize:12, letterSpacing:4 }}>FIND YOUR WAY</span>
              <h2 style={{ fontSize:42, fontWeight:900, margin:"10px 0 8px", background:`linear-gradient(135deg,#fff,rgba(255,255,255,0.6))`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Mall Map</h2>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:15 }}>Navigate across floors with ease</p>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div style={{ display:"flex", gap:20, flexWrap:"wrap" }}>
              <div style={{ display:"flex", flexDirection:"column", gap:10, minWidth:90 }}>
                {FLOORS.map(f => (
                  <button key={f.floor} onClick={() => setActiveFloor(f.floor)} style={{
                    background: activeFloor===f.floor ? `linear-gradient(135deg,${T.red},${T.pink})` : "rgba(255,255,255,0.05)",
                    color:"#fff", border:"1px solid " + (activeFloor===f.floor ? "transparent" : "rgba(255,255,255,0.1)"),
                    borderRadius:12, padding:"14px 18px", fontWeight:800, cursor:"pointer", fontSize:14,
                    transition:"all 0.25s",
                    boxShadow: activeFloor===f.floor ? `0 4px 16px rgba(230,57,70,0.4)` : "none",
                  }}>{f.floor}</button>
                ))}
              </div>
              <div style={{ flex:1, background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:22, padding:28, minHeight:260 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
                  <h3 style={{ fontSize:22, fontWeight:800, color:"#fff", margin:0 }}>{FLOORS.find(f=>f.floor===activeFloor)?.label}</h3>
                  <span style={{ background:`linear-gradient(135deg,${T.red},${T.pink})`, color:"#fff", borderRadius:20, padding:"4px 16px", fontSize:12, fontWeight:800 }}>{activeFloor}</span>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:20 }}>
                  {FLOORS.find(f=>f.floor===activeFloor)?.areas.map(area => (
                    <div key={area.n} style={{
                      background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.07)",
                      borderRadius:14, padding:"16px 18px", display:"flex", alignItems:"center", gap:12,
                      transition:"all 0.2s", cursor:"pointer",
                    }}
                      onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.09)"; e.currentTarget.style.borderColor=`${T.red}50`; }}
                      onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; }}
                    >
                      <span style={{ fontSize:22 }}>{area.i}</span>
                      <span style={{ fontWeight:700, fontSize:14, color:"#fff" }}>{area.n}</span>
                    </div>
                  ))}
                </div>
                <div style={{ background:"rgba(45,212,191,0.1)", borderRadius:12, padding:"14px 18px", fontSize:13, color:T.teal, display:"flex", alignItems:"center", gap:10, border:`1px solid ${T.teal}25` }}>
                  <span>ℹ️</span> Visit the Concierge at GF for a printed mall map or ask our staff for directions.
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ MAP VIEW ══ */}
      <section id="mapview" style={{ padding:"0 24px 80px" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <Reveal>
            <div style={{ borderRadius:24, overflow:"hidden", border:"1px solid rgba(255,255,255,0.1)", boxShadow:`0 8px 40px rgba(0,0,0,0.5)` }}>
              <div style={{ background:`linear-gradient(135deg,${T.navy},${T.dark})`, padding:"18px 28px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:10, height:10, borderRadius:"50%", background:T.red, animation:"pulse 2s infinite" }} />
                  <span style={{ color:"#fff", fontWeight:700, fontSize:15 }}>📍 Find Us — Anna Salai, Chennai</span>
                </div>
                <a href="https://maps.google.com/?q=Anna+Salai+Chennai" target="_blank" rel="noopener noreferrer"
                  style={{ color:T.gold, fontSize:13, textDecoration:"none", fontWeight:700, background:"rgba(244,162,97,0.12)", padding:"6px 16px", borderRadius:20, border:`1px solid ${T.gold}40` }}>
                  Open in Maps →
                </a>
              </div>
              <iframe
                title="Meridian Mall Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.785!2d80.2707!3d13.0605!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5267b3b4b14e43%3A0x8bec9cc8b55b04bc!2sAnna%20Salai%2C%20Chennai!5e0!3m2!1sen!2sin!4v1690000000000!5m2!1sen!2sin"
                width="100%" height="400"
                style={{ border:"none", display:"block" }}
                allowFullScreen="" loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ CONTACT ══ */}
      <section id="contact" style={{ padding:"80px 24px", background:"linear-gradient(135deg,#0a0f1e 0%,#0d0d1a 100%)", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:"30%", left:"10%", width:300, height:300, background:T.purp, opacity:0.07, filter:"blur(80px)", borderRadius:"50%" }} />
        <div style={{ maxWidth:1060, margin:"0 auto", position:"relative" }}>
          <Reveal>
            <div style={{ textAlign:"center", marginBottom:48 }}>
              <span style={{ color:T.pink, fontWeight:700, fontSize:12, letterSpacing:4 }}>GET IN TOUCH</span>
              <h2 style={{ fontSize:42, fontWeight:900, margin:"10px 0 8px", background:`linear-gradient(135deg,#fff,rgba(255,255,255,0.6))`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Contact Us</h2>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:15 }}>We're here to help</p>
            </div>
          </Reveal>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:26 }} className="contact-grid">
            <Reveal dir="left" delay={0.1}>
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {[
                  { icon:"📍", label:"Address",  value: mallInfo.address || DEFAULT_MALL_INFO.address, col:T.red },
                  { icon:"📞", label:"Phone",    value: mallInfo.phone   || DEFAULT_MALL_INFO.phone,   col:T.teal },
                  { icon:"📧", label:"Email",    value: mallInfo.email   || DEFAULT_MALL_INFO.email,   col:T.blue },
                  { icon:"🕙", label:"Hours",    value: mallInfo.hours   || DEFAULT_MALL_INFO.hours,   col:T.gold },
                ].map(item => (
                  <div key={item.label} style={{
                    background:"rgba(255,255,255,0.04)", borderRadius:16, padding:"18px 22px",
                    display:"flex", gap:16, alignItems:"center",
                    border:`1px solid rgba(255,255,255,0.07)`,
                    transition:"all 0.25s", cursor:"default",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor=`${item.col}40`; e.currentTarget.style.background=`${item.col}0d`; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; e.currentTarget.style.background="rgba(255,255,255,0.04)"; }}
                  >
                    <div style={{ width:44, height:44, borderRadius:12, background:`${item.col}20`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>{item.icon}</div>
                    <div>
                      <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", fontWeight:700, letterSpacing:1.5, marginBottom:3 }}>{item.label.toUpperCase()}</div>
                      <div style={{ fontSize:14, fontWeight:700, color:"#fff" }}>{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal dir="right" delay={0.1}>
              <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:22, padding:30 }}>
                <h3 style={{ fontSize:22, fontWeight:800, color:"#fff", margin:"0 0 22px" }}>Send a Message</h3>
                <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                  {["Your Name","Email Address"].map(ph => (
                    <input key={ph} placeholder={ph} style={{
                      width:"100%", padding:"13px 16px",
                      background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                      borderRadius:12, fontSize:14, color:"#fff", boxSizing:"border-box", outline:"none",
                    }}
                      onFocus={e => { e.target.style.borderColor=T.red; e.target.style.background="rgba(230,57,70,0.08)"; }}
                      onBlur={e => { e.target.style.borderColor="rgba(255,255,255,0.1)"; e.target.style.background="rgba(255,255,255,0.06)"; }}
                    />
                  ))}
                  <select style={{
                    width:"100%", padding:"13px 16px",
                    background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                    borderRadius:12, fontSize:14, color:"rgba(255,255,255,0.7)", boxSizing:"border-box", outline:"none",
                  }}>
                    <option style={{background:"#1a1a2e"}}>Select Topic</option>
                    {["Store Inquiry","Feedback","Lost & Found","Leasing","Other"].map(o => <option key={o} style={{background:"#1a1a2e"}}>{o}</option>)}
                  </select>
                  <textarea placeholder="Your message..." rows={4} style={{
                    width:"100%", padding:"13px 16px",
                    background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                    borderRadius:12, fontSize:14, color:"#fff", boxSizing:"border-box", outline:"none", resize:"vertical",
                  }}
                    onFocus={e => { e.target.style.borderColor=T.red; }}
                    onBlur={e => { e.target.style.borderColor="rgba(255,255,255,0.1)"; }}
                  />
                  <button style={{
                    background:`linear-gradient(135deg,${T.red},${T.pink})`,
                    color:"#fff", border:"none", borderRadius:12, padding:"15px",
                    fontSize:15, fontWeight:800, cursor:"pointer",
                    boxShadow:`0 6px 24px rgba(230,57,70,0.35)`,
                    transition:"transform 0.2s, box-shadow 0.2s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform="scale(1.02)"; e.currentTarget.style.boxShadow=`0 10px 32px rgba(230,57,70,0.5)`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=`0 6px 24px rgba(230,57,70,0.35)`; }}
                  >Send Message →</button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══ TERMS & CONDITIONS MODAL ══ */}
      {showTnc && (
        <div style={{
          position:"fixed", inset:0, zIndex:500,
          background:"rgba(0,0,0,0.8)", backdropFilter:"blur(8px)",
          display:"flex", alignItems:"center", justifyContent:"center",
          padding:24,
        }} onClick={() => setShowTnc(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background:"#0d0d1a", border:"1px solid rgba(255,255,255,0.12)",
            borderRadius:24, padding:36, maxWidth:720, width:"100%",
            maxHeight:"80vh", overflowY:"auto",
          }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }}>
              <div>
                <span style={{ color:T.teal, fontWeight:700, fontSize:11, letterSpacing:4 }}>LEGAL</span>
                <h2 style={{ fontSize:28, fontWeight:900, color:"#fff", margin:"6px 0 0" }}>Terms & Conditions</h2>
              </div>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <RefreshBtn
                  onClick={() => refetch("tnc","Generate 6 terms and conditions sections for Meridian Mall.")}
                  loading={loading.tnc}
                />
                <button onClick={() => setShowTnc(false)} style={{
                  background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.15)",
                  color:"#fff", borderRadius:20, padding:"6px 16px", fontSize:13, fontWeight:700, cursor:"pointer",
                }}>✕ Close</button>
              </div>
            </div>
            {loading.tnc
              ? Array.from({length:4}).map((_,i) => (
                  <div key={i} style={{ marginBottom:20 }}>
                    <Skeleton width={160} height={18} radius={6} style={{ marginBottom:10 }} />
                    <Skeleton width="100%" height={60} radius={8} />
                  </div>
                ))
              : data.tnc.map((section, i) => (
                  <div key={i} style={{ marginBottom:22, paddingBottom:22, borderBottom: i < data.tnc.length-1 ? "1px solid rgba(255,255,255,0.07)" : "none" }}>
                    <h4 style={{ fontSize:15, fontWeight:800, color:T.teal, marginBottom:8 }}>{i+1}. {section.title}</h4>
                    <p style={{ fontSize:14, color:"rgba(255,255,255,0.6)", lineHeight:1.8, margin:0 }}>{section.content}</p>
                  </div>
                ))
            }
            <div style={{ marginTop:12, fontSize:12, color:"rgba(255,255,255,0.3)", textAlign:"center" }}>
              Last updated: June 2025 · Meridian Mall Management
            </div>
          </div>
        </div>
      )}

      {/* ══ FOOTER ══ */}
      <footer style={{ background:"#050508", borderTop:"1px solid rgba(255,255,255,0.06)", padding:"32px 24px" }}>
        <div style={{ maxWidth:1200, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:16 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:8, background:`linear-gradient(135deg,${T.red},${T.pink})`, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:900, fontSize:16 }}>M</div>
            <span style={{ color:"rgba(255,255,255,0.6)", fontWeight:700, fontSize:14 }}>Meridian Mall</span>
          </div>
          <span style={{ color:"rgba(255,255,255,0.3)", fontSize:13 }}>© 2025 Meridian Mall. All rights reserved.</span>
          <div style={{ display:"flex", gap:20 }}>
            {["Privacy Policy","Sitemap"].map(l => (
              <a key={l} href="#" style={{ color:"rgba(255,255,255,0.3)", textDecoration:"none", fontSize:13, transition:"color 0.2s" }}
                onMouseEnter={e => e.target.style.color=T.red}
                onMouseLeave={e => e.target.style.color="rgba(255,255,255,0.3)"}
              >{l}</a>
            ))}
            <button onClick={() => setShowTnc(true)}
              style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.3)", textDecoration:"none", fontSize:13, transition:"color 0.2s", padding:0 }}
              onMouseEnter={e => e.target.style.color=T.red}
              onMouseLeave={e => e.target.style.color="rgba(255,255,255,0.3)"}
            >Terms</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
