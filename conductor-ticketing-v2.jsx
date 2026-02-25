import { useState, useEffect, useRef } from "react";

/* ─── COLOR SYSTEM ─────────────────────────────────────────────
   Primary:    Royal Blue  #0056b3  → headers, CTAs, active states
   Background: White       #FFFFFF  → main surfaces, readability
   Accent:     Orange      #FF8C00  → alerts, feeder routes, badges
   ──────────────────────────────────────────────────────────── */
const BLUE       = "#0056b3";
const BLUE_DK    = "#003d82";
const BLUE_LT    = "#e8f0fb";
const BLUE_MID   = "#1a6fc4";
const WHITE      = "#FFFFFF";
const OFF_WHITE  = "#F5F7FA";
const ORANGE     = "#FF8C00";
const ORANGE_LT  = "#fff4e0";
const ORANGE_DK  = "#cc7000";
const TEXT       = "#0D1B2A";
const MUTED      = "#6B7A8D";
const BORDER     = "#D8E2EE";
const SURF       = "#F0F4FA";
const GREEN      = "#1a8f4e";
const GREEN_LT   = "#e6f5ed";

const STOPS = ["Majestic","Shivajinagar","KR Market","Yeshwanthpur","Hebbal","Whitefield","Electronic City","Banashankari","Jayanagar","Koramangala","Indiranagar","Marathahalli","HSR Layout","BTM Layout","JP Nagar","Kengeri","Rajajinagar","Malleswaram","Yelahanka","Silk Board","Bellandur","Sarjapur","Varthur","KR Puram","Tin Factory","MG Road","Brigade Road","Cunningham Rd","Sadashivanagar","Nagawara"];
const RECENT = ["Majestic","Silk Board","KR Market","Whitefield"];
const ROUTE = { number:"500-C", from:"Kengeri", to:"Tin Factory", type:"ordinary" };
const FARES = { adult:15, child:8, senior:10 };
const PAX_TYPES = [
  {id:"adult",  label:"Adult",  icon:"👤", fare:15},
  {id:"child",  label:"Child",  icon:"🧒", fare:8},
  {id:"senior", label:"Senior", icon:"👴", fare:10},
];

const ROUTE_TAGS = {
  ordinary: { label:"ORDINARY", bg: BLUE,    text:"#fff" },
  vajra:    { label:"VAJRA AC",  bg:"#7C3AED", text:"#fff" },
  feeder:   { label:"FEEDER",    bg: ORANGE,  text:"#fff" },
};

function Clock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setT(new Date()), 1000); return ()=>clearInterval(id); }, []);
  return <span>{t.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</span>;
}

export default function App() {
  const [screen, setScreen]           = useState("home");
  const [dest, setDest]               = useState(null);
  const [pax, setPax]                 = useState({adult:1, child:0, senior:0});
  const [query, setQuery]             = useState("");
  const [activeType, setActiveType]   = useState("adult");
  const [issuing, setIssuing]         = useState(false);
  const [ticket, setTicket]           = useState(null);
  const [elapsed, setElapsed]         = useState(0);
  const [showNotes, setShowNotes]     = useState(false);
  const timerRef  = useRef(null);
  const startRef  = useRef(null);

  const totalPax  = pax.adult + pax.child + pax.senior;
  const totalFare = pax.adult*15 + pax.child*8 + pax.senior*10;

  const selectDest = (stop) => {
    setDest(stop); setScreen("passengers");
    startRef.current = Date.now(); setElapsed(0);
    timerRef.current = setInterval(() =>
      setElapsed(+(((Date.now()-startRef.current)/1000).toFixed(1))), 100);
  };

  const issueTicket = () => {
    clearInterval(timerRef.current);
    const t = ((Date.now()-startRef.current)/1000).toFixed(1);
    setIssuing(true);
    setTimeout(() => {
      setTicket({ dest, pax:{...pax}, fare:totalFare,
        time: new Date().toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}),
        num: `BM${Math.floor(Math.random()*90000+10000)}`,
        elapsed: t });
      setIssuing(false); setScreen("ticket");
    }, 700);
  };

  const reset = () => {
    setScreen("home"); setDest(null);
    setPax({adult:1,child:0,senior:0});
    setQuery(""); setTicket(null); setActiveType("adult"); setElapsed(0);
    clearInterval(timerRef.current);
  };

  const updatePax = (type, delta) =>
    setPax(p => ({...p,[type]:Math.max(0,p[type]+delta)}));

  const filtered = STOPS.filter(s =>
    s.toLowerCase().includes(query.toLowerCase()) && s !== ROUTE.from);

  const tag = ROUTE_TAGS[ROUTE.type];

  const barcodeLines = Array.from({length:38}, (_,i) => ({
    h:[28,18,36,22,24,14,32,20,28,18][i%10],
    o:0.35+Math.random()*0.55
  }));

  /* ─── STYLES ────────────────────────────────────────────── */
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;700&family=Nunito:wght@400;600;700;800;900&display=swap');
    *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; -webkit-tap-highlight-color:transparent; }
    body { background:#dce8f7; }

    .app { font-family:'Nunito',sans-serif; min-height:100vh; display:flex; flex-direction:column; align-items:center; padding:24px 16px 48px; gap:20px;
      background: linear-gradient(160deg, #c9ddf5 0%, #dce8f7 40%, #eef3fb 100%); }

    /* ── PHONE SHELL ── */
    .phone { width:375px; height:820px; background:${OFF_WHITE}; border-radius:46px; overflow:hidden; display:flex; flex-direction:column;
      border:2px solid rgba(0,86,179,0.18);
      box-shadow: 0 0 0 8px rgba(0,86,179,0.06), 0 40px 80px rgba(0,40,100,0.22), 0 8px 24px rgba(0,0,0,0.1); }

    /* ── STATUS BAR ── */
    .status-bar { background:${BLUE}; display:flex; justify-content:space-between; align-items:center; padding:10px 24px 8px; flex-shrink:0; }
    .status-time { color:#fff; font-size:13px; font-weight:800; font-family:'DM Mono',monospace; }
    .status-icons { color:rgba(255,255,255,0.75); font-size:10px; letter-spacing:1px; }

    /* ── SCROLL AREA ── */
    .screen { flex:1; overflow-y:auto; display:flex; flex-direction:column; scrollbar-width:none; background:${OFF_WHITE}; }
    .screen::-webkit-scrollbar { display:none; }

    /* ── HOME BAR ── */
    .home-bar { height:28px; display:flex; align-items:center; justify-content:center; flex-shrink:0; background:${WHITE}; }
    .home-pill { width:120px; height:4px; background:${BORDER}; border-radius:2px; }

    /* ── ROUTE HEADER ── */
    .route-header { background:${BLUE}; padding:20px 20px 28px; display:flex; justify-content:space-between; align-items:flex-start; flex-shrink:0; position:relative; overflow:hidden; }
    .route-header::after { content:''; position:absolute; bottom:-20px; left:0; right:0; height:40px; background:${OFF_WHITE}; border-radius:24px 24px 0 0; }
    .rh-left {}
    .route-label { color:rgba(255,255,255,0.65); font-size:9px; font-weight:800; letter-spacing:3px; margin-bottom:3px; }
    .route-number { color:${WHITE}; font-size:46px; font-weight:900; line-height:1; font-family:'DM Mono',monospace; letter-spacing:-2px; }
    .route-path { color:rgba(255,255,255,0.85); font-size:13px; font-weight:700; margin-top:5px; }
    .route-type-tag { display:inline-flex; align-items:center; gap:5px; background:${ORANGE}; color:#fff; font-size:9px; font-weight:800; letter-spacing:2px; border-radius:20px; padding:3px 10px; margin-top:8px; }
    .conductor-badge { width:46px; height:46px; border-radius:50%; background:rgba(255,255,255,0.18); border:2px solid rgba(255,255,255,0.4); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
    .conductor-init { color:#fff; font-weight:900; font-size:17px; }

    /* ── SECTION LABEL ── */
    .section-label { color:${BLUE}; font-size:10px; font-weight:800; letter-spacing:2.5px; padding:16px 20px 10px; }
    .section-label.orange { color:${ORANGE}; }

    /* ── RECENT GRID ── */
    .recent-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; padding:0 16px; }
    .recent-card { background:${WHITE}; border:1.5px solid ${BORDER}; border-radius:18px; padding:18px 14px; display:flex; align-items:center; justify-content:space-between; cursor:pointer; transition:all 0.12s; box-shadow:0 2px 8px rgba(0,86,179,0.06); }
    .recent-card:active { transform:scale(0.96); border-color:${BLUE}; background:${BLUE_LT}; }
    .recent-stop { color:${TEXT}; font-size:15px; font-weight:800; }
    .recent-arrow { color:${BLUE}; font-size:18px; font-weight:900; }

    /* ── ALL STOPS BTN ── */
    .all-stops-btn { margin:12px 16px 0; background:${WHITE}; border:1.5px dashed ${BORDER}; border-radius:18px; padding:17px 16px; display:flex; align-items:center; gap:12px; color:${MUTED}; font-size:15px; font-weight:700; cursor:pointer; font-family:'Nunito',sans-serif; transition:all 0.12s; }
    .all-stops-btn:active { background:${SURF}; border-color:${BLUE}; color:${BLUE}; }
    .all-stops-icon { width:30px; height:30px; border-radius:50%; background:${BLUE_LT}; color:${BLUE}; display:flex; align-items:center; justify-content:center; font-size:16px; font-weight:900; flex-shrink:0; }

    /* ── ALERT BANNER ── */
    .alert-banner { margin:12px 16px 0; background:${ORANGE_LT}; border:1px solid ${ORANGE}40; border-radius:14px; padding:11px 14px; display:flex; align-items:center; gap:10px; }
    .alert-dot { width:8px; height:8px; border-radius:50%; background:${ORANGE}; flex-shrink:0; }
    .alert-text { color:${ORANGE_DK}; font-size:12px; font-weight:700; }

    .home-hint { text-align:center; color:${MUTED}; font-size:11px; padding:20px; margin-top:auto; }

    /* ── TOP BAR ── */
    .top-bar { display:flex; align-items:center; gap:12px; padding:12px 16px; border-bottom:1.5px solid ${BORDER}; flex-shrink:0; background:${WHITE}; }
    .back-btn { width:40px; height:40px; min-width:40px; border-radius:12px; background:${BLUE_LT}; border:none; color:${BLUE}; font-size:20px; display:flex; align-items:center; justify-content:center; cursor:pointer; font-family:'Nunito',sans-serif; transition:all 0.1s; }
    .back-btn:active { background:${BLUE}20; }
    .top-bar-center { flex:1; text-align:center; }
    .top-bar-title { color:${TEXT}; font-size:12px; font-weight:900; letter-spacing:2px; }
    .top-bar-sub { color:${MUTED}; font-size:12px; margin-top:2px; font-weight:600; }
    .elapsed-badge { background:${ORANGE_LT}; border:1.5px solid ${ORANGE}50; color:${ORANGE_DK}; border-radius:10px; padding:4px 10px; font-size:12px; font-family:'DM Mono',monospace; font-weight:700; white-space:nowrap; }

    /* ── SEARCH ── */
    .search-box { display:flex; align-items:center; gap:8px; margin:12px 16px; background:${WHITE}; border:1.5px solid ${BORDER}; border-radius:14px; padding:0 14px; box-shadow:0 2px 6px rgba(0,86,179,0.06); }
    .search-icon { font-size:15px; }
    .search-input { flex:1; background:transparent; border:none; outline:none; color:${TEXT}; font-size:16px; padding:14px 0; font-family:'Nunito',sans-serif; font-weight:600; }
    .search-input::placeholder { color:${MUTED}; font-weight:500; }
    .clear-btn { background:none; border:none; color:${MUTED}; cursor:pointer; font-size:16px; padding:4px; font-family:'Nunito',sans-serif; }
    .stop-list { flex:1; overflow:auto; padding:0 16px; }
    .stop-list::-webkit-scrollbar { display:none; }
    .stop-row { display:flex; align-items:center; gap:12px; padding:14px 10px; background:transparent; border:none; width:100%; border-radius:12px; cursor:pointer; border-bottom:1px solid ${BORDER}; transition:background 0.1s; font-family:'Nunito',sans-serif; }
    .stop-row:active { background:${BLUE_LT}; }
    .stop-dot { width:9px; height:9px; border-radius:50%; background:${BLUE}; flex-shrink:0; }
    .stop-name { flex:1; color:${TEXT}; font-size:15px; font-weight:700; text-align:left; }
    .stop-chev { color:${MUTED}; font-size:20px; }

    /* ── PASSENGERS ── */
    .fare-display { text-align:center; padding:20px 20px 16px; border-bottom:1.5px solid ${BORDER}; flex-shrink:0; background:${WHITE}; }
    .fare-amount { color:${BLUE}; font-size:64px; font-weight:900; line-height:1; font-family:'DM Mono',monospace; letter-spacing:-3px; }
    .fare-pax { color:${MUTED}; font-size:13px; margin-top:5px; font-weight:700; }

    /* type tabs */
    .type-tabs { display:flex; gap:8px; padding:14px 16px; background:${OFF_WHITE}; flex-shrink:0; }
    .type-tab { flex:1; background:${WHITE}; border:1.5px solid ${BORDER}; border-radius:16px; padding:12px 6px; display:flex; flex-direction:column; align-items:center; gap:3px; cursor:pointer; transition:all 0.15s; font-family:'Nunito',sans-serif; box-shadow:0 1px 4px rgba(0,0,0,0.04); }
    .type-tab:active { transform:scale(0.96); }
    .type-tab.active { background:${BLUE_LT}; border-color:${BLUE}; box-shadow:0 2px 10px ${BLUE}25; }
    .type-icon { font-size:18px; }
    .type-label { color:${TEXT}; font-size:10px; font-weight:800; letter-spacing:0.5px; }
    .type-fare { color:${MUTED}; font-size:11px; font-family:'DM Mono',monospace; font-weight:500; }
    .type-tab.active .type-label { color:${BLUE}; }
    .type-tab.active .type-fare { color:${BLUE_MID}; }

    /* counter */
    .counter-row { display:flex; align-items:center; justify-content:center; padding:10px 20px; flex-shrink:0; background:${WHITE}; }
    .counter-btn { width:84px; height:84px; border-radius:22px; background:${BLUE_LT}; border:2px solid ${BORDER}; color:${BLUE}; font-size:44px; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.1s; font-family:'Nunito',sans-serif; line-height:1; padding-bottom:2px; font-weight:900; }
    .counter-btn:active { transform:scale(0.93); background:${BLUE}; color:#fff; border-color:${BLUE}; }
    .counter-btn:disabled { opacity:0.3; cursor:not-allowed; }
    .counter-display { width:120px; text-align:center; }
    .counter-num { color:${TEXT}; font-size:76px; font-weight:900; font-family:'DM Mono',monospace; line-height:1; }

    /* breakdown */
    .breakdown { display:flex; flex-wrap:wrap; gap:6px; padding:8px 16px; min-height:36px; background:${OFF_WHITE}; }
    .breakdown-pill { background:${BLUE_LT}; border-radius:20px; padding:5px 12px; color:${BLUE}; font-size:11px; font-family:'DM Mono',monospace; font-weight:700; border:1px solid ${BLUE}25; }

    /* issue btn */
    .issue-btn { margin:10px 16px 0; background:${BLUE}; border:none; border-radius:22px; padding:22px 20px; color:#fff; font-size:16px; font-weight:900; letter-spacing:0.5px; cursor:pointer; font-family:'Nunito',sans-serif; box-shadow:0 8px 28px ${BLUE}45; transition:all 0.15s; flex-shrink:0; }
    .issue-btn:active { transform:scale(0.98); box-shadow:0 4px 14px ${BLUE}30; background:${BLUE_DK}; }
    .issue-btn:disabled { opacity:0.5; cursor:not-allowed; transform:none; }
    .issuing-dots { animation:blink 0.7s infinite; letter-spacing:8px; font-size:20px; }
    @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }

    /* ── TICKET SCREEN ── */
    .success-banner { background:${GREEN_LT}; border:1.5px solid ${GREEN}30; margin:14px 16px 0; border-radius:16px; padding:13px 16px; display:flex; align-items:center; gap:12px; animation:slideIn 0.3s ease; }
    @keyframes slideIn { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
    .success-icon { width:34px; height:34px; border-radius:50%; background:${GREEN}; color:#fff; display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:900; flex-shrink:0; }
    .success-text { color:${GREEN}; font-size:13px; font-weight:900; letter-spacing:1.5px; flex:1; }
    .speed-badge { background:${ORANGE_LT}; border:1.5px solid ${ORANGE}50; color:${ORANGE_DK}; font-size:11px; font-family:'DM Mono',monospace; border-radius:8px; padding:3px 9px; font-weight:800; }

    /* ticket card */
    .ticket-card { margin:12px 16px 0; background:${WHITE}; border-radius:24px; overflow:hidden; border:1.5px solid ${BORDER}; box-shadow:0 8px 32px rgba(0,86,179,0.12), 0 2px 8px rgba(0,0,0,0.06); animation:popIn 0.4s cubic-bezier(0.34,1.56,0.64,1); }
    @keyframes popIn { from{opacity:0;transform:translateY(24px) scale(0.95)} to{opacity:1;transform:translateY(0) scale(1)} }
    .ticket-header { background:linear-gradient(135deg,${BLUE} 0%,${BLUE_DK} 100%); padding:18px 20px 20px; display:flex; justify-content:space-between; align-items:center; }
    .ticket-route-tag { background:${ORANGE}; color:#fff; font-size:9px; font-weight:800; letter-spacing:2px; border-radius:20px; padding:2px 8px; margin-bottom:4px; display:inline-block; }
    .ticket-org { color:#fff; font-size:30px; font-weight:900; font-family:'DM Mono',monospace; }
    .ticket-num { color:rgba(255,255,255,0.6); font-size:11px; font-family:'DM Mono',monospace; font-weight:500; }
    .ticket-divider { display:flex; align-items:center; background:${OFF_WHITE}; }
    .ticket-circle { width:24px; height:24px; border-radius:50%; background:${OFF_WHITE}; flex-shrink:0; }
    .ticket-circle.left { margin-left:-12px; border:1.5px solid ${BORDER}; border-left:none; }
    .ticket-circle.right { margin-right:-12px; border:1.5px solid ${BORDER}; border-right:none; }
    .ticket-dash { flex:1; border-top:2px dashed ${BORDER}; }
    .ticket-journey { display:flex; align-items:center; padding:16px 20px; gap:8px; }
    .ticket-point { flex:1; }
    .tp-label { color:${MUTED}; font-size:9px; font-weight:800; letter-spacing:2.5px; margin-bottom:3px; }
    .tp-name { color:${TEXT}; font-size:16px; font-weight:800; }
    .ticket-arrow { color:${BLUE}; font-size:13px; font-family:'DM Mono',monospace; flex-shrink:0; font-weight:700; }
    .ticket-details { display:flex; padding:0 20px 14px; border-top:1px solid ${BORDER}; }
    .ticket-detail { flex:1; padding-top:12px; }
    .td-label { color:${MUTED}; font-size:9px; font-weight:800; letter-spacing:2px; margin-bottom:3px; }
    .td-val { color:${TEXT}; font-size:13px; font-weight:700; }
    .ticket-fare-row { display:flex; justify-content:space-between; align-items:center; padding:14px 20px; background:${BLUE_LT}; }
    .tf-label { color:${BLUE}; font-size:10px; font-weight:800; letter-spacing:2px; }
    .tf-amount { color:${BLUE}; font-size:36px; font-weight:900; font-family:'DM Mono',monospace; }
    .barcode { display:flex; align-items:flex-end; justify-content:center; gap:2.5px; padding:12px 20px 18px; border-top:1px solid ${BORDER}; background:${WHITE}; }
    .bc-line { width:2.5px; background:${BLUE}30; border-radius:1px; }
    .done-btn { margin:12px 16px 0; background:${WHITE}; border:1.5px solid ${BORDER}; border-radius:20px; padding:18px 20px; color:${BLUE}; font-size:15px; font-weight:800; letter-spacing:0.5px; cursor:pointer; font-family:'Nunito',sans-serif; transition:all 0.1s; box-shadow:0 2px 8px rgba(0,86,179,0.08); }
    .done-btn:active { background:${BLUE_LT}; }

    /* ── DESIGN NOTES ── */
    .notes-wrap { width:100%; max-width:640px; }
    .notes-toggle { width:100%; background:${WHITE}; border:1.5px solid ${BORDER}; color:${BLUE}; border-radius:14px; padding:12px 20px; font-size:13px; font-weight:800; cursor:pointer; font-family:'Nunito',sans-serif; letter-spacing:0.5px; transition:all 0.15s; box-shadow:0 2px 8px rgba(0,86,179,0.08); }
    .notes-toggle:hover { background:${BLUE_LT}; border-color:${BLUE}; }
    .notes-panel { margin-top:12px; background:${WHITE}; border-radius:20px; border:1.5px solid ${BORDER}; padding:20px; box-shadow:0 4px 16px rgba(0,86,179,0.08); }
    .panel-title { font-size:10px; font-weight:900; letter-spacing:2.5px; margin-bottom:14px; }
    .panel-title.blue { color:${BLUE}; }
    .panel-title.orange { color:${ORANGE_DK}; }
    .panel-title.green { color:${GREEN}; }
    .notes-item { border-bottom:1px solid ${BORDER}; padding:11px 0; }
    .notes-item:last-child { border-bottom:none; }
    .ni-head { color:${TEXT}; font-size:13px; font-weight:800; margin-bottom:3px; }
    .ni-body { color:${MUTED}; font-size:12px; line-height:1.65; font-weight:500; }
    /* flow */
    .flow-steps { display:flex; flex-direction:column; }
    .flow-step { display:flex; gap:14px; }
    .flow-col { display:flex; flex-direction:column; align-items:center; }
    .flow-dot { width:30px; height:30px; border-radius:50%; background:${BLUE}; display:flex; align-items:center; justify-content:center; color:#fff; font-size:12px; font-weight:900; flex-shrink:0; }
    .flow-line { width:2px; background:${BORDER}; flex:1; min-height:14px; }
    .flow-content { padding:4px 0 18px; }
    .flow-name { color:${TEXT}; font-size:13px; font-weight:800; }
    .flow-desc { color:${MUTED}; font-size:11px; margin-top:2px; font-weight:600; }
    .color-swatches { display:flex; gap:10px; margin-bottom:14px; flex-wrap:wrap; }
    .swatch { border-radius:10px; padding:10px 14px; font-size:11px; font-weight:800; letter-spacing:0.5px; }
    .attr { text-align:center; color:${MUTED}; font-size:11px; margin-top:4px; opacity:0.7; font-weight:600; }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="app">
        {/* ── PHONE ── */}
        <div className="phone">
          {/* Status bar */}
          <div className="status-bar">
            <span className="status-time"><Clock /></span>
            <span className="status-icons">▐▐▐ ◉ 🔋</span>
          </div>

          {/* Screen area */}
          <div className="screen">

            {/* ── HOME ── */}
            {screen === "home" && <>
              <div className="route-header">
                <div className="rh-left">
                  <div className="route-label">CURRENT ROUTE</div>
                  <div className="route-number">{ROUTE.number}</div>
                  <div className="route-path">{ROUTE.from} → {ROUTE.to}</div>
                  <div className="route-type-tag">ORDINARY BUS</div>
                </div>
                <div className="conductor-badge"><span className="conductor-init">AK</span></div>
              </div>

              {/* Metro feeder alert (orange accent use-case) */}
              <div className="alert-banner">
                <span className="alert-dot" />
                <span className="alert-text">⚡ Metro Feeder connection at Silk Board — peak hour surcharge active</span>
              </div>

              <div className="section-label">QUICK ISSUE</div>
              <div className="recent-grid">
                {RECENT.map(s => (
                  <button key={s} className="recent-card" onClick={() => selectDest(s)}>
                    <span className="recent-stop">{s}</span>
                    <span className="recent-arrow">→</span>
                  </button>
                ))}
              </div>

              <button className="all-stops-btn" onClick={() => setScreen("search")}>
                <span className="all-stops-icon">+</span>
                <span>All Stops</span>
              </button>

              <div className="home-hint">Tap a destination to begin issuing</div>
            </>}

            {/* ── SEARCH ── */}
            {screen === "search" && <>
              <div className="top-bar">
                <button className="back-btn" onClick={() => setScreen("home")}>←</button>
                <div className="top-bar-center"><div className="top-bar-title">SELECT STOP</div></div>
                <div style={{width:40}} />
              </div>
              <div className="search-box">
                <span className="search-icon">🔍</span>
                <input className="search-input" placeholder="Type stop name…" value={query} onChange={e => setQuery(e.target.value)} autoFocus />
                {query && <button className="clear-btn" onClick={() => setQuery("")}>✕</button>}
              </div>
              <div className="stop-list">
                {filtered.map(s => (
                  <button key={s} className="stop-row" onClick={() => selectDest(s)}>
                    <span className="stop-dot" />
                    <span className="stop-name">{s}</span>
                    <span className="stop-chev">›</span>
                  </button>
                ))}
              </div>
            </>}

            {/* ── PASSENGERS ── */}
            {screen === "passengers" && <>
              <div className="top-bar">
                <button className="back-btn" onClick={reset}>←</button>
                <div className="top-bar-center">
                  <div className="top-bar-title">PASSENGERS</div>
                  <div className="top-bar-sub">{ROUTE.from} → {dest}</div>
                </div>
                <div className="elapsed-badge">{elapsed}s</div>
              </div>

              <div className="fare-display">
                <div className="fare-amount">₹{totalFare}</div>
                <div className="fare-pax">{totalPax} passenger{totalPax!==1?"s":""}</div>
              </div>

              <div className="type-tabs">
                {PAX_TYPES.map(t => (
                  <button key={t.id} className={`type-tab ${activeType===t.id?"active":""}`}
                    onClick={() => setActiveType(t.id)}>
                    <span className="type-icon">{t.icon}</span>
                    <span className="type-label">{t.label}</span>
                    <span className="type-fare">₹{t.fare}</span>
                  </button>
                ))}
              </div>

              <div className="counter-row">
                <button className="counter-btn" onClick={() => updatePax(activeType,-1)} disabled={pax[activeType]===0}>−</button>
                <div className="counter-display"><span className="counter-num">{pax[activeType]}</span></div>
                <button className="counter-btn" onClick={() => updatePax(activeType,1)}>+</button>
              </div>

              <div className="breakdown">
                {PAX_TYPES.map(t => pax[t.id]>0 && (
                  <div key={t.id} className="breakdown-pill">{pax[t.id]} {t.label} × ₹{t.fare} = ₹{pax[t.id]*t.fare}</div>
                ))}
              </div>

              <button className="issue-btn" onClick={issueTicket} disabled={totalPax===0||issuing}>
                {issuing
                  ? <span className="issuing-dots">● ● ●</span>
                  : `ISSUE ${totalPax} TICKET${totalPax!==1?"S":""} · ₹${totalFare}`}
              </button>
            </>}

            {/* ── TICKET ── */}
            {screen === "ticket" && ticket && <>
              <div className="success-banner">
                <div className="success-icon">✓</div>
                <div className="success-text">TICKET ISSUED</div>
                <div className="speed-badge">⚡ {ticket.elapsed}s</div>
              </div>

              <div className="ticket-card">
                <div className="ticket-header">
                  <div>
                    <div className="ticket-route-tag">ORDINARY</div>
                    <div className="ticket-org">BMTC</div>
                  </div>
                  <div className="ticket-num">{ticket.num}</div>
                </div>

                <div className="ticket-divider">
                  <div className="ticket-circle left" />
                  <div className="ticket-dash" />
                  <div className="ticket-circle right" />
                </div>

                <div className="ticket-journey">
                  <div className="ticket-point">
                    <div className="tp-label">FROM</div>
                    <div className="tp-name">{ROUTE.from}</div>
                  </div>
                  <div className="ticket-arrow">——→</div>
                  <div className="ticket-point" style={{textAlign:"right"}}>
                    <div className="tp-label">TO</div>
                    <div className="tp-name">{ticket.dest}</div>
                  </div>
                </div>

                <div className="ticket-details">
                  <div className="ticket-detail">
                    <div className="td-label">PASSENGERS</div>
                    <div className="td-val">
                      {Object.entries(ticket.pax).filter(([,v])=>v>0)
                        .map(([k,v])=>`${v} ${k.charAt(0).toUpperCase()+k.slice(1)}`).join(", ")}
                    </div>
                  </div>
                  <div className="ticket-detail" style={{textAlign:"right"}}>
                    <div className="td-label">TIME</div>
                    <div className="td-val">{ticket.time}</div>
                  </div>
                </div>

                <div className="ticket-divider">
                  <div className="ticket-circle left" />
                  <div className="ticket-dash" />
                  <div className="ticket-circle right" />
                </div>

                <div className="ticket-fare-row">
                  <span className="tf-label">TOTAL FARE</span>
                  <span className="tf-amount">₹{ticket.fare}</span>
                </div>

                <div className="barcode">
                  {barcodeLines.map((b,i) => (
                    <div key={i} className="bc-line" style={{height:`${b.h}px`,opacity:b.o}} />
                  ))}
                </div>
              </div>

              <button className="done-btn" onClick={reset}>⊕ NEW TICKET</button>
            </>}
          </div>

          <div className="home-bar"><div className="home-pill" /></div>
        </div>

        {/* ── DESIGN NOTES PANEL ── */}
        <div className="notes-wrap">
          <button className="notes-toggle" onClick={() => setShowNotes(o=>!o)}>
            {showNotes ? "✕  Close Design Notes" : "📋  Design Rationale + Color System"}
          </button>

          {showNotes && <>
            {/* Color system */}
            <div className="notes-panel">
              <div className="panel-title blue">COLOR SYSTEM</div>
              <div className="color-swatches">
                <div className="swatch" style={{background:BLUE,color:"#fff"}}>Primary #0056b3<br/><span style={{fontWeight:500,fontSize:10}}>Headers · CTAs · Active</span></div>
                <div className="swatch" style={{background:WHITE,color:TEXT,border:`1.5px solid ${BORDER}`}}>White #FFFFFF<br/><span style={{fontWeight:500,fontSize:10}}>Backgrounds · Cards</span></div>
                <div className="swatch" style={{background:ORANGE,color:"#fff"}}>Accent #FF8C00<br/><span style={{fontWeight:500,fontSize:10}}>Feeder · Alerts · Speed</span></div>
                <div className="swatch" style={{background:BLUE_LT,color:BLUE}}>Tint #E8F0FB<br/><span style={{fontWeight:500,fontSize:10}}>Tabs · Pills · Fare row</span></div>
              </div>
              {[
                {h:"Royal Blue as Command Color", b:"#0056b3 maps directly to BMTC's ordinary bus livery. It's used exclusively for primary actions (Issue button, CTAs), active states (selected tab), and navigation chrome — creating an unambiguous affordance hierarchy. When conductors see blue, they know it's actionable."},
                {h:"White for Readability in Bright Light", b:"White backgrounds maximise contrast for text in outdoor, high-glare conditions. Unlike dark UIs that can look washed out on cheap Android screens in sunlight, white + dark text achieves the highest legible contrast. Blue-tinted surfaces (#E8F0FB) are used for secondary zones to maintain the brand palette without compromising legibility."},
                {h:"Orange for Metro Feeder & Alerts", b:"#FF8C00 is reserved as a semantic accent: Metro Feeder route indicators, surcharge alerts, and the elapsed-time speed badge. This creates an instant 'attention layer' — conductors can identify feeder connections and alerts at a glance, without reading. Orange never competes with blue primary actions."},
                {h:"Ticket Fare Row in Blue Tint", b:"The final fare row on the ticket receipt uses the blue tint background with blue text — reinforcing that the fare is a 'confirmed system value', not an editable field. This prevents conductors from second-guessing the total."},
              ].map(r => (
                <div className="notes-item" key={r.h}>
                  <div className="ni-head">{r.h}</div>
                  <div className="ni-body">{r.b}</div>
                </div>
              ))}
            </div>

            {/* Flow map */}
            <div className="notes-panel" style={{marginTop:12}}>
              <div className="panel-title blue">TICKETING FLOW</div>
              <div className="flow-steps">
                {[
                  {n:"Home Screen",         d:"Route shown. 4 recent stops. Orange alert for feeder/surcharge info."},
                  {n:"Destination Select",  d:"Tap recent stop (1 tap) OR search all stops."},
                  {n:"Passenger Count",     d:"Default: 1 Adult pre-set. Tab per type. Large +/− buttons."},
                  {n:"Issue Ticket",        d:"Blue CTA. 700ms confirmation. Ticket receipt with barcode."},
                ].map((s,i,arr) => (
                  <div className="flow-step" key={s.n}>
                    <div className="flow-col">
                      <div className="flow-dot">{i+1}</div>
                      {i<arr.length-1 && <div className="flow-line" />}
                    </div>
                    <div className="flow-content">
                      <div className="flow-name">{s.n}</div>
                      <div className="flow-desc">{s.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Assumptions */}
            <div className="notes-panel" style={{marginTop:12}}>
              <div className="panel-title orange">ASSUMPTIONS</div>
              {[
                {h:"Device",       b:"Conductor's personal Android phone (5.5\"+ screen). Full-screen mode."},
                {h:"Auth",         b:"Login once per shift. Route pre-assigned. Session persists offline."},
                {h:"Fares",        b:"Flat rates in prototype. Real version uses BMTC zone-based fare matrix."},
                {h:"Connectivity", b:"Fully offline. Tickets queue and sync when network is available."},
                {h:"Orange usage", b:"Orange (#FF8C00) is used only for Metro Feeder badges and system alerts — never for primary CTAs — preserving its semantic meaning as a 'notice' color."},
              ].map(a => (
                <div className="notes-item" key={a.h}>
                  <div className="ni-head">{a.h}</div>
                  <div className="ni-body">{a.b}</div>
                </div>
              ))}
            </div>
          </>}
        </div>

        <div className="attr">BMTC Conductor App - 2026</div>
      </div>
    </>
  );
}
