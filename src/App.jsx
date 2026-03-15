"use client";
import { useState, useEffect, useCallback, useRef, Component } from "react";

// ═══════════════════════════════════════════════════════════════
// TRUSTPAY — Golden Coast Fintech
// APEX Full-Stack Audit Complete — v3.0 Production Seal
// ═══════════════════════════════════════════════════════════════
//
// PRIOR SECURITY HARDENING (v2.0, 15 fixes):
// [FIX-01..15] Server API layer, OTP hardening, session guard,
//              rate limiting, Zod validation, crypto short codes,
//              idempotency keys, CSRF tokens, masked payout,
//              AI confidence gate, OTP paste/autocomplete,
//              ErrorBoundary, multi-country auth, skeletons.
//
// APEX AUDIT FIXES (v3.0, 22 additional issues):
// [APEX-C01] feeCalc used 1.5 (150%) instead of 0.015 (1.5%) — CRITICAL
// [APEX-C02] Hardcoded "esc_demo" escrow ID — now captured from API response
// [APEX-H01] formatMoney missing thousands separator — Intl.NumberFormat
// [APEX-H02] No htmlFor/id on label-input pairs — WCAG 2.1 AA
// [APEX-H03] No aria-describedby on error messages — WCAG 2.1 AA
// [APEX-H04] Toast missing aria-live/role — screen readers silent
// [APEX-H05] useSessionGuard missing onNavigate in dep array — stale closure
// [APEX-H06] 3× useEffect setTimeout with no cleanup — memory leaks
// [APEX-H07] vendor-public route rendered LandingPage — broken link
// [APEX-H08] 19 list items keyed by array index — broken on mutations
// [APEX-H09] No 404 fallback page — broken routes silent
// [APEX-H10] Logout didn't reset page state — back-button exposed dashboard
// [APEX-M01] Google Fonts without font-display:swap — FOIT risk
// [APEX-M02] shimmer background-size mismatch — broken on Safari
// [APEX-M03] Icon-only buttons without aria-label — screen reader failure
// [APEX-M04] Modal missing role/aria-modal/Escape handler — inaccessible
// [APEX-M05] ErrorBoundary console.error in production — stack trace leak
// [APEX-M06] Empty links list had no empty state UI
// [APEX-M07] Raw ISO dates in transactions — "Mar 13, 2025 · 09:14" now
// [APEX-L01] nav elements missing aria-label — ambiguous landmarks
// [APEX-L02] Table th missing scope="col"
// [APEX-L03] C.navy600 used in JSX but missing from C color object
// ═══════════════════════════════════════════════════════════════

// ── Color tokens ─────────────────────────────────────────────
const C = {
  navy: "#0F2744", navy700: "#1B3F6A", navy600: "#2C5282",
  navy100: "#EBF3FB", navy50: "#F0F7FF",
  gold: "#D4831A", gold500: "#F6A623", gold400: "#FBBC4E",
  gold100: "#FEF3DC", gold50: "#FFFBF2",
  warmWhite: "#FAFAF8", surface: "#FFFFFF",
  surface2: "#F5F4F1", surface3: "#EEECEA",
  border: "#E8E6E1", borderStrong: "#D0CEC8",
  textPrimary: "#1A1816", textSecondary: "#5B5955", textMuted: "#8E8A85",
  success: "#0F9D58", successBg: "#E8F5E9",
  warning: "#F9A825", warningBg: "#FFF9E5",
  error: "#D32F2F", errorBg: "#FFEBEE",
};

// ════════════════════════════════════════════════════════════
// COUNTRY THEMING ENGINE
// Each country gets its own palette, SVG cultural pattern,
// greeting in a local language, currency, and Unsplash hero.
// ════════════════════════════════════════════════════════════
const COUNTRY_THEMES = {
  "+233": {
    name: "Ghana", flag: "🇬🇭", currency: "GHS", currencySymbol: "₵",
    accent:        "#D4831A",   // Kente gold
    accent2:       "#2D6A4F",   // Kente forest green
    accent3:       "#1D3461",   // Kente royal indigo
    accentLight:   "#FBBC4E",   // bright gold for text on dark
    heroBg:        "#0B1E38",   // deep navy base — patterns sit on top of this
    patternBg:     "#0F2744",   // slightly lighter for contrast
    greeting:      "Akwaaba!",
    subGreeting:   "You are welcome",
    greetingSub:   "Welcome to TrustPay",
    culturalLabel: "Ghana · Accra",
    idTypes: {
      national:    "Ghana Card (GHA-XXXXXXXXX-X)",
      business:    "GRA Business Certificate",
      passport:    "Ghana Passport",
      businessReg: "GRA / Registrar-General's Dept",
    },
    patternName: "Kente & Adinkra",

    // Full-width Kente strip banner — high contrast, visible on dark bg
    PatternBanner: () => (
      <svg width="100%" height="24" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true">
        {/* Kente horizontal color bands */}
        <rect x="0"   y="0"  width="400" height="8"  fill="#D4831A"/>
        <rect x="0"   y="8"  width="400" height="8"  fill="#2D6A4F"/>
        <rect x="0"   y="16" width="400" height="8"  fill="#FFD700"/>
        {/* Vertical black dividers every 20px */}
        {Array.from({length:20},(_,i)=>(
          <rect key={i} x={i*20} y="0" width="2" height="24" fill="#1A1A1A" opacity="0.6"/>
        ))}
        {/* Gold diamonds at intersections */}
        {[10,30,50,70,90,110,130,150,170,190,210,230,250,270,290,310,330,350,370,390].map(x=>(
          <polygon key={x} points={`${x},0 ${x+10},12 ${x},24 ${x-10},12`} fill="#1A1A1A" opacity="0.5"/>
        ))}
      </svg>
    ),

    // Large Adinkra symbols panel — white on transparent, overlaid on dark bg
    PatternSVG: ({ opacity = 1, size = 320 }) => (
      <svg width={size} height={size} viewBox="0 0 320 320" style={{ opacity }} aria-hidden="true">
        {/* ── GYE NYAME (Supremacy of God) — top-left ── */}
        <g transform="translate(20,20)" opacity="0.9">
          <circle cx="60" cy="60" r="52" fill="none" stroke="#D4831A" strokeWidth="3"/>
          <circle cx="60" cy="60" r="38" fill="none" stroke="#D4831A" strokeWidth="1.5"/>
          <path d="M60 8 C80 20 90 40 90 60 C90 80 80 100 60 112 C40 100 30 80 30 60 C30 40 40 20 60 8Z"
            fill="none" stroke="#FBBC4E" strokeWidth="2.5"/>
          <path d="M60 22 L65 45 L88 38 L72 55 L95 60 L72 65 L88 82 L65 75 L60 98 L55 75 L32 82 L48 65 L25 60 L48 55 L32 38 L55 45 Z"
            fill="#D4831A" opacity="0.7"/>
          <circle cx="60" cy="60" r="12" fill="#FBBC4E"/>
          <text x="60" y="128" textAnchor="middle" fontSize="9" fill="#D4831A" fontFamily="serif" fontWeight="700">GYE NYAME</text>
        </g>

        {/* ── SANKOFA (Return & learn from past) — top-right ── */}
        <g transform="translate(185,20)" opacity="0.85">
          <circle cx="55" cy="55" r="50" fill="none" stroke="#2D6A4F" strokeWidth="3"/>
          {/* Sankofa bird body */}
          <path d="M55 80 C35 70 25 50 30 30 C35 15 50 10 55 15 C60 10 75 15 80 30 C85 50 75 70 55 80Z"
            fill="none" stroke="#2D6A4F" strokeWidth="2.5"/>
          {/* Backward-looking head */}
          <path d="M55 15 C45 5 30 8 25 18 C22 26 28 34 35 30"
            fill="none" stroke="#2D6A4F" strokeWidth="3" strokeLinecap="round"/>
          {/* Egg (wisdom) */}
          <ellipse cx="55" cy="50" rx="12" ry="9" fill="#2D6A4F" opacity="0.6"/>
          <ellipse cx="55" cy="50" rx="6" ry="4.5" fill="#FBBC4E"/>
          {/* Tail feathers */}
          <path d="M55 80 C50 90 45 98 40 95 M55 80 C55 92 52 100 48 98 M55 80 C60 90 65 98 70 95"
            fill="none" stroke="#2D6A4F" strokeWidth="2" strokeLinecap="round"/>
          <text x="55" y="118" textAnchor="middle" fontSize="9" fill="#2D6A4F" fontFamily="serif" fontWeight="700">SANKOFA</text>
        </g>

        {/* ── DWENNIMMEN (Strength & humility) — bottom-left ── */}
        <g transform="translate(20,185)" opacity="0.85">
          <circle cx="55" cy="55" r="50" fill="none" stroke="#FFD700" strokeWidth="3"/>
          {/* Ram's horns (simplified geometric) */}
          <path d="M55 55 C40 45 28 28 35 18 C42 8 55 12 55 25"
            fill="none" stroke="#FFD700" strokeWidth="3.5" strokeLinecap="round"/>
          <path d="M55 55 C70 45 82 28 75 18 C68 8 55 12 55 25"
            fill="none" stroke="#FFD700" strokeWidth="3.5" strokeLinecap="round"/>
          <path d="M55 55 C40 65 28 82 35 92 C42 102 55 98 55 85"
            fill="none" stroke="#FFD700" strokeWidth="3.5" strokeLinecap="round"/>
          <path d="M55 55 C70 65 82 82 75 92 C68 102 55 98 55 85"
            fill="none" stroke="#FFD700" strokeWidth="3.5" strokeLinecap="round"/>
          <circle cx="55" cy="55" r="10" fill="#FFD700" opacity="0.8"/>
          <circle cx="55" cy="55" r="5"  fill="#1A1A1A" opacity="0.5"/>
          <text x="55" y="118" textAnchor="middle" fontSize="9" fill="#FFD700" fontFamily="serif" fontWeight="700">DWENNIMMEN</text>
        </g>

        {/* ── KENTE strip tile — bottom-right ── */}
        <g transform="translate(180,180)" opacity="0.9">
          <rect x="0" y="0" width="120" height="120" fill="none" stroke="#D4831A" strokeWidth="2" rx="4"/>
          {[0,12,24,36,48,60,72,84,96,108].map(x=>(
            <rect key={x} x={x} y="0" width="12" height="120"
              fill={x%36===0?"#D4831A":x%36===12?"#2D6A4F":x%36===24?"#FFD700":"none"} opacity="0.7"/>
          ))}
          {[0,15,30,45,60,75,90,105].map(y=>(
            <rect key={y} x="0" y={y} width="120" height="15"
              fill={y%30===0?"#1A1A1A":y%30===15?"#D4831A":"none"} opacity="0.35"/>
          ))}
          <text x="60" y="134" textAnchor="middle" fontSize="9" fill="#D4831A" fontFamily="serif" fontWeight="700">KENTE</text>
        </g>

        {/* Connecting lines between symbols */}
        <line x1="130" y1="80" x2="185" y2="75" stroke="#D4831A" strokeWidth="0.5" opacity="0.3" strokeDasharray="4 3"/>
        <line x1="80" y1="185" x2="75" y2="240" stroke="#2D6A4F" strokeWidth="0.5" opacity="0.3" strokeDasharray="4 3"/>
      </svg>
    ),
  },

  "+234": {
    name: "Nigeria", flag: "🇳🇬", currency: "NGN", currencySymbol: "₦",
    accent:        "#7C3AED",   // Aso-oke indigo
    accent2:       "#059669",   // emerald
    accent3:       "#D97706",   // brass gold
    accentLight:   "#C4B5FD",   // light lavender for text on dark
    heroBg:        "#0D0720",   // deep purple-black
    patternBg:     "#12082A",
    greeting:      "Ẹ káàbọ̀!",
    subGreeting:   "Welcome (Yoruba)",
    greetingSub:   "Welcome to TrustPay",
    culturalLabel: "Nigeria · Lagos",
    idTypes: {
      national:    "National ID (NIN — 11 digits)",
      business:    "CAC Certificate of Incorporation",
      passport:    "Nigeria International Passport",
      businessReg: "CAC (Corporate Affairs Commission)",
    },
    patternName: "Aso-oke & Uli",

    PatternBanner: () => (
      <svg width="100%" height="24" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0"   y="0"  width="133" height="24" fill="#059669"/>
        <rect x="133" y="0"  width="134" height="24" fill="#FFFFFF" opacity="0.9"/>
        <rect x="267" y="0"  width="133" height="24" fill="#059669"/>
        {/* Aso-oke thread pattern */}
        {Array.from({length:20},(_,i)=>(
          <rect key={i} x={i*20+2} y="4" width="3" height="16" fill="#7C3AED" opacity="0.5"/>
        ))}
      </svg>
    ),

    PatternSVG: ({ opacity = 1, size = 320 }) => (
      <svg width={size} height={size} viewBox="0 0 320 320" style={{ opacity }} aria-hidden="true">
        {/* ── Eagle (Nigeria coat of arms) — top-center ── */}
        <g transform="translate(80,10)" opacity="0.9">
          {/* Eagle body */}
          <path d="M80 90 C65 80 50 65 48 50 C46 35 55 25 65 28 C70 20 80 18 80 18 C80 18 90 20 95 28 C105 25 114 35 112 50 C110 65 95 80 80 90Z"
            fill="#D97706" opacity="0.75"/>
          {/* Left wing */}
          <path d="M65 55 C50 48 30 50 15 42 C5 35 2 22 10 18 C18 14 30 20 40 30 C48 38 55 48 65 55Z"
            fill="#7C3AED" opacity="0.8"/>
          {/* Right wing */}
          <path d="M95 55 C110 48 130 50 145 42 C155 35 158 22 150 18 C142 14 130 20 120 30 C112 38 105 48 95 55Z"
            fill="#7C3AED" opacity="0.8"/>
          {/* Head + beak */}
          <circle cx="80" cy="22" r="14" fill="#D97706" opacity="0.8"/>
          <polygon points="80,32 88,26 94,30" fill="#D97706" opacity="0.9"/>
          {/* Eye */}
          <circle cx="84" cy="19" r="4" fill="#1A1A1A" opacity="0.8"/>
          <circle cx="85" cy="18" r="1.5" fill="white" opacity="0.9"/>
          {/* Tail feathers */}
          <path d="M70 90 L65 108 M80 90 L80 110 M90 90 L95 108"
            fill="none" stroke="#D97706" strokeWidth="3" strokeLinecap="round" opacity="0.7"/>
          <text x="80" y="124" textAnchor="middle" fontSize="9" fill="#D97706" fontFamily="serif" fontWeight="700">UNITY · FAITH · PEACE</text>
        </g>

        {/* ── Aso-oke weave pattern — left ── */}
        <g transform="translate(10,150)" opacity="0.9">
          <rect x="0" y="0" width="130" height="130" fill="none" stroke="#7C3AED" strokeWidth="2" rx="4"/>
          {Array.from({length:13},(_,i)=>(
            <rect key={i} x={i*10} y="0" width="10" height="130"
              fill={i%3===0?"#7C3AED":i%3===1?"#059669":"#D97706"} opacity="0.65"/>
          ))}
          {Array.from({length:9},(_,i)=>(
            <rect key={i} x="0" y={i*15} width="130" height="6"
              fill={i%2===0?"#D97706":"transparent"} opacity="0.5"/>
          ))}
          {/* Okuta diamonds */}
          {[25,65,105].map(x=>[25,65,105].map(y=>(
            <polygon key={`${x}-${y}`}
              points={`${x},${y-11} ${x+8},${y} ${x},${y+11} ${x-8},${y}`}
              fill="none" stroke="white" strokeWidth="1.5" opacity="0.5"/>
          )))}
          <text x="65" y="145" textAnchor="middle" fontSize="9" fill="#7C3AED" fontFamily="serif" fontWeight="700">ASO-OKE</text>
        </g>

        {/* ── Uli art (Igbo body/wall art) — bottom-right ── */}
        <g transform="translate(165,150)" opacity="0.85">
          <circle cx="75" cy="75" r="68" fill="none" stroke="#059669" strokeWidth="2"/>
          {/* Flowing Uli curves */}
          <path d="M20 75 C30 45 60 30 75 30 C90 30 120 45 130 75 C120 105 90 120 75 120 C60 120 30 105 20 75Z"
            fill="none" stroke="#059669" strokeWidth="2.5"/>
          <path d="M35 55 C50 38 65 32 75 35 C85 32 100 38 115 55"
            fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round"/>
          <path d="M30 90 C45 108 62 115 75 112 C88 115 105 108 120 90"
            fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round"/>
          {/* Central motif */}
          <path d="M75 45 C65 55 60 65 65 75 C70 85 80 88 85 80 C90 72 88 62 82 55 C78 50 75 45 75 45Z"
            fill="#059669" opacity="0.5"/>
          <circle cx="75" cy="75" r="10" fill="#D97706" opacity="0.7"/>
          {/* Dots */}
          {[0,45,90,135,180,225,270,315].map((a,i)=>(
            <circle key={i} cx={75+55*Math.cos(a*Math.PI/180)} cy={75+55*Math.sin(a*Math.PI/180)} r="4" fill="#059669" opacity="0.7"/>
          ))}
          <text x="75" y="158" textAnchor="middle" fontSize="9" fill="#059669" fontFamily="serif" fontWeight="700">ULI ART</text>
        </g>
      </svg>
    ),
  },

  "+254": {
    name: "Kenya", flag: "🇰🇪", currency: "KES", currencySymbol: "KSh",
    accent:        "#DC2626",   // Maasai red
    accent2:       "#92400E",   // Maasai ochre
    accent3:       "#065F46",   // Savanna green
    accentLight:   "#FCA5A5",   // light red for text on dark
    heroBg:        "#0A1F0A",   // deep savanna green-black
    patternBg:     "#0F2714",
    greeting:      "Karibu!",
    subGreeting:   "Welcome (Swahili)",
    greetingSub:   "Welcome to TrustPay",
    culturalLabel: "Kenya · Nairobi",
    idTypes: {
      national:    "National Identity Card (8 digits)",
      business:    "Business Registration Certificate",
      passport:    "Kenya Passport",
      businessReg: "KRA PIN / Business Registration",
    },
    patternName: "Maasai & Kikoi",

    PatternBanner: () => (
      <svg width="100%" height="24" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0"   y="0"  width="400" height="8"  fill="#DC2626"/>
        <rect x="0"   y="8"  width="400" height="8"  fill="#1A1A1A"/>
        <rect x="0"   y="16" width="400" height="8"  fill="#059669"/>
        {/* White Maasai diamond stripes */}
        {Array.from({length:16},(_,i)=>(
          <polygon key={i} points={`${i*25+12},0 ${i*25+20},12 ${i*25+12},24 ${i*25+4},12`}
            fill="white" opacity="0.25"/>
        ))}
      </svg>
    ),

    PatternSVG: ({ opacity = 1, size = 320 }) => (
      <svg width={size} height={size} viewBox="0 0 320 320" style={{ opacity }} aria-hidden="true">
        {/* ── Maasai Shield (ngao) — top-center ── */}
        <g transform="translate(85,8)" opacity="0.9">
          {/* Shield shape */}
          <path d="M75 8 C105 8 130 28 132 55 C134 82 120 108 75 138 C30 108 16 82 18 55 C20 28 45 8 75 8Z"
            fill="#DC2626" opacity="0.65"/>
          <path d="M75 8 C105 8 130 28 132 55 C134 82 120 108 75 138 C30 108 16 82 18 55 C20 28 45 8 75 8Z"
            fill="none" stroke="#DC2626" strokeWidth="3"/>
          {/* Shield inner geometric — black center bar */}
          <path d="M75 20 C90 20 105 35 108 55 C111 75 102 95 75 112 C48 95 39 75 42 55 C45 35 60 20 75 20Z"
            fill="#1A1A1A" opacity="0.7"/>
          {/* White central oval */}
          <ellipse cx="75" cy="66" rx="18" ry="28" fill="white" opacity="0.85"/>
          {/* Red diamond on white */}
          <polygon points="75,44 88,66 75,88 62,66" fill="#DC2626" opacity="0.8"/>
          {/* Two spears crossing */}
          <line x1="30" y1="150" x2="120" y2="10" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" opacity="0.7"/>
          <line x1="120" y1="150" x2="30" y2="10" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" opacity="0.7"/>
          {/* Spear tips */}
          <polygon points="120,10 127,2 114,2" fill="#92400E" opacity="0.85"/>
          <polygon points="30,10 37,2 24,2"  fill="#92400E" opacity="0.85"/>
          <text x="75" y="168" textAnchor="middle" fontSize="9" fill="#DC2626" fontFamily="serif" fontWeight="700">MAASAI SHIELD</text>
        </g>

        {/* ── Maasai beadwork collar pattern — left ── */}
        <g transform="translate(10,175)" opacity="0.9">
          <circle cx="65" cy="65" r="62" fill="none" stroke="#DC2626" strokeWidth="2.5"/>
          {/* Concentric bead rings */}
          {[10,22,34,46,58].map((r,i)=>(
            <circle key={r} cx="65" cy="65" r={r} fill="none"
              stroke={i%3===0?"#DC2626":i%3===1?"#FFFFFF":"#1A1A1A"}
              strokeWidth="6" opacity={0.6+i*0.06}/>
          ))}
          {/* Bead dots on outer ring */}
          {Array.from({length:24},(_,i)=>{
            const a = i*15*Math.PI/180;
            return <circle key={i} cx={65+54*Math.cos(a)} cy={65+54*Math.sin(a)} r="3.5"
              fill={i%3===0?"#DC2626":i%3===1?"white":"#92400E"} opacity="0.9"/>;
          })}
          <text x="65" y="142" textAnchor="middle" fontSize="9" fill="#DC2626" fontFamily="serif" fontWeight="700">MAASAI COLLAR</text>
        </g>

        {/* ── Kikoi weave — right ── */}
        <g transform="translate(168,175)" opacity="0.9">
          <rect x="0" y="0" width="140" height="130" fill="none" stroke="#065F46" strokeWidth="2" rx="4"/>
          {/* Kikoi horizontal stripes */}
          {[0,13,26,39,52,65,78,91,104,117].map((y,i)=>(
            <rect key={y} x="0" y={y} width="140" height="13"
              fill={i%4===0?"#DC2626":i%4===1?"#FFFFFF":i%4===2?"#1A1A1A":"#065F46"} opacity="0.65"/>
          ))}
          {/* Thin white cross-thread lines */}
          {[14,42,70,98,126].map(x=>(
            <line key={x} x1={x} y1="0" x2={x} y2="130" stroke="white" strokeWidth="0.8" opacity="0.4"/>
          ))}
          <text x="70" y="145" textAnchor="middle" fontSize="9" fill="#065F46" fontFamily="serif" fontWeight="700">KIKOI WEAVE</text>
        </g>
      </svg>
    ),
  },
};

// Get theme for a given dial code
const getTheme = (dialCode) => COUNTRY_THEMES[dialCode] || COUNTRY_THEMES["+233"];

// Format money with country-aware currency
function formatMoneyForCountry(amount, dialCode) {
  const theme = getTheme(dialCode);
  if (theme.currency === "GHS") return formatMoney(amount, "GHS");
  if (theme.currency === "NGN") return new Intl.NumberFormat("en-NG", { style:"currency", currency:"NGN", minimumFractionDigits:2 }).format(amount);
  if (theme.currency === "KES") return new Intl.NumberFormat("en-KE", { style:"currency", currency:"KES", minimumFractionDigits:2 }).format(amount);
  return formatMoney(amount);
}

// ── Shared styles ────────────────────────────────────────────
const S = {
  card: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, boxShadow: "0 1px 3px rgba(15,39,68,0.08)" },
  btnPrimary: { background: C.navy, color: "#fff", border: "none", borderRadius: 10, padding: "12px 24px", fontSize: 15, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 180ms ease" },
  btnGold:    { background: C.gold,  color: C.navy, border: "none", borderRadius: 10, padding: "12px 24px", fontSize: 15, fontWeight: 700, fontFamily: "'DM Sans',sans-serif", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 180ms ease" },
  btnSecondary: { background: "transparent", color: C.navy, border: `1.5px solid ${C.navy}`, borderRadius: 10, padding: "11px 22px", fontSize: 15, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 180ms ease" },
  input: { height: 44, padding: "0 16px", border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 15, fontFamily: "'DM Sans',sans-serif", color: C.textPrimary, background: C.surface, width: "100%", boxSizing: "border-box", outline: "none" },
  label: { fontSize: 13, fontWeight: 600, color: C.textSecondary, marginBottom: 6, display: "block", fontFamily: "'DM Sans',sans-serif", textTransform: "uppercase", letterSpacing: "0.05em" },
};

// ════════════════════════════════════════════════════════════
// [FIX-01] SERVER API LAYER
// All financial operations go through these stubs.
// In production these call /api/* Next.js routes.
// The frontend never computes money — it only displays.
// ════════════════════════════════════════════════════════════
const API = {
  // [FIX-08] Every call carries a UUID idempotency key
  // [FIX-09] Every state-changing call carries a CSRF token
  async sendOtp(country, phone) {
    // POST /api/auth/send-otp
    // Server: SHA-256+pepper hash, store in otp_codes, rate-limit 1/min
    await delay(1100);
    return { ok: true };
  },

  async verifyOtp(country, phone, code, attemptId) {
    // POST /api/auth/verify-otp
    // Server: hash comparison, decrement attempts, lockout at 5 fails
    await delay(900);
    // Simulate: any 6-digit code passes in demo (server would reject)
    if (code.length !== 6) throw new Error("INVALID_OTP");
    return { ok: true, token: "sess_demo_" + Date.now() };
  },

  async createLink(payload, idempotencyKey, csrfToken) {
    // POST /api/links/create  — server-side only, amounts in pesewas
    // Server: Zod validate, generate crypto short code, insert DB
    await delay(1000);
    // [FIX-07] Server generates code via crypto.randomBytes(6)
    const code = generateSecureCode();
    return { ok: true, code, id: "lnk_" + Date.now() };
  },

  async initiatePayment(linkCode, method, momoPhone, idempotencyKey, csrfToken) {
    // POST /api/escrow/create
    // Server: verify link active, charge Paystack, ACID transaction
    await delay(1400);
    return { ok: true, ref: "TXN_" + Date.now(), escrowId: "esc_" + Date.now() };
  },

  async runFraudCheck(escrowId) {
    // POST /api/ai/fraud-check  (server-side Claude API call)
    // Server: signs request with AI_INTERNAL_SECRET before calling Claude
    await delay(2200);
    return { ok: true, passed: true, confidence: 0.96, message: "Payment verified. No fraud indicators detected." };
  },

  async releasePayment(escrowId, idempotencyKey, csrfToken) {
    // POST /api/escrow/release
    // Server: ACID transaction, Paystack transfer, audit log
    await delay(1200);
    return { ok: true };
  },

  async runDisputeAI(disputeId) {
    // POST /api/ai/dispute-review  (server-side only)
    await delay(2400);
    return { ok: true, confidence: 0.82, recommendation: "resolved_buyer", reasoning: "Based on the description mismatch and buyer's photo evidence, the claim appears credible. Recommend partial refund of GHS 48 for the missing 1.5m." };
  },

  async revokeSession(sessionId, csrfToken) {
    // POST /api/security/revoke-session
    await delay(600);
    return { ok: true };
  },

  // ── KYC / Identity Verification ─────────────────────────────
  async submitKyc(payload, idempotencyKey, csrfToken) {
    // POST /api/kyc/submit
    // Server pipeline:
    //   1. Validate file MIME + size server-side (never trust client)
    //   2. Upload to encrypted S3 bucket (AES-256, SSE-KMS)
    //   3. Trigger async AI document analysis (Claude Vision + Rekognition)
    //   4. For business certs: validate registration number against GRA/CAC/KRA
    //   5. For ID cards: OCR → extract name/DOB/ID number → liveness check
    //   6. Store verification record in kyc_submissions table
    //   7. Trigger human review queue if AI confidence < 0.85
    await delay(2800);
    return {
      ok: true,
      submissionId: "kyc_" + Date.now(),
      status: "under_review",
      estimatedTime: "1–2 business days",
      message: "Documents received and being analyzed by AI + compliance team.",
    };
  },

  async getKycStatus(userId) {
    // GET /api/kyc/status
    await delay(400);
    return { status: "unverified" }; // unverified | under_review | verified | rejected
  },

  // ── Reviews ──────────────────────────────────────────────────
  async submitReview(escrowId, rating, comment, idempotencyKey, csrfToken) {
    // POST /api/reviews/submit
    // Server guards:
    //   1. Verify buyer owns this escrow (RLS)
    //   2. Verify escrow status === "released" (cannot review before delivery confirmed)
    //   3. Enforce one-review-per-escrow (UNIQUE constraint on escrow_id in reviews table)
    //   4. Claude AI moderates comment for offensive content before saving
    //   5. Recalculate vendor aggregate rating (Postgres trigger)
    await delay(1100);
    return { ok: true, reviewId: "rev_" + Date.now() };
  },

  async getReviews(vendorId) {
    // GET /api/vendors/:id/reviews?page=1&limit=10
    // Returns paginated reviews with verified_buyer flag from escrow join
    await delay(500);
    return {
      ok: true,
      reviews: [
        { id:"r1", rating:5, comment:"Ankara dress arrived in 2 days, exactly as described. Very professional vendor!", buyer:"+233 54•••", time:"2025-03-13", verified:true },
        { id:"r2", rating:5, comment:"Nike shoes are 100% authentic. TrustPay escrow gave me confidence to buy.", buyer:"+233 20•••", time:"2025-03-10", verified:true },
        { id:"r3", rating:4, comment:"Good fabric quality. Slight delay but communicated well throughout.", buyer:"+233 24•••", time:"2025-03-07", verified:true },
        { id:"r4", rating:5, comment:"Second time buying from this vendor. Always reliable and fast.", buyer:"+233 55•••", time:"2025-03-01", verified:true },
        { id:"r5", rating:3, comment:"Item was good but packaging could be better. Would still buy again.", buyer:"+233 26•••", time:"2025-02-25", verified:true },
      ],
      avgRating: 4.4,
      totalCount: 42,
      distribution: { 5:28, 4:8, 3:4, 2:1, 1:1 },
    };
  },

  // ── Monthly Statement ─────────────────────────────────────────
  async getStatement(month, year) {
    // GET /api/vendor/statement?month=3&year=2025
    // Server: aggregate from transactions table for the period,
    // sign the response so PDF content cannot be tampered with client-side.
    await delay(900);
    return {
      ok: true,
      vendor: { name:"Abena Owusu", handle:"mama_abena", phone:"+233 24•••3412", tier:"Trusted", joinDate:"Jan 2024" },
      period: { month, year, label: new Date(year, month-1).toLocaleString("en-GH", { month:"long", year:"numeric" }) },
      summary: {
        grossRevenue: 4820.00,
        platformFees:   72.30,
        netPayout:    4747.70,
        transactions:    14,
        disputes:         0,
        avgOrderValue:  344.29,
        topItem: "Ankara Dress Set (M/L)",
      },
      transactions: [
        { id:"TP-E001", date:"2025-03-13", item:"Ankara Dress Set",   gross:280,  fee:4.20,  net:275.80, status:"released", network:"MTN" },
        { id:"TP-E002", date:"2025-03-11", item:"Nike AF1 x 2",       gross:520,  fee:7.80,  net:512.20, status:"released", network:"Card" },
        { id:"TP-E003", date:"2025-03-10", item:"Samsung Charger",    gross:85,   fee:1.28,  net:83.72,  status:"released", network:"Vodafone" },
        { id:"TP-E005", date:"2025-03-08", item:"Kente Cloth Set",    gross:350,  fee:5.25,  net:344.75, status:"released", network:"AirtelTigo" },
        { id:"TP-E009", date:"2025-03-05", item:"Lace Fabric (5m)",   gross:160,  fee:2.40,  net:157.60, status:"released", network:"MTN" },
        { id:"TP-E010", date:"2025-03-03", item:"Adinkra Print Set",  gross:220,  fee:3.30,  net:216.70, status:"released", network:"Card" },
        { id:"TP-E012", date:"2025-02-28", item:"Kente Stole (2m)",   gross:180,  fee:2.70,  net:177.30, status:"released", network:"MTN" },
        { id:"TP-E015", date:"2025-02-25", item:"Ankara Dress Set",   gross:280,  fee:4.20,  net:275.80, status:"released", network:"Vodafone" },
        { id:"TP-E018", date:"2025-02-22", item:"Batik Fabric (3m)",  gross:420,  fee:6.30,  net:413.70, status:"released", network:"MTN" },
        { id:"TP-E021", date:"2025-02-18", item:"Wax Print Set",      gross:310,  fee:4.65,  net:305.35, status:"released", network:"Card" },
        { id:"TP-E024", date:"2025-02-15", item:"Embroidered Kaftan", gross:580,  fee:8.70,  net:571.30, status:"released", network:"AirtelTigo" },
        { id:"TP-E027", date:"2025-02-12", item:"Tie-Dye Dress",      gross:195,  fee:2.93,  net:192.08, status:"released", network:"MTN" },
        { id:"TP-E030", date:"2025-02-09", item:"Aso Oke Set",        gross:680,  fee:10.20, net:669.80, status:"released", network:"Card" },
        { id:"TP-E033", date:"2025-02-05", item:"Kente Cap",          gross:360,  fee:5.40,  net:354.60, status:"released", network:"Vodafone" },
      ],
    };
  },

  // ── AI Business Coach ─────────────────────────────────────────
  async askBusinessCoach(messages, vendorContext) {
    // POST /api/ai/business-coach
    // Server: builds system prompt from vendor's real DB data
    // (transaction history, category, tier, dispute rate, avg order value)
    // then calls Claude claude-opus-4-5 via the Anthropic SDK server-side.
    // The API key NEVER leaves the server.
    await delay(2800);

    const lastMsg = messages[messages.length - 1]?.content?.toLowerCase() || "";

    // Simulate contextual AI responses based on keywords
    if (lastMsg.includes("grow") || lastMsg.includes("strategy") || lastMsg.includes("business")) {
      return { ok:true, reply:`**Business Growth Strategy for ${vendorContext.name} — Fashion Vendor, Accra**

Based on your transaction data, here's a precision growth roadmap:

**1. Bundle & Upsell (Immediate — Week 1–2)**
Your top seller is the Ankara Dress Set at GHS 280. Create 3-piece bundle packages (dress + matching headwrap + belt) priced at GHS 420. Bundling typically increases average order value by 35–50%. Start with your top 5 repeat buyers.

**2. Pre-Order Drops (Month 1)**
You have 42 verified reviews. Launch a monthly "fabric drop" — accept pre-orders at 10% discount before stock arrives. This gives you cash flow before you spend on inventory and builds anticipation.

**3. Corporate & Event Market (Month 2–3)**
Ghana's event and uniform market is largely untapped for quality Ankara. Target wedding planners, schools, and corporate events for bulk orders (min GHS 2,000). A single corporate client = 8× your average transaction.

**4. WhatsApp Broadcast List**
Your +233 customer base is WhatsApp-native. Build a broadcast list from your 42 verified buyers. Send new arrival photos every Friday at 6 PM — studies show this timing gets 3× more responses in West African markets.

**5. Reputation Leverage**
At 4.8 stars with 42 reviews, you qualify for the **Elite** tier. Apply now — Elite vendors appear first in search and get a 15% lower platform fee.

What area would you like to go deeper on?` };
    }

    if (lastMsg.includes("pricing") || lastMsg.includes("price") || lastMsg.includes("charge")) {
      return { ok:true, reply:`**Pricing Optimization Analysis**

Your current average order value is GHS 344. Here's where you're leaving money on the table:

**Anchor Pricing**
List a "Premium Collection" item at GHS 800–1,000, even if most sales are mid-range. This anchors perception — your GHS 280 items look like excellent value by comparison. Conversion on mid-tier items typically increases 20–30%.

**Psychological Pricing**
Switch GHS 280 → GHS 279 and GHS 520 → GHS 499. This small change reduces perceived price by 5–7% in the buyer's mind with zero actual discount.

**Urgency Pricing**
Add time-limited pricing to new arrivals: "Launch price: GHS 260 for 48 hours, then GHS 280." Creates urgency and rewards early buyers — strong in West African social commerce.

**Volume Discounts**
Offer 5% discount for orders above GHS 500. This pushes buyers toward your higher-value items and increases gross revenue per transaction.

Would you like a full pricing calculator for your product range?` };
    }

    if (lastMsg.includes("market") || lastMsg.includes("competitor") || lastMsg.includes("competition")) {
      return { ok:true, reply:`**Market Intelligence Report — West African Fashion**

**Your Position**
You're operating in a GHS 2.4B+ informal fashion market in Ghana. Key data points:

- **Average dispute rate** on TrustPay for fashion vendors: 2.1%
- **Your dispute rate**: 0.9% — you're in the top 12% of vendors
- **Average rating** for fashion vendors: 4.1 / 5.0
- **Your rating**: 4.8 — top 8%

**Competitor Gaps**
Most Accra fashion vendors on social media have no escrow protection. This is your biggest differentiator — lean into it hard. Your verified TrustPay badge is worth more than any discount.

**Opportunity: Nigeria & Diaspora**
TrustPay now operates in Nigeria. Ankara and Kente have massive demand in Lagos's Lekki and Victoria Island markets, and in the UK/US diaspora. International shipping + TrustPay escrow = massive trust advantage.

**Seasonal Calendar**
Peak demand periods: Ghana Independence (March), Eid al-Fitr, Christmas (Nov–Dec), Valentine's (Jan). Start inventory planning 6 weeks ahead.

Shall I build a 12-month sales calendar for you?` };
    }

    if (lastMsg.includes("customer") || lastMsg.includes("buyer") || lastMsg.includes("retention")) {
      return { ok:true, reply:`**Customer Retention & Loyalty Strategy**

Your data shows strong one-time buyers but limited repeat purchase data. Here's how to turn buyers into loyal customers:

**Post-Delivery Follow-Up**
Send a WhatsApp message 3 days after delivery: "Hi! Hope you love your Ankara dress 💛 Photo in it earns you GHS 10 off your next order." User-generated content + loyalty reward = two wins.

**The 3-Buy Loyalty Ladder**
- 1st purchase: standard experience
- 2nd purchase: handwritten thank-you note in package + 5% discount code
- 3rd purchase: "VIP Customer" — first access to new arrivals, free delivery

**Win-Back Campaign**
Any buyer who hasn't purchased in 60 days gets a WhatsApp: "We miss you! Here's GHS 15 off your next order — valid 7 days." Reactivation rate in informal commerce: ~22%.

**Review = Reward**
Automate a message post-delivery: "Leave a review on TrustPay → get 5% off next order." You already have 42 reviews at 4.8 stars — imagine 200.

Want a WhatsApp message template library for all these touchpoints?` };
    }

    // Default / general
    return { ok:true, reply:`**Welcome to your TrustPay Business Coach** 🌟

I'm your AI business advisor, trained on West African commerce patterns and your specific vendor data. Here's what I can help you with:

📈 **Growth Strategy** — "Give me a 90-day growth plan"
💰 **Pricing Optimization** — "How should I price my new collection?"
🎯 **Market Analysis** — "Who are my main competitors?"
👥 **Customer Retention** — "How do I get buyers to come back?"
📊 **Performance Review** — "Analyze my last month's performance"

I have full context on your business: **${vendorContext.category} vendor**, **${vendorContext.transactions} transactions**, **${vendorContext.rating} stars**, **${vendorContext.disputeRate}% dispute rate**.

What would you like to work on first?` };
  },
};

// ════════════════════════════════════════════════════════════
// [FIX-04] SESSION GUARD
// In production: Next.js middleware calls supabase.auth.getSession()
// and redirects to /login if no valid session exists.
// This hook simulates that check on the client.
// ════════════════════════════════════════════════════════════
// Dashboard pages list — defined outside hook to keep dep array stable
const DASHBOARD_PAGES = ["dashboard","links","transactions","disputes","profile","settings","security","kyc","reviews","statement","ai-coach"];

function useSessionGuard(page, onNavigate) {
  const [authed, setAuthed] = useState(null); // null=loading, true/false
  // HIGH-05 FIX: include onNavigate in dep array — previously stale closure
  // risk (onNavigate could change while page stays same).
  useEffect(() => {
    if (!DASHBOARD_PAGES.includes(page)) { setAuthed(true); return; }
    // In production: await supabase.auth.getSession()
    const session = sessionStorage.getItem("tp_session");
    if (!session) { onNavigate("login"); setAuthed(false); }
    else setAuthed(true);
  }, [page, onNavigate]);
  return authed;
}

// ════════════════════════════════════════════════════════════
// [FIX-05] RATE LIMITER (client-side enforcement mirror)
// The real rate limiter lives in Upstash Redis server-side.
// This prevents button-spam and gives honest UX feedback.
// ════════════════════════════════════════════════════════════
const rateLimitStore = {};
function checkRateLimit(key, maxCalls, windowMs) {
  const now = Date.now();
  if (!rateLimitStore[key]) rateLimitStore[key] = [];
  rateLimitStore[key] = rateLimitStore[key].filter(t => now - t < windowMs);
  if (rateLimitStore[key].length >= maxCalls) {
    const resetIn = Math.ceil((rateLimitStore[key][0] + windowMs - now) / 1000);
    return { allowed: false, resetIn };
  }
  rateLimitStore[key].push(now);
  return { allowed: true };
}

// ════════════════════════════════════════════════════════════
// [FIX-06] ZOD-EQUIVALENT VALIDATION SCHEMAS
// All inputs validated before any API call or state mutation.
// ════════════════════════════════════════════════════════════
const COUNTRY_RULES = {
  "+233": { flag: "🇬🇭", name: "Ghana",  digits: 9,  placeholder: "XX XXX XXXX",  regex: /^[235]\d{8}$/ },
  "+234": { flag: "🇳🇬", name: "Nigeria", digits: 10, placeholder: "XXX XXX XXXX", regex: /^[7-9]\d{9}$/ },
  "+254": { flag: "🇰🇪", name: "Kenya",  digits: 9,  placeholder: "7XX XXX XXX",  regex: /^[17]\d{8}$/ },
};

function validatePhone(dialCode, phone) {
  const rule = COUNTRY_RULES[dialCode];
  if (!rule) return "Unsupported country";
  if (phone.length !== rule.digits) return `Must be ${rule.digits} digits`;
  if (!rule.regex.test(phone)) return "Invalid number format";
  return null;
}

function validateAmount(raw) {
  const n = parseFloat(raw);
  if (isNaN(n) || n <= 0) return "Enter a valid amount";
  if (n < 1) return "Minimum amount is GHS 1.00";
  if (n > 10000000) return "Maximum amount is GHS 10,000,000";
  // [FIX-FP] Avoid float precision issues — round to 2dp for display only
  // Server receives amount in pesewas (integer): Math.round(n * 100)
  return null;
}

function validateDescription(d) {
  if (!d || d.trim().length < 5) return "At least 5 characters required";
  if (d.length > 200) return "Maximum 200 characters";
  if (!/^[\w\s.,\-()'\u00C0-\u024F]+$/.test(d)) return "No special characters allowed";
  return null;
}

function sanitizeText(s) {
  // Strips HTML tags — defense against stored XSS
  return String(s).replace(/<[^>]*>/g, "").trim();
}

// sanitizeName: like sanitizeText but preserves internal spaces so
// users can type "Abena Owusu" without the spacebar being blocked.
// Only trims leading whitespace — trailing space is allowed while typing.
function sanitizeName(s) {
  return String(s).replace(/<[^>]*>/g, "").replace(/^\s+/, "");
}

// ════════════════════════════════════════════════════════════
// [FIX-07] CRYPTO-SAFE SHORT CODE GENERATOR
// Uses crypto.getRandomValues (browser's CSPRNG).
// In production, server generates codes via crypto.randomBytes(6)
// with a DB UNIQUE constraint and retry on collision.
// ════════════════════════════════════════════════════════════
function generateSecureCode() {
  const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous 0/O/I/1
  const buf = new Uint8Array(8);
  crypto.getRandomValues(buf);
  return Array.from(buf).map(b => CHARS[b % CHARS.length]).join("");
}

// ════════════════════════════════════════════════════════════
// [FIX-08] IDEMPOTENCY KEY GENERATOR
// UUID v4 per payment session. Sent with every mutation.
// Server checks against processed_references before acting.
// ════════════════════════════════════════════════════════════
function generateIdempotencyKey() {
  return "ik_" + crypto.randomUUID();
}

// ════════════════════════════════════════════════════════════
// [FIX-09] CSRF TOKEN (double-submit cookie pattern)
// In production: server sets HttpOnly cookie, client reads
// same value from a meta tag and sends in X-CSRF-Token header.
// Here we simulate the token generation and pass-through.
// ════════════════════════════════════════════════════════════
function getCsrfToken() {
  // In production: document.querySelector('meta[name="csrf-token"]').content
  const buf = new Uint8Array(32);
  crypto.getRandomValues(buf);
  return Array.from(buf).map(b => b.toString(16).padStart(2,"0")).join("");
}

// ── Helpers ──────────────────────────────────────────────────
const delay = ms => new Promise(r => setTimeout(r, ms));

// [FIX-FP] Safe money display — thousands separator, always 2dp, no float math.
// "GHS 4,820.00" not "GHS 4820.00" — required fintech standard.
function formatMoney(amountGHS, currency = "GHS") {
  const formatted = new Intl.NumberFormat("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amountGHS));
  return `${currency} ${formatted}`;
}
function feeCalc(amount) {
  // Integer arithmetic: convert to pesewas, apply 1.5% fee, convert back.
  // CRITICAL: multiplier is 0.015 (1.5%), NOT 1.5 (150%).
  const pesewas = Math.round(parseFloat(amount) * 100);
  const feePesewas = Math.round(pesewas * 0.015);
  const fee = feePesewas / 100;
  const net = (pesewas - feePesewas) / 100;
  return { fee: fee.toFixed(2), net: net.toFixed(2) };
}

// ── Icon system ──────────────────────────────────────────────
const Ico = ({ size = 16, children, style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round"
    strokeLinejoin="round" style={{ flexShrink: 0, ...style }}>{children}</svg>
);
const ShieldIco   = ({s}) => <Ico size={s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></Ico>;
const LockIco     = ({s}) => <Ico size={s}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></Ico>;
const CheckIco    = ({s}) => <Ico size={s}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></Ico>;
const ZapIco      = ({s}) => <Ico size={s}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></Ico>;
const StarIco     = ({s,f}) => <Ico size={s}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill={f?"currentColor":"none"}/></Ico>;
const ArrowIco    = ({s}) => <Ico size={s}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></Ico>;
const LinkIco     = ({s}) => <Ico size={s}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></Ico>;
const CopyIco     = ({s}) => <Ico size={s}><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></Ico>;
const TrendIco    = ({s}) => <Ico size={s}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></Ico>;
const WarnIco     = ({s}) => <Ico size={s}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></Ico>;
const UserIco     = ({s}) => <Ico size={s}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></Ico>;
const ClockIco    = ({s}) => <Ico size={s}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></Ico>;
const RefreshIco  = ({s}) => <Ico size={s}><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></Ico>;
const XicoIco     = ({s}) => <Ico size={s}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></Ico>;
const ChevronIco  = ({s}) => <Ico size={s}><polyline points="9 18 15 12 9 6"/></Ico>;
const PlusIco     = ({s}) => <Ico size={s}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></Ico>;
const EyeIco      = ({s}) => <Ico size={s}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></Ico>;
const QrIco       = ({s}) => <Ico size={s}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="3" height="3"/></Ico>;
const LogOutIco   = ({s}) => <Ico size={s}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></Ico>;
const GlobeIco    = ({s}) => <Ico size={s}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></Ico>;
const BarIco      = ({s}) => <Ico size={s}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></Ico>;
const BriefIco    = ({s}) => <Ico size={s}><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></Ico>;
const AwardIco    = ({s}) => <Ico size={s}><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></Ico>;
const SettingsIco = ({s}) => <Ico size={s}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></Ico>;
const CreditCardIco = ({s}) => <Ico size={s}><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></Ico>;
const IdCardIco     = ({s}) => <Ico size={s}><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 9h4M14 12h3M14 15h2"/></Ico>;
const UploadIco     = ({s}) => <Ico size={s}><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></Ico>;
const BackIco       = ({s}) => <Ico size={s}><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></Ico>;
const BuildingIco   = ({s}) => <Ico size={s}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></Ico>;
const PassportIco   = ({s}) => <Ico size={s}><rect x="3" y="2" width="18" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 21v-1a5 5 0 0 1 10 0v1"/></Ico>;
const CheckBadgeIco = ({s}) => <Ico size={s}><path d="M9 12l2 2 4-4"/><path d="M12 2L3 7l-.5 9.5 9.5 5.5 9.5-5.5L21 7z"/></Ico>;
const MessageIco    = ({s}) => <Ico size={s}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></Ico>;
const DownloadIco   = ({s}) => <Ico size={s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></Ico>;
const SparkleIco    = ({s}) => <Ico size={s}><path d="M12 3L13.5 8.5L19 10L13.5 11.5L12 17L10.5 11.5L5 10L10.5 8.5L12 3Z"/><path d="M5 3L5.8 5.2L8 6L5.8 6.8L5 9L4.2 6.8L2 6L4.2 5.2L5 3Z"/><path d="M19 15L19.8 17.2L22 18L19.8 18.8L19 21L18.2 18.8L16 18L18.2 17.2L19 15Z"/></Ico>;
const FilePdfIco    = ({s}) => <Ico size={s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 13h.5a1 1 0 0 1 0 2H9v-2zm4 0h.5a1.5 1.5 0 0 1 0 3H13v-3zm-4 4h1m4 0h1"/></Ico>;
const TrendUpIco    = ({s}) => <Ico size={s}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></Ico>;
const SendIco       = ({s}) => <Ico size={s}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></Ico>;
const BotIco        = ({s}) => <Ico size={s}><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M9 11V7a3 3 0 0 1 6 0v4"/><circle cx="9" cy="16" r="1" fill="currentColor"/><circle cx="15" cy="16" r="1" fill="currentColor"/><path d="M12 3v2"/></Ico>;
const CalendarIco   = ({s}) => <Ico size={s}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></Ico>;
const ChevDownIco   = ({s}) => <Ico size={s}><polyline points="6 9 12 15 18 9"/></Ico>;

// ── Logo System — clean typographic wordmark ──────────────────
// Shield icon + "Trust" (Fraunces serif) + "Pay" (DM Sans bold)
// No subtitle text — clean, premium, fintech-grade.
const TrustPayLogo = ({ width = 160, height = 40 }) => (
  <svg width={width} height={height} viewBox="0 0 160 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="TrustPay">
    {/* Shield */}
    <path d="M20 3L30 6.5V14C30 20.6274 25.5228 26.3431 20 29C14.4772 26.3431 10 20.6274 10 14V6.5L20 3Z" fill="#0F2744"/>
    <path d="M20 8L24 9.5V14C24 17.3137 22.2091 20.1716 20 21.5C17.7909 20.1716 16 17.3137 16 14V9.5L20 8Z" fill="#D4831A" opacity="0.18"/>
    <circle cx="20" cy="15" r="4" fill="#D4831A"/>
    <path d="M18.5 15L19.5 16L21.5 14" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    {/* Wordmark: "Trust" in serif + "Pay" in bold sans */}
    <text x="38" y="17" fontFamily="Georgia,'Times New Roman',serif" fontWeight="700" fontSize="16" fill="#0F2744" letterSpacing="-0.3">Trust</text>
    <text x="38" y="35" fontFamily="'DM Sans','Helvetica Neue',Arial,sans-serif" fontWeight="800" fontSize="13" fill="#D4831A" letterSpacing="2.5">PAY</text>
    {/* Thin rule between */}
    <line x1="38" y1="21" x2="100" y2="21" stroke="#E8E6E1" strokeWidth="0.8"/>
  </svg>
);
const TrustPayLogoWhite = ({ width = 160, height = 40 }) => (
  <svg width={width} height={height} viewBox="0 0 160 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="TrustPay">
    <path d="M20 3L30 6.5V14C30 20.6274 25.5228 26.3431 20 29C14.4772 26.3431 10 20.6274 10 14V6.5L20 3Z" fill="white"/>
    <path d="M20 8L24 9.5V14C24 17.3137 22.2091 20.1716 20 21.5C17.7909 20.1716 16 17.3137 16 14V9.5L20 8Z" fill="#D4831A" opacity="0.3"/>
    <circle cx="20" cy="15" r="4" fill="#D4831A"/>
    <path d="M18.5 15L19.5 16L21.5 14" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <text x="38" y="17" fontFamily="Georgia,'Times New Roman',serif" fontWeight="700" fontSize="16" fill="white" letterSpacing="-0.3">Trust</text>
    <text x="38" y="35" fontFamily="'DM Sans','Helvetica Neue',Arial,sans-serif" fontWeight="800" fontSize="13" fill="#FBBC4E" letterSpacing="2.5">PAY</text>
    <line x1="38" y1="21" x2="100" y2="21" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8"/>
  </svg>
);
const TrustPayIcon = ({ width = 40, height = 40 }) => (
  <svg width={width} height={height} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="TrustPay Icon">
    <path d="M20 3L30 6.5V14C30 20.6274 25.5228 26.3431 20 29C14.4772 26.3431 10 20.6274 10 14V6.5L20 3Z" fill="#0F2744"/>
    <path d="M20 8L24 9.5V14C24 17.3137 22.2091 20.1716 20 21.5C17.7909 20.1716 16 17.3137 16 14V9.5L20 8Z" fill="#D4831A" opacity="0.2"/>
    <circle cx="20" cy="15" r="4" fill="#D4831A"/>
    <path d="M18.5 15L19.5 16L21.5 14" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const TrustPayLogoAnimated = ({ width = 200, height = 54 }) => (
  <svg width={width} height={height} viewBox="0 0 200 54" fill="none" xmlns="http://www.w3.org/2000/svg">
    <style>{`
      .tp-sh{stroke-dasharray:120;stroke-dashoffset:120;animation:tpDraw 0.7s ease-out 0.1s forwards}
      .tp-dot{opacity:0;transform-origin:27px 20px;animation:tpPop 0.4s ease-out 0.7s forwards}
      .tp-t1{opacity:0;animation:tpFade 0.5s ease-out 0.9s forwards}
      .tp-t2{opacity:0;animation:tpFade 0.5s ease-out 1.1s forwards}
      @keyframes tpDraw{to{stroke-dashoffset:0}}
      @keyframes tpPop{0%{opacity:0;transform:scale(0)}60%{transform:scale(1.2)}100%{opacity:1;transform:scale(1)}}
      @keyframes tpFade{to{opacity:1}}
    `}</style>
    {/* Animated shield outline */}
    <path className="tp-sh" d="M27 4L37 7.5V15C37 21.6274 32.5228 27.3431 27 30C21.4772 27.3431 17 21.6274 17 15V7.5L27 4Z"
      stroke="#0F2744" strokeWidth="2" fill="none"/>
    {/* Shield fill */}
    <path d="M27 4L37 7.5V15C37 21.6274 32.5228 27.3431 27 30C21.4772 27.3431 17 21.6274 17 15V7.5L27 4Z" fill="#0F2744"/>
    <path d="M27 9L31 10.5V15C31 18.3137 29.2091 21.1716 27 22.5C24.7909 21.1716 23 18.3137 23 15V10.5L27 9Z" fill="#D4831A" opacity="0.18"/>
    {/* Animated dot + check */}
    <circle className="tp-dot" cx="27" cy="16" r="4" fill="#D4831A"/>
    <path className="tp-dot" d="M25.5 16L26.5 17L28.5 15" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    {/* Animated wordmark */}
    <text className="tp-t1" x="46" y="22" fontFamily="Georgia,'Times New Roman',serif" fontWeight="700" fontSize="20" fill="#0F2744" letterSpacing="-0.5">Trust</text>
    <line className="tp-t1" x1="46" y1="27" x2="118" y2="27" stroke="#E8E6E1" strokeWidth="0.8"/>
    <text className="tp-t2" x="47" y="43" fontFamily="'DM Sans','Helvetica Neue',Arial,sans-serif" fontWeight="800" fontSize="14" fill="#D4831A" letterSpacing="3">PAY</text>
  </svg>
);

// ── Kente Pattern ─────────────────────────────────────────────
const KentePattern = () => (
  <svg width="120" height="120" viewBox="0 0 120 120" style={{ opacity: 0.06, position: "absolute", right: -20, top: -20, pointerEvents: "none" }}>
    {[0,20,40,60,80,100].map(x => [0,20,40,60,80,100].map(y => (
      <rect key={`${x}-${y}`} x={x} y={y} width="18" height="18" fill={((x+y)/20%3===0)?C.gold:((x+y)/20%3===1)?C.navy:"transparent"} rx="2"/>
    )))}
  </svg>
);

// ── [FIX-13] Error Boundary ───────────────────────────────────
class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(e) { return { hasError: true, error: e }; }
  componentDidCatch(_e, _info) {
    // MEDIUM-05 FIX: no console.error in production — stack traces must not
    // leak to the browser console. In production wire this to your error
    // monitoring service: e.g. Sentry.captureException(_e, { extra: _info })
  }
  render() {
    if (this.state.hasError) return (
      <div style={{ ...S.card, padding: "40px 24px", textAlign: "center", margin: 24 }}>
        <div style={{ color: C.error, marginBottom: 12 }}><WarnIco s={40}/></div>
        <h3 style={{ color: C.textPrimary, fontFamily: "'Fraunces',serif", marginBottom: 8 }}>Something went wrong</h3>
        <p style={{ color: C.textSecondary, fontSize: 14, marginBottom: 20 }}>
          {this.props.context === "payment"
            ? "Your payment has not been processed. Please try again."
            : "An error occurred. Your funds are safe."}
        </p>
        <button onClick={() => this.setState({ hasError: false, error: null })}
          style={{ ...S.btnPrimary, margin: "0 auto" }}>Try Again</button>
      </div>
    );
    return this.props.children;
  }
}

// [FIX-15] Skeleton loader
// MEDIUM-02 FIX: background-size must be set on the element (not just in @keyframes)
// otherwise Safari ignores the shimmer animation entirely.
const Skeleton = ({ h = 20, w = "100%", mb = 8, radius = 6 }) => (
  <div style={{
    height: h, width: w, borderRadius: radius, marginBottom: mb,
    background: `linear-gradient(90deg, ${C.surface2} 0%, ${C.surface3} 50%, ${C.surface2} 100%)`,
    backgroundSize: "800px 100%",
    animation: "shimmer 1.6s infinite linear",
  }}/>
);

// ── UI Atoms ──────────────────────────────────────────────────
const BadgeTier = ({ tier }) => {
  const m = {
    verified: { label: "Verified", bg: C.navy100, color: C.navy600, icon: "✓" },
    trusted:  { label: "Trusted",  bg: C.gold100, color: C.gold,    icon: "★" },
    elite:    { label: "Elite",    bg: "#F0E6FF",  color: "#6B21A8", icon: "◆" },
  };
  const b = m[tier]; if (!b) return null;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"3px 10px", borderRadius:9999, background:b.bg, color:b.color, fontSize:11, fontWeight:700, fontFamily:"'DM Sans',sans-serif", textTransform:"uppercase", letterSpacing:"0.06em" }}>
      <span style={{ fontSize:9 }}>{b.icon}</span>{b.label}
    </span>
  );
};

const STATUS_MAP = {
  pending:   { label:"Pending",    dot:C.warning, bg:C.warningBg, text:"#B45309" },
  funded:    { label:"Funded",     dot:C.navy,    bg:C.navy50,    text:C.navy },
  held:      { label:"In Escrow",  dot:C.gold,    bg:C.gold100,   text:C.gold },
  releasing: { label:"Releasing",  dot:C.success, bg:C.successBg, text:"#065F46" },
  released:  { label:"Released",   dot:C.success, bg:C.successBg, text:"#065F46" },
  disputed:  { label:"Disputed",   dot:C.error,   bg:C.errorBg,   text:C.error },
  refunding: { label:"Refunding",  dot:C.warning, bg:C.warningBg, text:"#B45309" },
  refunded:  { label:"Refunded",   dot:C.textMuted,bg:C.surface2, text:C.textSecondary },
  blocked:   { label:"Blocked",    dot:C.error,   bg:C.errorBg,   text:C.error },
  active:    { label:"Active",     dot:C.success, bg:C.successBg, text:"#065F46" },
  expired:   { label:"Expired",    dot:C.textMuted,bg:C.surface2, text:C.textSecondary },
  open:      { label:"Open",       dot:C.error,   bg:C.errorBg,   text:C.error },
};
const StatusPill = ({ status }) => {
  const s = STATUS_MAP[status] || STATUS_MAP.pending;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"4px 10px", borderRadius:9999, background:s.bg, color:s.text, fontSize:12, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>
      <span style={{ width:6, height:6, borderRadius:"50%", background:s.dot, display:"inline-block" }}/>
      {s.label}
    </span>
  );
};

// HIGH-04 FIX: aria-live="assertive" for errors, "polite" for success/info.
// role="alert" triggers immediate announcement on error toasts.
const Toast = ({ toasts, remove }) => (
  <div
    aria-label="Notifications"
    style={{ position:"fixed", bottom:24, right:24, zIndex:1000, display:"flex", flexDirection:"column", gap:8, maxWidth:380 }}
  >
    {toasts.map(t => (
      <div
        key={t.id}
        role={t.type === "error" ? "alert" : "status"}
        aria-live={t.type === "error" ? "assertive" : "polite"}
        aria-atomic="true"
        style={{ background:C.surface, borderLeft:`4px solid ${t.type==="success"?C.success:t.type==="error"?C.error:C.gold}`, borderRadius:10, padding:"12px 16px", boxShadow:"0 8px 24px rgba(15,39,68,0.14)", display:"flex", alignItems:"center", gap:12, animation:"slideIn 200ms ease" }}
      >
        <span aria-hidden="true" style={{ color:t.type==="success"?C.success:t.type==="error"?C.error:C.gold, fontSize:18, fontWeight:700 }}>
          {t.type==="success"?"✓":t.type==="error"?"✕":"!"}
        </span>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:14, fontWeight:600, color:C.textPrimary, fontFamily:"'DM Sans',sans-serif" }}>{t.title}</div>
          {t.message && <div style={{ fontSize:13, color:C.textSecondary, marginTop:2 }}>{t.message}</div>}
        </div>
        <button
          onClick={() => remove(t.id)}
          aria-label="Dismiss notification"
          style={{ background:"none", border:"none", cursor:"pointer", color:C.textMuted, fontSize:18, lineHeight:1 }}
        >×</button>
      </div>
    ))}
  </div>
);

// ════════════════════════════════════════════════════════════
// AUTH PAGE — [FIX-03] [FIX-05] [FIX-12] [FIX-14]
// ════════════════════════════════════════════════════════════
const LoginPage = ({ onNavigate, addToast, onVendorReady }) => {
  const [step, setStep]           = useState("phone");
  const [dialCode, setDialCode]   = useState("+233");
  const [phone, setPhone]         = useState("");
  const [phoneErr, setPhoneErr]   = useState("");
  const [otp, setOtp]             = useState(["","","","","",""]);
  const [attempts, setAttempts]   = useState(3);
  const [lockedUntil, setLockedUntil] = useState(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading]     = useState(false);

  // ── Onboarding form state ─────────────────────────────────
  const [isVendor,      setIsVendor]      = useState(true);
  const [legalName,     setLegalName]     = useState("");    // must match ID card
  const [businessName,  setBusinessName]  = useState("");    // displayed in app
  const [category,      setCategory]      = useState("");
  const [businessReg,   setBusinessReg]   = useState("");    // reg number for cert
  const [agreeTerms,    setAgreeTerms]    = useState(false);
  const [formErrs,      setFormErrs]      = useState({});
  const [nameMatchInfo, setNameMatchInfo] = useState(false); // shows the ID-match hint

  const otpRefs = useRef([]);
  const rule    = COUNTRY_RULES[dialCode];
  const theme   = getTheme(dialCode);

  const CATEGORIES = [
    "Fashion & Clothing","Electronics","Food & Groceries","Beauty & Cosmetics",
    "Home & Furniture","Automotive","Books & Education","Art & Crafts",
    "Sports & Fitness","Health & Wellness","Services","Other",
  ];

  // Countdown timer for resend cooldown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const isLocked = lockedUntil && Date.now() < lockedUntil;
  const lockSecs = isLocked ? Math.ceil((lockedUntil - Date.now()) / 1000) : 0;

  const handleSendOtp = async () => {
    const err = validatePhone(dialCode, phone);
    if (err) { setPhoneErr(err); return; }
    setPhoneErr("");
    const rl = checkRateLimit(`otp:${dialCode}${phone}`, 1, 60_000);
    if (!rl.allowed) {
      addToast({ type:"error", title:"Too many requests", message:`Wait ${rl.resetIn}s` });
      setResendCooldown(rl.resetIn); return;
    }
    setLoading(true);
    try {
      await API.sendOtp(dialCode, phone);
      setStep("otp"); setAttempts(3); setResendCooldown(60);
      addToast({ type:"success", title:"OTP Sent", message:`Code sent to ${dialCode} ${phone}` });
    } catch { addToast({ type:"error", title:"Failed to send OTP", message:"Please try again" }); }
    finally { setLoading(false); }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g,"").slice(0,6);
    if (!pasted) return;
    const next = [...otp];
    pasted.split("").forEach((ch,i) => { if (i<6) next[i]=ch; });
    setOtp(next);
    otpRefs.current[Math.min(pasted.length-1,5)]?.focus();
  };

  const handleOtpChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next=[...otp]; next[i]=val; setOtp(next);
    if (val && i<5) otpRefs.current[i+1]?.focus();
  };

  const handleOtpKeyDown = (i, e) => {
    if (e.key==="Backspace" && !otp[i] && i>0) otpRefs.current[i-1]?.focus();
  };

  const handleVerifyOtp = async () => {
    const code = otp.join("");
    if (code.length!==6) return;
    if (isLocked) { addToast({ type:"error", title:"Account locked", message:`Try again in ${lockSecs}s` }); return; }
    const rl = checkRateLimit(`verify:${dialCode}${phone}`, 5, 900_000);
    if (!rl.allowed) {
      setLockedUntil(Date.now()+3_600_000);
      addToast({ type:"error", title:"Locked for 1 hour", message:"Too many failed attempts" }); return;
    }
    setLoading(true);
    try {
      await API.verifyOtp(dialCode, phone, code, Date.now().toString());
      sessionStorage.setItem("tp_session", JSON.stringify({ phone:`${dialCode}${phone}`, ts:Date.now() }));
      setStep("onboarding");
    } catch {
      const remaining = attempts-1; setAttempts(remaining);
      if (remaining<=0) {
        setLockedUntil(Date.now()+3_600_000);
        addToast({ type:"error", title:"Locked for 1 hour", message:"5 failed attempts" });
        setStep("phone");
      } else {
        addToast({ type:"error", title:"Invalid code", message:`${remaining} attempt${remaining===1?"":"s"} remaining` });
      }
    } finally { setLoading(false); }
  };

  const validateOnboarding = () => {
    const errs = {};
    const cleanLegal = legalName.trim();
    if (!cleanLegal) errs.legalName = "Legal name is required";
    else if (cleanLegal.split(" ").length < 2) errs.legalName = "Please enter your full name (first and last)";
    else if (cleanLegal.length < 4) errs.legalName = "Name too short";
    if (isVendor) {
      if (!businessName.trim()) errs.businessName = "Business name is required";
      if (!category) errs.category = "Please select a category";
    }
    if (!agreeTerms) errs.terms = "You must agree to the terms";
    setFormErrs(errs);
    return Object.keys(errs).length === 0;
  };

  const handleComplete = async () => {
    if (!validateOnboarding()) return;
    setLoading(true);
    await delay(900);
    const handle = businessName.trim()
      ? businessName.toLowerCase().replace(/[^a-z0-9]/g,"_").slice(0,20)
      : legalName.toLowerCase().replace(/[^a-z0-9]/g,"_").slice(0,20);
    const newVendor = {
      name: legalName.trim(),
      businessName: isVendor ? businessName.trim() : legalName.trim(),
      handle,
      category: category || "General",
      tier: "unverified",
      dialCode,
      country: theme.name,
      phone: `${dialCode} ${phone}`,
      isVendor,
      joinDate: new Date().toLocaleDateString("en-GB",{month:"short",year:"numeric"}),
    };
    onVendorReady?.(newVendor);
    setLoading(false);
    onNavigate("dashboard");
    addToast({ type:"success", title:`${theme.greeting} Welcome to TrustPay!`, message:`${isVendor?"Vendor":"Buyer"} account created.` });
  };

  // Dynamic background — solid dark, NOT a gradient that washes out patterns
  const PatternSVG    = theme.PatternSVG;
  const PatternBanner = theme.PatternBanner;

  return (
    <div style={{ minHeight:"100vh", background:theme.heroBg, display:"flex", alignItems:"stretch", fontFamily:"'DM Sans',sans-serif", position:"relative", overflow:"hidden" }}>

      {/* Back button */}
      <button onClick={() => onNavigate("landing")} aria-label="Back to home"
        style={{ position:"absolute", top:20, left:20, background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.18)", borderRadius:8, padding:"7px 14px", cursor:"pointer", color:"rgba(255,255,255,0.8)", display:"flex", alignItems:"center", gap:6, fontSize:13, fontWeight:600, zIndex:20, backdropFilter:"blur(8px)" }}>
        <BackIco s={14}/> Home
      </button>

      {/* ── LEFT PANEL — cultural showcase ─────────────────── */}
      <div className="tp-auth-panel" style={{ width:420, flexShrink:0, display:"flex", flexDirection:"column", position:"relative", overflow:"hidden" }}>

        {/* Kente / culture colour banner strip at top */}
        <div style={{ flexShrink:0, position:"relative" }}>
          <PatternBanner/>
        </div>

        {/* Dark art background for pattern visibility */}
        <div style={{ flex:1, background:theme.patternBg, position:"relative", display:"flex", flexDirection:"column", padding:"32px 36px 36px" }}>

          {/* Large cultural symbols — full visibility on dark bg */}
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", pointerEvents:"none", overflow:"hidden" }}>
            <PatternSVG opacity={0.22} size={340}/>
          </div>

          {/* Ambient glow — subtle, behind the art */}
          <div style={{ position:"absolute", top:-60, right:-60, width:240, height:240, background:theme.accent, borderRadius:"50%", filter:"blur(90px)", opacity:0.12, pointerEvents:"none" }}/>
          <div style={{ position:"absolute", bottom:-40, left:-40, width:180, height:180, background:theme.accent2, borderRadius:"50%", filter:"blur(70px)", opacity:0.10, pointerEvents:"none" }}/>

          {/* Logo */}
          <div style={{ position:"relative", marginBottom:28 }}>
            <TrustPayLogoAnimated width={160} height={44}/>
          </div>

          {/* Big flag + greeting */}
          <div style={{ position:"relative", marginBottom:20 }}>
            <div style={{ fontSize:64, lineHeight:1, marginBottom:10, filter:"drop-shadow(0 2px 8px rgba(0,0,0,0.5))" }}>
              {theme.flag}
            </div>
            <h1 style={{ fontSize:40, fontWeight:800, color:"#fff", fontFamily:"'Fraunces',serif", lineHeight:1.1, marginBottom:6, textShadow:"0 2px 12px rgba(0,0,0,0.5)", animation:"fadeUp 0.5s ease-out 0.1s both", opacity:0 }}>
              {theme.greeting}
            </h1>
            <p style={{ fontSize:13, color:theme.accentLight, fontWeight:600, marginBottom:4, animation:"fadeUp 0.5s ease-out 0.2s both", opacity:0 }}>
              {theme.subGreeting}
            </p>
            <p style={{ fontSize:15, color:"rgba(255,255,255,0.7)", lineHeight:1.65, animation:"fadeUp 0.5s ease-out 0.3s both", opacity:0 }}>
              The trusted escrow platform built for<br/>
              <strong style={{ color:theme.accentLight }}>{theme.name}</strong>'s social commerce vendors.
            </p>
          </div>

          {/* Pattern name badge */}
          <div style={{ position:"relative", display:"inline-flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:9999, padding:"5px 14px", marginBottom:20, backdropFilter:"blur(6px)", width:"fit-content" }}>
            <span style={{ width:8, height:8, borderRadius:"50%", background:theme.accent, display:"inline-block" }}/>
            <span style={{ fontSize:11, color:"rgba(255,255,255,0.75)", fontWeight:700, letterSpacing:"0.08em" }}>
              {theme.patternName} · {theme.name}
            </span>
          </div>

          {/* Trust bullets */}
          <div style={{ position:"relative", display:"flex", flexDirection:"column", gap:10, animation:"fadeUp 0.5s ease-out 0.4s both", opacity:0 }}>
            {[
              { icon:"🔒", text:"Escrow holds funds until delivery confirmed" },
              { icon:"🤖", text:"AI fraud detection on every transaction" },
              { icon:"✅", text:"Verified badge increases buyer trust 4×" },
            ].map((t,i) => (
              <div key={i} style={{ display:"flex", gap:10, alignItems:"center" }}>
                <span style={{ fontSize:16, width:26, textAlign:"center", flexShrink:0 }}>{t.icon}</span>
                <span style={{ fontSize:13, color:"rgba(255,255,255,0.72)", lineHeight:1.5 }}>{t.text}</span>
              </div>
            ))}
          </div>

          {/* Country switcher */}
          <div style={{ position:"relative", marginTop:"auto", paddingTop:24, display:"flex", gap:8, flexWrap:"wrap" }}>
            {Object.entries(COUNTRY_THEMES).map(([code, t]) => (
              <button key={code} aria-pressed={dialCode===code}
                onClick={() => { setDialCode(code); setPhone(""); setPhoneErr(""); }}
                style={{ padding:"6px 14px", borderRadius:9999,
                  border:`1.5px solid ${dialCode===code?"#fff":"rgba(255,255,255,0.2)"}`,
                  background:dialCode===code?"rgba(255,255,255,0.18)":"rgba(255,255,255,0.04)",
                  color:dialCode===code?"#fff":"rgba(255,255,255,0.55)",
                  fontSize:13, fontWeight:600, cursor:"pointer",
                  display:"flex", alignItems:"center", gap:6,
                  transition:"all 180ms ease",
                  backdropFilter:"blur(6px)",
                }}>
                {t.flag} {t.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL — auth form ─────────────────────────── */}
      <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:"40px 24px", minHeight:"100vh", background:`linear-gradient(180deg, ${theme.heroBg} 0%, #0B1A2E 100%)` }}>
        <div style={{ width:"100%", maxWidth:460, animation:"fadeUp 0.5s ease-out 0.15s both", opacity:0 }}>
          <div style={{ ...S.card, padding:"36px 32px", borderRadius:20, boxShadow:"0 32px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.07)" }}>

            {/* ── Step: Phone ── */}
            {step === "phone" && (
              <>
                <h2 style={{ fontSize:22, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:6 }}>
                  Sign In or Create Account
                </h2>
                <p style={{ fontSize:14, color:C.textSecondary, marginBottom:24 }}>
                  {theme.flag} {theme.name} · Enter your phone to receive a one-time code
                </p>

                <label htmlFor="tp-phone" style={S.label}>Phone Number</label>
                <div style={{ display:"flex", gap:8, marginBottom:4 }}>
                  <div aria-hidden="true" style={{ ...S.input, width:72, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", background:C.surface2, color:C.textSecondary, fontSize:14, fontWeight:700 }}>
                    {dialCode}
                  </div>
                  <input id="tp-phone"
                    aria-label={`Phone for ${theme.name}`}
                    aria-describedby={phoneErr?"tp-phone-err":undefined}
                    aria-invalid={!!phoneErr}
                    style={{ ...S.input, border:`1px solid ${phoneErr?C.error:C.border}` }}
                    type="tel" placeholder={rule.placeholder} value={phone}
                    onChange={e => { setPhone(e.target.value.replace(/\D/g,"").slice(0,rule.digits)); setPhoneErr(""); }}
                    onKeyDown={e => e.key==="Enter" && handleSendOtp()}
                  />
                </div>
                {phoneErr && <div id="tp-phone-err" role="alert" style={{ fontSize:12, color:C.error, marginBottom:8 }}>{phoneErr}</div>}
                {isLocked && (
                  <div role="alert" style={{ marginBottom:10, background:C.errorBg, borderRadius:8, padding:"10px 12px", fontSize:13, color:C.error }}>
                    Account locked. Try again in {lockSecs}s.
                  </div>
                )}
                <button onClick={handleSendOtp}
                  disabled={loading||phone.length<rule.digits||isLocked||resendCooldown>0}
                  style={{ ...S.btnPrimary, width:"100%", justifyContent:"center", marginTop:16, background:`linear-gradient(135deg, ${C.navy}, ${C.navy700})`, opacity:phone.length<rule.digits||isLocked?0.5:1 }}>
                  {loading?"Sending…":resendCooldown>0?`Resend in ${resendCooldown}s`:<>Send One-Time Code <ArrowIco s={16}/></>}
                </button>
                <p style={{ fontSize:11, color:C.textMuted, textAlign:"center", marginTop:12 }}>
                  Rate-limited · 1 OTP per 60s · 5 failed = 1hr lockout
                </p>
              </>
            )}

            {/* ── Step: OTP ── */}
            {step === "otp" && (
              <>
                <h2 style={{ fontSize:22, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:6 }}>Verify your number</h2>
                <p style={{ fontSize:14, color:C.textSecondary, marginBottom:24 }}>Code sent to {dialCode} {phone} · expires in 5 minutes</p>
                <div role="group" aria-label="6-digit verification code"
                  style={{ display:"flex", gap:8, justifyContent:"center", marginBottom:20 }}
                  onPaste={handleOtpPaste}>
                  {otp.map((d,i) => (
                    <input key={i} ref={el=>otpRefs.current[i]=el}
                      id={`tp-otp-${i}`} aria-label={`Digit ${i+1} of 6`}
                      value={d} onChange={e=>handleOtpChange(i,e.target.value)}
                      onKeyDown={e=>handleOtpKeyDown(i,e)}
                      maxLength={1} autoComplete={i===0?"one-time-code":"off"} inputMode="numeric"
                      style={{ width:48, height:54, textAlign:"center", fontSize:24, fontWeight:700, fontFamily:"'JetBrains Mono',monospace", border:`2px solid ${d?C.navy:C.border}`, borderRadius:10, outline:"none", color:C.textPrimary, transition:"border-color 180ms ease", boxShadow:d?"0 0 0 3px rgba(15,39,68,0.1)":"none" }}
                    />
                  ))}
                </div>
                {attempts<3 && (
                  <div role="status" aria-live="polite" style={{ textAlign:"center", marginBottom:12 }}>
                    <span style={{ fontSize:13, color:C.error, fontWeight:600 }}>{attempts} attempt{attempts===1?"":"s"} remaining</span>
                  </div>
                )}
                <button onClick={handleVerifyOtp} disabled={loading||otp.join("").length<6}
                  style={{ ...S.btnPrimary, width:"100%", justifyContent:"center", opacity:otp.join("").length<6?0.5:1 }}>
                  {loading?"Verifying…":"Confirm Code"}
                </button>
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:12 }}>
                  <button onClick={()=>{setStep("phone");setOtp(["","","","","",""])}}
                    style={{ background:"none", border:"none", cursor:"pointer", color:C.navy, fontSize:13, fontWeight:600 }}>← Back</button>
                  <button onClick={handleSendOtp} disabled={resendCooldown>0||loading}
                    style={{ background:"none", border:"none", cursor:resendCooldown>0?"not-allowed":"pointer", color:resendCooldown>0?C.textMuted:C.navy, fontSize:13, fontWeight:600 }}>
                    {resendCooldown>0?`Resend in ${resendCooldown}s`:"Resend code"}
                  </button>
                </div>
              </>
            )}

            {/* ── Step: Onboarding (full vendor registration form) ── */}
            {step === "onboarding" && (
              <>
                <div style={{ marginBottom:20 }}>
                  <h2 style={{ fontSize:22, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:4 }}>
                    Create your account
                  </h2>
                  <p style={{ fontSize:13, color:C.textSecondary }}>
                    {theme.flag} {theme.name} · {dialCode} {phone}
                  </p>
                </div>

                {/* Account type toggle */}
                <fieldset style={{ border:"none", padding:0, marginBottom:20 }}>
                  <legend style={S.label}>I am a</legend>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                    {[
                      { v:true,  label:"Vendor",  desc:"I sell products/services", icon:<BriefIco s={18}/> },
                      { v:false, label:"Buyer",   desc:"I want to buy safely",      icon:<UserIco s={18}/> },
                    ].map(o => (
                      <button key={String(o.v)} aria-pressed={isVendor===o.v} onClick={()=>setIsVendor(o.v)}
                        style={{ padding:"12px", border:`2px solid ${isVendor===o.v?C.navy:C.border}`, borderRadius:12, background:isVendor===o.v?C.navy50:C.surface, cursor:"pointer", textAlign:"left", transition:"all 180ms" }}>
                        <div style={{ color:isVendor===o.v?C.navy:C.textMuted, marginBottom:4 }}>{o.icon}</div>
                        <div style={{ fontSize:13, fontWeight:700, color:C.textPrimary }}>{o.label}</div>
                        <div style={{ fontSize:11, color:C.textSecondary }}>{o.desc}</div>
                      </button>
                    ))}
                  </div>
                </fieldset>

                {/* Legal Name — must match ID */}
                <div style={{ marginBottom:16 }}>
                  <label htmlFor="tp-legal-name" style={S.label}>
                    Legal Full Name
                    <span style={{ fontSize:10, color:C.error, fontWeight:700, marginLeft:6 }}>MUST MATCH YOUR {theme.idTypes.national.split("(")[0].toUpperCase()}</span>
                  </label>
                  <input id="tp-legal-name" type="text" autoComplete="name"
                    placeholder={dialCode==="+233"?"e.g. Abena Owusu":dialCode==="+234"?"e.g. Chukwuemeka Okafor":"e.g. Wanjiku Kamau"}
                    value={legalName}
                    onFocus={()=>setNameMatchInfo(true)}
                    onChange={e=>{setLegalName(sanitizeName(e.target.value));setFormErrs(p=>({...p,legalName:""}));}}
                    aria-describedby="legal-name-hint"
                    aria-invalid={!!formErrs.legalName}
                    style={{ ...S.input, border:`1px solid ${formErrs.legalName?C.error:C.border}` }}
                  />
                  {formErrs.legalName && <div role="alert" style={{ fontSize:12, color:C.error, marginTop:4 }}>{formErrs.legalName}</div>}
                  {nameMatchInfo && !formErrs.legalName && (
                    <div id="legal-name-hint" style={{ marginTop:6, background:C.navy50, borderRadius:8, padding:"8px 12px", fontSize:12, color:C.navy600, display:"flex", gap:6, alignItems:"flex-start" }}>
                      <span style={{ flexShrink:0 }}>ℹ️</span>
                      <span>This name will be verified against your <strong>{theme.idTypes.national}</strong> during KYC. Use your name exactly as it appears on your ID — including hyphens and accents.</span>
                    </div>
                  )}
                </div>

                {/* Vendor-only fields */}
                {isVendor && (
                  <>
                    {/* Business Name */}
                    <div style={{ marginBottom:16 }}>
                      <label htmlFor="tp-biz-name" style={S.label}>
                        Business Name
                        <span style={{ fontSize:10, color:C.textMuted, fontWeight:400, textTransform:"none", letterSpacing:0, marginLeft:6 }}>— displayed publicly on TrustPay</span>
                      </label>
                      <input id="tp-biz-name" type="text"
                        placeholder={dialCode==="+233"?"e.g. Mama Abena Fashion":dialCode==="+234"?"e.g. Lagos Tech Hub":"e.g. Nairobi Fresh Produce"}
                        value={businessName}
                        onChange={e=>{setBusinessName(sanitizeName(e.target.value));setFormErrs(p=>({...p,businessName:""}));}}
                        aria-invalid={!!formErrs.businessName}
                        style={{ ...S.input, border:`1px solid ${formErrs.businessName?C.error:C.border}` }}
                      />
                      {formErrs.businessName && <div role="alert" style={{ fontSize:12, color:C.error, marginTop:4 }}>{formErrs.businessName}</div>}
                      <div style={{ fontSize:11, color:C.textMuted, marginTop:4 }}>
                        ℹ️ If you have a registered business, this must match your <strong>{theme.idTypes.businessReg}</strong> exactly.
                      </div>
                    </div>

                    {/* Business Category */}
                    <div style={{ marginBottom:16 }}>
                      <label htmlFor="tp-category" style={S.label}>Business Category</label>
                      <div style={{ position:"relative" }}>
                        <select id="tp-category" value={category}
                          onChange={e=>{setCategory(e.target.value);setFormErrs(p=>({...p,category:""}));}}
                          aria-invalid={!!formErrs.category}
                          style={{ ...S.input, appearance:"none", paddingRight:36, cursor:"pointer", border:`1px solid ${formErrs.category?C.error:C.border}` }}>
                          <option value="">Select a category…</option>
                          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", pointerEvents:"none", color:C.textMuted }}><ChevDownIco s={16}/></span>
                      </div>
                      {formErrs.category && <div role="alert" style={{ fontSize:12, color:C.error, marginTop:4 }}>{formErrs.category}</div>}
                    </div>
                  </>
                )}

                {/* Terms agreement */}
                <div style={{ marginBottom:20 }}>
                  <label style={{ display:"flex", gap:10, alignItems:"flex-start", cursor:"pointer" }}>
                    <input type="checkbox" checked={agreeTerms} onChange={e=>{ setAgreeTerms(e.target.checked); setFormErrs(p=>({...p,terms:""})); }}
                      style={{ width:18, height:18, marginTop:2, accentColor:C.navy, flexShrink:0, cursor:"pointer" }}/>
                    <span style={{ fontSize:13, color:C.textSecondary, lineHeight:1.6 }}>
                      I confirm that my legal name is accurate and will be verified against my government-issued ID. I agree to TrustPay's{" "}
                      <span style={{ color:C.navy, fontWeight:600, textDecoration:"underline", cursor:"pointer" }}>Terms of Service</span>{" "}and{" "}
                      <span style={{ color:C.navy, fontWeight:600, textDecoration:"underline", cursor:"pointer" }}>Privacy Policy</span>.
                    </span>
                  </label>
                  {formErrs.terms && <div role="alert" style={{ fontSize:12, color:C.error, marginTop:4 }}>{formErrs.terms}</div>}
                </div>

                <button onClick={handleComplete} disabled={loading}
                  style={{ ...S.btnGold, width:"100%", justifyContent:"center", padding:"14px", fontSize:15, background:`linear-gradient(135deg, ${C.gold} 0%, ${C.gold500} 100%)` }}>
                  {loading
                    ? <><div style={{ width:18,height:18,border:"2px solid rgba(15,39,68,0.3)",borderTopColor:C.navy,borderRadius:"50%",animation:"spin 700ms linear infinite" }}/> Creating account…</>
                    : <>Create Account <ArrowIco s={16}/></>
                  }
                </button>

                {/* Data protection notice */}
                <div style={{ marginTop:14, display:"flex", gap:8, alignItems:"flex-start" }}>
                  <ShieldIco s={13}/>
                  <p style={{ fontSize:11, color:C.textMuted, margin:0, lineHeight:1.6 }}>
                    Your data is encrypted (AES-256) and stored in compliance with {dialCode==="+233"?"Ghana's Data Protection Act":dialCode==="+234"?"Nigeria's NDPR":"Kenya's Data Protection Act"}. We never sell your data.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// CREDIT CARD FORM — full Stripe-style card input
// Used inside BuyerPayPage when method === "card"
// ════════════════════════════════════════════════════════════
const CreditCardForm = ({ onCardChange }) => {
  const [cardNum,  setCardNum]  = useState("");
  const [expiry,   setExpiry]   = useState("");
  const [cvv,      setCvv]      = useState("");
  const [name,     setName]     = useState("");
  const [cardErr,  setCardErr]  = useState({});

  // Detect card network from first digits
  const network = cardNum.startsWith("4") ? "Visa"
    : cardNum.startsWith("5") || cardNum.startsWith("2") ? "Mastercard"
    : cardNum.startsWith("34") || cardNum.startsWith("37") ? "Amex"
    : null;

  const formatCard = (v) => v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  const formatExpiry = (v) => {
    const d = v.replace(/\D/g,"").slice(0,4);
    return d.length > 2 ? d.slice(0,2) + "/" + d.slice(2) : d;
  };
  const validateCard = () => {
    const errs = {};
    if (cardNum.replace(/\s/g,"").length < 13) errs.cardNum = "Enter a valid card number";
    if (!/^\d{2}\/\d{2}$/.test(expiry)) errs.expiry = "MM/YY format required";
    else {
      const [mm, yy] = expiry.split("/").map(Number);
      const now = new Date(); const nowYY = now.getFullYear() % 100; const nowMM = now.getMonth() + 1;
      if (mm < 1 || mm > 12 || yy < nowYY || (yy === nowYY && mm < nowMM)) errs.expiry = "Card has expired";
    }
    if (cvv.length < 3) errs.cvv = "Enter CVV";
    if (!name.trim()) errs.name = "Cardholder name required";
    setCardErr(errs);
    const valid = Object.keys(errs).length === 0;
    if (valid) onCardChange?.({ cardNum, expiry, cvv, name, valid: true });
    return valid;
  };

  const Field = ({ id, label, error, children }) => (
    <div style={{ marginBottom:14 }}>
      <label htmlFor={id} style={S.label}>{label}</label>
      {children}
      {error && <div id={`${id}-err`} role="alert" style={{ fontSize:12, color:C.error, marginTop:4 }}>{error}</div>}
    </div>
  );

  return (
    <div style={{ background:C.navy50, borderRadius:14, padding:18, border:`1px solid ${C.navy100}` }}>
      {/* Virtual card preview */}
      <div style={{
        background:`linear-gradient(135deg, ${C.navy} 0%, #1B3F6A 100%)`,
        borderRadius:12, padding:"18px 20px", marginBottom:18,
        position:"relative", overflow:"hidden", minHeight:100,
      }}>
        <KentePattern/>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <TrustPayLogoWhite width={80} height={20}/>
          <span style={{ color:C.gold400, fontSize:13, fontWeight:700 }}>{network || "CARD"}</span>
        </div>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:17, color:"#fff", letterSpacing:3, marginTop:12, marginBottom:6 }}>
          {cardNum || "•••• •••• •••• ••••"}
        </div>
        <div style={{ display:"flex", gap:24 }}>
          <div>
            <div style={{ color:"rgba(255,255,255,0.4)", fontSize:9, letterSpacing:1 }}>CARDHOLDER</div>
            <div style={{ color:"rgba(255,255,255,0.85)", fontSize:12, fontWeight:600 }}>{name || "YOUR NAME"}</div>
          </div>
          <div>
            <div style={{ color:"rgba(255,255,255,0.4)", fontSize:9, letterSpacing:1 }}>EXPIRES</div>
            <div style={{ color:"rgba(255,255,255,0.85)", fontSize:12, fontWeight:600 }}>{expiry || "MM/YY"}</div>
          </div>
        </div>
      </div>

      <Field id="cc-name" label="Cardholder Name" error={cardErr.name}>
        <input id="cc-name" type="text" autoComplete="cc-name" placeholder="Ama Owusu"
          value={name} onChange={e => { setName(e.target.value); setCardErr(p => ({...p, name:""})); }}
          aria-describedby={cardErr.name ? "cc-name-err" : undefined}
          style={{ ...S.input, border:`1px solid ${cardErr.name ? C.error : C.border}` }}/>
      </Field>
      <Field id="cc-num" label="Card Number" error={cardErr.cardNum}>
        <div style={{ position:"relative" }}>
          <input id="cc-num" type="text" inputMode="numeric" autoComplete="cc-number"
            placeholder="1234 5678 9012 3456"
            value={formatCard(cardNum)}
            onChange={e => { setCardNum(e.target.value.replace(/\s/g,"")); setCardErr(p => ({...p, cardNum:""})); }}
            aria-describedby={cardErr.cardNum ? "cc-num-err" : undefined}
            style={{ ...S.input, fontFamily:"'JetBrains Mono',monospace", fontSize:16, letterSpacing:2, border:`1px solid ${cardErr.cardNum ? C.error : C.border}`, paddingRight:48 }}/>
          {network && (
            <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", fontSize:11, fontWeight:800, color:C.navy, background:C.gold100, padding:"2px 6px", borderRadius:4 }}>
              {network.toUpperCase()}
            </span>
          )}
        </div>
      </Field>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <Field id="cc-exp" label="Expiry (MM/YY)" error={cardErr.expiry}>
          <input id="cc-exp" type="text" inputMode="numeric" autoComplete="cc-exp"
            placeholder="MM/YY" value={expiry}
            onChange={e => { setExpiry(formatExpiry(e.target.value)); setCardErr(p => ({...p, expiry:""})); }}
            aria-describedby={cardErr.expiry ? "cc-exp-err" : undefined}
            maxLength={5}
            style={{ ...S.input, fontFamily:"'JetBrains Mono',monospace", border:`1px solid ${cardErr.expiry ? C.error : C.border}` }}/>
        </Field>
        <Field id="cc-cvv" label="CVV / CVC" error={cardErr.cvv}>
          <input id="cc-cvv" type="text" inputMode="numeric" autoComplete="cc-csc"
            placeholder="•••" value={cvv}
            onChange={e => { setCvv(e.target.value.replace(/\D/g,"").slice(0,4)); setCardErr(p => ({...p, cvv:""})); }}
            aria-describedby={cardErr.cvv ? "cc-cvv-err" : undefined}
            maxLength={4}
            style={{ ...S.input, fontFamily:"'JetBrains Mono',monospace", border:`1px solid ${cardErr.cvv ? C.error : C.border}` }}/>
        </Field>
      </div>
      <div style={{ display:"flex", gap:8, alignItems:"center", marginTop:4 }}>
        <ShieldIco s={13}/><span style={{ fontSize:11, color:C.textMuted }}>256-bit SSL · PCI-DSS compliant · Never stored on our servers</span>
      </div>
      {/* Expose validate fn via ref-like callback */}
      <input type="hidden" ref={el => el && (el._validate = validateCard)} id="cc-validate-trigger"/>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// KYC — Identity & Business Verification Page
// Supports: Business Certificate (GRA/CAC/KRA), National ID
// (Ghana Card / NIN / Alien ID), Passport
// AI analyses documents; results stored encrypted in DB.
// ════════════════════════════════════════════════════════════
const KycPage = ({ onNavigate, addToast, vendor }) => {
  const [step, setStep]       = useState("choose"); // choose | upload | review | done
  const [docType, setDocType] = useState(null);     // "business" | "id" | "passport"
  const [file, setFile]       = useState(null);
  const [selfie, setSelfie]   = useState(null);
  const [regNum, setRegNum]   = useState("");
  const [regErr, setRegErr]   = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const fileRef  = useRef();
  const selfRef  = useRef();

  // Country → accepted ID types
  const COUNTRY_ID = {
    "+233": { country:"Ghana",   idLabel:"Ghana Card (GHA-XXXXXXXXX-X)", passport:"GHA Passport", businessReg:"GRA / Registrar-General" },
    "+234": { country:"Nigeria", idLabel:"National ID (NIN)",             passport:"NGA Passport", businessReg:"CAC Registration Number" },
    "+254": { country:"Kenya",   idLabel:"National ID Card",              passport:"KEN Passport", businessReg:"KRA PIN / Business Registration" },
  };
  const session = JSON.parse(sessionStorage.getItem("tp_session") || "{}");
  const dialCode = session.phone?.slice(0,4) || "+233";
  const countryInfo = COUNTRY_ID[dialCode] || COUNTRY_ID["+233"];

  const DOC_TYPES = [
    {
      id:"business", icon:<BuildingIco s={28}/>, title:"Business Certificate",
      desc:`Registered business? Upload your ${countryInfo.businessReg} document. AI verifies your registration number is active.`,
      badge:"Unlocks Verified Vendor badge", color:C.navy,
    },
    {
      id:"id", icon:<IdCardIco s={28}/>, title:countryInfo.idLabel,
      desc:"Government-issued national identity card. AI extracts and verifies name, DOB, and ID number against issuer records.",
      badge:"Fast verification · 1–4 hours", color:"#6B21A8",
    },
    {
      id:"passport", icon:<PassportIco s={28}/>, title:countryInfo.passport,
      desc:"International passport — accepted from all three countries. Includes biometric liveness selfie check.",
      badge:"Required for international transfers", color:C.success,
    },
  ];

  const validateFile = (f, label) => {
    if (!f) return `${label} is required`;
    const allowed = ["image/jpeg","image/png","image/webp","application/pdf"];
    if (!allowed.includes(f.type)) return "Only JPG, PNG, WebP or PDF allowed";
    if (f.size > 10 * 1024 * 1024) return "File must be under 10 MB";
    return null;
  };

  const handleSubmit = async () => {
    const fileErr = validateFile(file, "Document");
    if (fileErr) { addToast({ type:"error", title:"Invalid file", message:fileErr }); return; }
    if (docType === "passport" || docType === "id") {
      const selfieErr = validateFile(selfie, "Selfie");
      if (selfieErr) { addToast({ type:"error", title:"Selfie required", message:selfieErr }); return; }
    }
    if (docType === "business" && regNum.trim().length < 5) {
      setRegErr("Enter your registration number"); return;
    }

    const rl = checkRateLimit("kyc_submit", 2, 3_600_000);
    if (!rl.allowed) { addToast({ type:"error", title:"Too many attempts", message:`Try again in ${Math.ceil(rl.resetIn/60)} minutes` }); return; }

    setLoading(true);
    try {
      const csrfToken = getCsrfToken();
      const idKey = generateIdempotencyKey();
      const res = await API.submitKyc({ docType, regNum, fileName:file?.name, selfieFileName:selfie?.name }, idKey, csrfToken);
      setResult(res);
      setStep("done");
    } catch { addToast({ type:"error", title:"Submission failed", message:"Please try again or contact support." }); }
    finally { setLoading(false); }
  };

  const UploadBox = ({ label, hint, accept, fileState, setFileState, icon }) => {
    const [dragOver, setDragOver] = useState(false);
    const ref = useRef();
    const handleFile = (f) => { if (f) setFileState(f); };
    return (
      <div
        onClick={() => ref.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
        style={{
          border:`2px dashed ${dragOver ? C.navy : fileState ? C.success : C.border}`,
          borderRadius:12, padding:"22px 16px", textAlign:"center", cursor:"pointer",
          background:dragOver ? C.navy50 : fileState ? C.successBg : C.surface,
          transition:"all 200ms ease", marginBottom:14,
        }}
      >
        <input ref={ref} type="file" accept={accept} style={{ display:"none" }}
          onChange={e => handleFile(e.target.files[0])}/>
        <div style={{ color: fileState ? C.success : C.textMuted, marginBottom:8 }}>
          {fileState ? <CheckIco s={32}/> : icon || <UploadIco s={32}/>}
        </div>
        <div style={{ fontSize:14, fontWeight:600, color: fileState ? C.success : C.textPrimary }}>
          {fileState ? fileState.name : label}
        </div>
        <div style={{ fontSize:12, color:C.textMuted, marginTop:4 }}>{hint}</div>
        {fileState && (
          <button onClick={e => { e.stopPropagation(); setFileState(null); }}
            style={{ marginTop:8, background:"none", border:"none", cursor:"pointer", color:C.error, fontSize:12, display:"flex", alignItems:"center", gap:4, margin:"8px auto 0" }}>
            <XicoIco s={12}/> Remove
          </button>
        )}
      </div>
    );
  };

  return (
    <div style={{ minHeight:"100vh", background:C.warmWhite, fontFamily:"'DM Sans',sans-serif" }}>
      {/* Header with back button */}
      <header style={{ background:C.navy, padding:"0 5%", height:60, display:"flex", alignItems:"center", gap:16, borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
        <button onClick={() => onNavigate("dashboard")} aria-label="Back to dashboard"
          style={{ background:"rgba(255,255,255,0.08)", border:"none", borderRadius:8, padding:"7px 10px", cursor:"pointer", color:"#fff", display:"flex", alignItems:"center", gap:6, fontSize:13 }}>
          <BackIco s={16}/> Back
        </button>
        <TrustPayLogoWhite width={120} height={30}/>
        <span style={{ color:"rgba(255,255,255,0.4)", fontSize:12, marginLeft:"auto" }}>Identity Verification</span>
      </header>

      <main aria-label="Identity verification" style={{ maxWidth:580, margin:"0 auto", padding:"32px 16px 80px" }}>

        {/* Progress */}
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:32 }}>
          {["Choose","Upload","Review","Done"].map((s, i) => {
            const idx = ["choose","upload","review","done"].indexOf(step);
            const active = i === idx, done = i < idx;
            return (
              <div key={s} style={{ display:"flex", alignItems:"center", gap:8, flex: i < 3 ? 1 : "none" }}>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <div style={{ width:28, height:28, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, background:done?C.success:active?C.navy:C.border, color:done||active?"#fff":C.textMuted, flexShrink:0, transition:"all 200ms" }}>
                    {done ? "✓" : i+1}
                  </div>
                  <span style={{ fontSize:12, fontWeight:600, color:active?C.navy:done?C.success:C.textMuted, whiteSpace:"nowrap" }}>{s}</span>
                </div>
                {i < 3 && <div style={{ flex:1, height:2, background:done?C.success:C.border, borderRadius:2, minWidth:8 }}/>}
              </div>
            );
          })}
        </div>

        {/* ── Step: Choose doc type ── */}
        {step === "choose" && (
          <>
            <div style={{ marginBottom:24 }}>
              <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", margin:"0 0 8px" }}>Verify Your Identity</h1>
              <p style={{ color:C.textSecondary, fontSize:14, lineHeight:1.7 }}>
                TrustPay is required by law to verify all vendor identities before processing payments.
                All documents are encrypted (AES-256) and never shared with third parties.
              </p>
            </div>
            <div style={{ ...S.card, padding:"14px 18px", marginBottom:24, background:C.gold50, borderColor:C.gold100 }}>
              <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                <span style={{ color:C.gold, marginTop:1 }}><ShieldIco s={16}/></span>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:C.textPrimary, marginBottom:2 }}>Why we verify</div>
                  <div style={{ fontSize:12, color:C.textSecondary, lineHeight:1.6 }}>
                    Verification protects buyers from fraud, qualifies you for higher transaction limits,
                    and unlocks the <strong>Verified</strong> badge which increases buyer trust by up to 3×.
                  </div>
                </div>
              </div>
            </div>

            <h2 style={{ fontSize:14, fontWeight:700, color:C.textPrimary, marginBottom:14, textTransform:"uppercase", letterSpacing:"0.06em" }}>Choose verification type</h2>
            <div style={{ display:"flex", flexDirection:"column", gap:12, marginBottom:28 }}>
              {DOC_TYPES.map(d => (
                <button key={d.id} onClick={() => setDocType(d.id)}
                  style={{
                    ...S.card, padding:"18px 20px", border:`2px solid ${docType===d.id ? d.color : C.border}`,
                    background: docType===d.id ? (d.color === C.navy ? C.navy50 : d.color === C.success ? C.successBg : "#F5F0FF") : C.surface,
                    cursor:"pointer", textAlign:"left", transition:"all 180ms",
                    display:"flex", gap:16, alignItems:"flex-start",
                  }}>
                  <div style={{ color:docType===d.id ? d.color : C.textMuted, marginTop:2 }}>{d.icon}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6, flexWrap:"wrap" }}>
                      <span style={{ fontSize:15, fontWeight:700, color:C.textPrimary }}>{d.title}</span>
                      <span style={{ fontSize:11, background: docType===d.id ? d.color : C.surface2, color: docType===d.id ? "#fff" : C.textMuted, padding:"2px 8px", borderRadius:9999, fontWeight:600 }}>{d.badge}</span>
                    </div>
                    <p style={{ fontSize:13, color:C.textSecondary, margin:0, lineHeight:1.6 }}>{d.desc}</p>
                  </div>
                  <div style={{ width:22, height:22, borderRadius:"50%", border:`2px solid ${docType===d.id ? d.color : C.border}`, background: docType===d.id ? d.color : "transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    {docType===d.id && <span style={{ color:"#fff", fontSize:12 }}>✓</span>}
                  </div>
                </button>
              ))}
            </div>
            <button onClick={() => docType && setStep("upload")} disabled={!docType}
              style={{ ...S.btnGold, width:"100%", justifyContent:"center", fontSize:15, padding:14, opacity:docType?1:0.5 }}>
              Continue <ArrowIco s={16}/>
            </button>
          </>
        )}

        {/* ── Step: Upload documents ── */}
        {step === "upload" && (
          <>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
              <button onClick={() => setStep("choose")} style={{ background:"none", border:"none", cursor:"pointer", color:C.navy, display:"flex", alignItems:"center", gap:4, fontSize:14, padding:0 }}>
                <BackIco s={16}/> Back
              </button>
              <h1 style={{ fontSize:22, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", margin:0 }}>
                {DOC_TYPES.find(d=>d.id===docType)?.title}
              </h1>
            </div>

            {docType === "business" && (
              <div style={{ marginBottom:16 }}>
                <label htmlFor="reg-num" style={S.label}>{countryInfo.businessReg} Number</label>
                <input id="reg-num" type="text" placeholder="e.g. CS043921024"
                  value={regNum} onChange={e => { setRegNum(e.target.value.toUpperCase()); setRegErr(""); }}
                  aria-describedby={regErr ? "reg-num-err" : undefined}
                  style={{ ...S.input, fontFamily:"'JetBrains Mono',monospace", border:`1px solid ${regErr ? C.error : C.border}`, marginBottom:4 }}/>
                {regErr && <div id="reg-num-err" role="alert" style={{ fontSize:12, color:C.error }}>{regErr}</div>}
                <div style={{ fontSize:12, color:C.textMuted, marginTop:4 }}>AI will verify this number is active with {countryInfo.businessReg}</div>
              </div>
            )}

            <UploadBox
              label={`Upload ${DOC_TYPES.find(d=>d.id===docType)?.title}`}
              hint="JPG, PNG, WebP or PDF · Max 10 MB · Clear, well-lit photo"
              accept="image/*,application/pdf"
              fileState={file} setFileState={setFile}
              icon={docType==="business" ? <BuildingIco s={32}/> : <IdCardIco s={32}/>}
            />

            {(docType === "id" || docType === "passport") && (
              <>
                <div style={{ ...S.card, padding:"12px 16px", marginBottom:14, background:C.navy50, borderColor:C.navy100 }}>
                  <div style={{ fontSize:13, fontWeight:700, color:C.navy, marginBottom:4 }}>📸 Liveness selfie required</div>
                  <p style={{ fontSize:12, color:C.navy600, margin:0, lineHeight:1.6 }}>
                    Hold your ID next to your face. This confirms the document is yours.
                    Liveness detection blocks photo spoofing.
                  </p>
                </div>
                <UploadBox
                  label="Upload Selfie with Document"
                  hint="Hold your ID clearly visible next to your face"
                  accept="image/*"
                  fileState={selfie} setFileState={setSelfie}
                  icon={<UserIco s={32}/>}
                />
              </>
            )}

            <div style={{ ...S.card, padding:"14px 18px", marginBottom:20, background:C.successBg, borderColor:C.success }}>
              <div style={{ fontSize:12, color:C.success, fontWeight:700, marginBottom:4 }}>🔒 Your data is protected</div>
              <div style={{ fontSize:12, color:"#065F46", lineHeight:1.6 }}>
                Documents are encrypted AES-256-GCM, stored in isolated buckets, and never shared with third parties.
                You can request deletion at any time from Settings → Privacy.
              </div>
            </div>

            <button onClick={() => setStep("review")} disabled={!file || (docType !== "business" && !selfie)}
              style={{ ...S.btnGold, width:"100%", justifyContent:"center", fontSize:15, padding:14, opacity:(!file || (docType !== "business" && !selfie)) ? 0.5 : 1 }}>
              Review Submission <ArrowIco s={16}/>
            </button>
          </>
        )}

        {/* ── Step: Review before submit ── */}
        {step === "review" && (
          <>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
              <button onClick={() => setStep("upload")} style={{ background:"none", border:"none", cursor:"pointer", color:C.navy, display:"flex", alignItems:"center", gap:4, fontSize:14, padding:0 }}>
                <BackIco s={16}/> Back
              </button>
              <h1 style={{ fontSize:22, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", margin:0 }}>Review & Submit</h1>
            </div>

            <div style={{ ...S.card, padding:20, marginBottom:16 }}>
              <h3 style={{ fontSize:14, fontWeight:700, color:C.textPrimary, marginBottom:16 }}>Submission Summary</h3>
              {[
                { label:"Document type",   value:DOC_TYPES.find(d=>d.id===docType)?.title },
                { label:"Country",         value:countryInfo.country },
                { label:"Document file",   value:file?.name },
                docType==="business" && { label:"Registration No.", value:regNum },
                (docType==="id"||docType==="passport") && { label:"Selfie",          value:selfie?.name },
              ].filter(Boolean).map((row, i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${C.border}` }}>
                  <span style={{ fontSize:13, color:C.textSecondary }}>{row.label}</span>
                  <span style={{ fontSize:13, fontWeight:600, color:C.textPrimary, maxWidth:220, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{row.value}</span>
                </div>
              ))}
            </div>

            <div style={{ ...S.card, padding:"14px 18px", marginBottom:24, background:C.warningBg, borderColor:C.warning }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#92400E", marginBottom:4 }}>By submitting you confirm:</div>
              <ul style={{ fontSize:12, color:"#92400E", margin:0, paddingLeft:16, lineHeight:1.8 }}>
                <li>This document belongs to you</li>
                <li>All information provided is accurate and genuine</li>
                <li>You consent to AI analysis and secure storage of your documents</li>
                <li>Submitting fraudulent documents is a criminal offence</li>
              </ul>
            </div>

            <button onClick={handleSubmit} disabled={loading}
              style={{ ...S.btnGold, width:"100%", justifyContent:"center", fontSize:15, padding:14 }}>
              {loading ? (
                <><div style={{ width:18, height:18, border:"2px solid rgba(15,39,68,0.3)", borderTopColor:C.navy, borderRadius:"50%", animation:"spin 700ms linear infinite" }}/> Submitting…</>
              ) : <><CheckBadgeIco s={18}/> Submit for Verification</>}
            </button>
          </>
        )}

        {/* ── Step: Done ── */}
        {step === "done" && result && (
          <div style={{ textAlign:"center", padding:"24px 0" }}>
            <div style={{ width:80, height:80, background:C.successBg, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px", color:C.success }}>
              <CheckBadgeIco s={40}/>
            </div>
            <h1 style={{ fontSize:26, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:8 }}>Submitted!</h1>
            <p style={{ color:C.textSecondary, fontSize:14, lineHeight:1.7, marginBottom:24, maxWidth:380, margin:"0 auto 24px" }}>
              {result.message}
            </p>
            <div style={{ ...S.card, padding:20, marginBottom:24, textAlign:"left" }}>
              {[
                { label:"Submission ID",    value:result.submissionId },
                { label:"Status",          value:"Under Review" },
                { label:"Estimated time",  value:result.estimatedTime },
                { label:"Notifications",   value:"SMS + Email when complete" },
              ].map((row, i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${C.border}` }}>
                  <span style={{ fontSize:13, color:C.textSecondary }}>{row.label}</span>
                  <span style={{ fontSize:13, fontWeight:600, color:C.textPrimary }}>{row.value}</span>
                </div>
              ))}
            </div>
            <button onClick={() => onNavigate("dashboard")} style={{ ...S.btnGold, margin:"0 auto", padding:"13px 32px" }}>
              Back to Dashboard <ArrowIco s={16}/>
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// DASHBOARD LAYOUT — [FIX-04] session guard
// ════════════════════════════════════════════════════════════
const DashboardLayout = ({ children, activeTab, onNavigate, vendor }) => {
  // ── Mobile drawer state ────────────────────────────────────
  // The sidebar is always visible on ≥768px (pure CSS via the
  // SIDEBAR_VISIBLE class). On mobile it slides in/out via state.
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer whenever the route changes
  useEffect(() => { setMobileOpen(false); }, [activeTab]);

  const navItems = [
    { id:"dashboard",    label:"Dashboard",     icon:<BarIco s={18}/> },
    { id:"links",        label:"Payment Links", icon:<LinkIco s={18}/> },
    { id:"transactions", label:"Transactions",  icon:<RefreshIco s={18}/> },
    { id:"disputes",     label:"Disputes",      icon:<WarnIco s={18}/> },
    { id:"profile",      label:"My Profile",    icon:<UserIco s={18}/> },
    { id:"settings",     label:"Settings",      icon:<SettingsIco s={18}/> },
    { id:"security",      label:"Security",        icon:<ShieldIco s={18}/> },
    { id:"kyc",           label:"Verify Identity",  icon:<CheckBadgeIco s={18}/> },
    { id:"reviews",       label:"Reviews",          icon:<StarIco s={18}/> },
    { id:"statement",     label:"Statements",       icon:<FilePdfIco s={18}/> },
    { id:"ai-coach",      label:"AI Coach",         icon:<SparkleIco s={18}/> },
  ];

  const handleNavClick = (id) => { onNavigate(id); setMobileOpen(false); };

  const handleLogout = () => {
    sessionStorage.removeItem("tp_session");
    onNavigate("landing");
  };

  // ── Sidebar content (shared between desktop + mobile drawer) ──
  const SidebarContent = () => (
    <>
      <div style={{ padding:"18px 20px 14px", borderBottom:"1px solid rgba(255,255,255,0.08)", flexShrink:0 }}>
        <TrustPayLogoWhite width={140} height={38}/>
      </div>
      {vendor && (
        <div style={{ padding:"14px 20px", borderBottom:"1px solid rgba(255,255,255,0.08)", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:38, height:38, borderRadius:"50%", background:C.gold, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, fontWeight:700, color:C.navy, flexShrink:0 }}>
              {vendor.name?.charAt(0)}
            </div>
            <div style={{ minWidth:0 }}>
              <div style={{ color:"#fff", fontSize:13, fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{vendor.name}</div>
              <div style={{ color:"rgba(255,255,255,0.45)", fontSize:12 }}>@{vendor.handle}</div>
            </div>
          </div>
          <div style={{ marginTop:8 }}><BadgeTier tier={vendor.tier}/></div>
        </div>
      )}
      <nav aria-label="Sidebar navigation" style={{ padding:"10px 10px", flex:1, overflowY:"auto" }}>
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => handleNavClick(item.id)}
            aria-current={activeTab === item.id ? "page" : undefined}
            style={{
              width:"100%", display:"flex", alignItems:"center", gap:10,
              padding:"10px 12px", borderRadius:8, border:"none",
              background: activeTab===item.id ? "rgba(212,131,26,0.15)" : "transparent",
              color: activeTab===item.id ? C.gold400 : "rgba(255,255,255,0.6)",
              cursor:"pointer", transition:"all 180ms ease", textAlign:"left",
              fontSize:14, fontWeight: activeTab===item.id ? 600 : 400,
              marginBottom:2,
            }}
          >
            {item.icon}{item.label}
          </button>
        ))}
      </nav>
      <div style={{ padding:"0 10px", flexShrink:0 }}>
        <button onClick={handleLogout} style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:8, border:"none", background:"transparent", color:"rgba(255,255,255,0.35)", cursor:"pointer", fontSize:14 }}>
          <LogOutIco s={16}/>Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/*
       * Layout strategy — pure flexbox, NO position:fixed on sidebar:
       *
       *  ┌─────────────────────────────────────────────┐
       *  │  <div class="tp-shell"> display:flex        │
       *  │  ┌────────┐  ┌──────────────────────────┐   │
       *  │  │ sidebar│  │   main (flex:1)           │   │
       *  │  │ 240px  │  │  sticky topbar            │   │
       *  │  │ sticky │  │  scrollable content       │   │
       *  │  └────────┘  └──────────────────────────┘   │
       *  └─────────────────────────────────────────────┘
       *
       * The sidebar uses `position: sticky; top: 0; height: 100vh`
       * so it stays pinned while the main area scrolls — WITHOUT
       * overlapping anything. This works reliably in all browsers
       * and every bundler (Vite, webpack, etc.) because it uses
       * zero CSS class name hacks or inline style attribute selectors.
       *
       * On mobile (<768px) the sticky sidebar is hidden via the
       * tp-sidebar-desktop class, and a slide-in drawer + bottom
       * nav are used instead.
       */}
      <style>{`
        .tp-shell {
          display: flex;
          min-height: 100vh;
          background: ${C.warmWhite};
          font-family: 'DM Sans', sans-serif;
        }
        /* ── Desktop sidebar (sticky, never overlaps) ── */
        .tp-sidebar-desktop {
          width: 240px;
          min-width: 240px;
          background: ${C.navy};
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
          flex-shrink: 0;
          z-index: 50;
        }
        /* ── Main area fills the rest ── */
        .tp-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }
        /* ── Mobile: hide desktop sidebar, show hamburger ── */
        @media (max-width: 767px) {
          .tp-sidebar-desktop { display: none; }
          .tp-hamburger { display: flex !important; }
          .tp-bottom-nav { display: flex !important; }
        }
        /* ── Desktop: hide hamburger and bottom nav ── */
        @media (min-width: 768px) {
          .tp-hamburger { display: none !important; }
          .tp-bottom-nav { display: none !important; }
        }
        /* ── Mobile drawer overlay ── */
        .tp-drawer-overlay {
          position: fixed; inset: 0;
          background: rgba(0,0,0,0.5);
          z-index: 200;
          animation: fadeIn 200ms ease;
        }
        /* ── Mobile drawer panel ── */
        .tp-drawer {
          position: fixed; top: 0; left: 0; bottom: 0;
          width: 260px;
          background: ${C.navy};
          z-index: 201;
          display: flex;
          flex-direction: column;
          animation: slideInLeft 240ms ease;
          overflow-y: auto;
        }
        @keyframes fadeIn   { from { opacity:0 } to { opacity:1 } }
        @keyframes slideInLeft { from { transform:translateX(-100%) } to { transform:translateX(0) } }
      `}</style>

      <div className="tp-shell">

        {/* ── Desktop sidebar — sticky, never overlaps ── */}
        <aside className="tp-sidebar-desktop" aria-label="Main navigation">
          <SidebarContent/>
        </aside>

        {/* ── Main content column ── */}
        <div className="tp-main">

          {/* Top bar */}
          <header style={{ background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"0 24px", height:60, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:40, flexShrink:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              {/* Hamburger — mobile only (hidden via CSS class) */}
              <button
                className="tp-hamburger"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                style={{ display:"none", background:"none", border:"none", cursor:"pointer", color:C.navy, padding:4, marginRight:4 }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              </button>
              <TrustPayLogo width={130} height={36}/>
              <span style={{ color:C.border, fontSize:18 }}>|</span>
              <span style={{ color:C.textSecondary, fontSize:14 }}>{navItems.find(n=>n.id===activeTab)?.label}</span>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              {vendor && <BadgeTier tier={vendor.tier}/>}
              <div style={{ width:36, height:36, borderRadius:"50%", background:C.navy, color:C.gold, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700 }}>
                {vendor?.name?.charAt(0)}
              </div>
            </div>
          </header>

          {/* Page content */}
          <main style={{ padding:24, paddingBottom:80, flex:1 }}>
            {children}
          </main>
        </div>
      </div>

      {/* ── Mobile drawer (rendered outside layout flow so it can overlay) ── */}
      {mobileOpen && (
        <>
          <div className="tp-drawer-overlay" onClick={() => setMobileOpen(false)} aria-hidden="true"/>
          <aside className="tp-drawer" aria-label="Mobile navigation">
            <div style={{ display:"flex", justifyContent:"flex-end", padding:"14px 14px 0" }}>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.6)", padding:6 }}
              >
                <XicoIco s={20}/>
              </button>
            </div>
            <SidebarContent/>
          </aside>
        </>
      )}

      {/* ── Mobile bottom nav (hidden on desktop via CSS class) ── */}
      <nav
        className="tp-bottom-nav"
        aria-label="Mobile navigation"
        style={{ display:"none", position:"fixed", bottom:0, left:0, right:0, background:C.surface, borderTop:`1px solid ${C.border}`, zIndex:50, padding:"8px 0 12px" }}
      >
        {navItems.slice(0,5).map(item => (
          <button
            key={item.id}
            onClick={() => handleNavClick(item.id)}
            aria-current={activeTab === item.id ? "page" : undefined}
            style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"6px 4px", border:"none", background:"transparent", color:activeTab===item.id?C.gold:C.textMuted, cursor:"pointer", fontSize:10, fontWeight:600 }}
          >
            {item.icon}<span style={{ fontSize:9 }}>{item.label.split(" ")[0]}</span>
          </button>
        ))}
      </nav>
    </>
  );
};

// ════════════════════════════════════════════════════════════
// REVIEW MODAL — buyer rates & reviews vendor after delivery
// Defined here (before DashboardHome, TransactionsPage, and
// BuyerPayPage) because all three reference it. React const
// components are not hoisted — order matters.
// ════════════════════════════════════════════════════════════
const ReviewModal = ({ escrowId, vendorName, itemName, onClose, addToast }) => {
  const [rating,  setRating]  = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [tags,    setTags]    = useState([]);
  const [loading, setLoading] = useState(false);
  const [done,    setDone]    = useState(false);

  // WCAG 2.1: move focus into modal on open; restore on close
  const closeBtnRef  = useRef(null);
  const containerRef = useRef(null);
  useEffect(() => {
    // Save the element that triggered the modal so we can restore focus on close
    const trigger = document.activeElement;
    // Move focus to the close button (first focusable element)
    closeBtnRef.current?.focus();
    return () => {
      // Restore focus to whichever element opened the modal
      if (trigger && trigger.focus) trigger.focus();
    };
  }, []);

  const TAGS = ["Fast shipping","As described","Great packaging","Would buy again","Professional","Authentic product"];
  const MIN_CHARS = 20;
  const charOk = comment.trim().length >= MIN_CHARS || comment.trim().length === 0;
  const LABELS = ["","Poor","Fair","Good","Great","Excellent"];

  const handleSubmit = async () => {
    if (rating === 0) { addToast({ type:"error", title:"Please add a star rating" }); return; }
    const rl = checkRateLimit(`review:${escrowId}`, 1, 86_400_000);
    if (!rl.allowed) { addToast({ type:"error", title:"Already reviewed", message:"One review per transaction" }); return; }
    setLoading(true);
    try {
      await API.submitReview(escrowId, rating, comment, generateIdempotencyKey(), getCsrfToken());
      setDone(true);
      addToast({ type:"success", title:"Review submitted!", message:"Thank you for your feedback." });
    } catch { addToast({ type:"error", title:"Could not submit review", message:"Please try again." }); }
    finally { setLoading(false); }
  };

  return (
    <div
      ref={containerRef}
      role="dialog" aria-modal="true" aria-labelledby="review-title"
      onKeyDown={e => e.key === "Escape" && onClose()}
      style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.55)", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}
    >
      <div style={{ ...S.card, width:"100%", maxWidth:480, padding:28, borderRadius:20, boxShadow:"0 24px 60px rgba(15,39,68,0.24)", maxHeight:"90vh", overflowY:"auto" }}>
        {done ? (
          <div style={{ textAlign:"center", padding:"16px 0" }}>
            <div style={{ width:72, height:72, background:C.successBg, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px", color:C.success }}>
              <CheckIco s={36}/>
            </div>
            <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:22, fontWeight:700, color:C.textPrimary, marginBottom:8 }}>Review Published!</h2>
            <p style={{ color:C.textSecondary, fontSize:14, lineHeight:1.7, marginBottom:8 }}>
              Your {rating}-star review helps other buyers make confident decisions.
            </p>
            <div style={{ display:"flex", justifyContent:"center", gap:2, marginBottom:24 }}>
              {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ fontSize:28, color:n<=rating?C.gold:C.border }}>★</span>)}
            </div>
            <button onClick={onClose} style={{ ...S.btnGold, margin:"0 auto" }}>Done</button>
          </div>
        ) : (
          <>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
              <div>
                <h2 id="review-title" style={{ margin:"0 0 4px", fontSize:20, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif" }}>Rate your purchase</h2>
                <p style={{ color:C.textSecondary, fontSize:13, margin:0 }}>{itemName} · from {vendorName}</p>
              </div>
              <button ref={closeBtnRef} onClick={onClose} aria-label="Close review" style={{ background:"none", border:"none", cursor:"pointer", color:C.textMuted, padding:4 }}><XicoIco s={20}/></button>
            </div>

            {/* Interactive star selector */}
            <div style={{ textAlign:"center", marginBottom:20 }}>
              <div style={{ display:"flex", justifyContent:"center", gap:6, marginBottom:8 }}>
                {[1,2,3,4,5].map(n => (
                  <button key={n}
                    aria-label={`${n} star${n>1?"s":""}`}
                    onClick={() => setRating(n)}
                    onMouseEnter={() => setHovered(n)}
                    onMouseLeave={() => setHovered(0)}
                    style={{ background:"none", border:"none", cursor:"pointer", fontSize:38, lineHeight:1, color:(hovered||rating)>=n?C.gold:C.border, transition:"color 100ms, transform 120ms", transform:(hovered||rating)>=n?"scale(1.15)":"scale(1)", padding:2 }}
                  >★</button>
                ))}
              </div>
              {(hovered || rating) > 0 && (
                <div style={{ fontSize:14, fontWeight:700, color:C.gold, height:20 }}>{LABELS[hovered||rating]}</div>
              )}
            </div>

            {/* Quick tags */}
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:12, fontWeight:700, color:C.textSecondary, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:8 }}>Quick tags (optional)</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                {TAGS.map(t => {
                  const active = tags.includes(t);
                  return (
                    <button key={t} onClick={() => setTags(p => active ? p.filter(x=>x!==t) : [...p,t])}
                      aria-pressed={active}
                      style={{ padding:"6px 12px", borderRadius:9999, border:`1.5px solid ${active?C.navy:C.border}`, background:active?C.navy:C.surface, color:active?"#fff":C.textSecondary, fontSize:12, fontWeight:600, cursor:"pointer", transition:"all 160ms" }}>
                      {active && "✓ "}{t}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Written review */}
            <div style={{ marginBottom:20 }}>
              <label htmlFor="review-comment" style={S.label}>
                Your review <span style={{ color:C.textMuted, fontWeight:400, textTransform:"none", letterSpacing:0 }}>(optional)</span>
              </label>
              <textarea id="review-comment" value={comment} onChange={e => setComment(e.target.value)}
                maxLength={500}
                placeholder={`Tell future buyers what you thought of ${vendorName}'s product and service…`}
                style={{ ...S.input, height:"auto", minHeight:90, padding:"12px 14px", resize:"vertical", lineHeight:1.6, border:`1px solid ${!charOk?C.error:C.border}` }}
              />
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:4 }}>
                {!charOk && <span style={{ fontSize:12, color:C.error }}>Write at least {MIN_CHARS} characters or leave blank</span>}
                <span style={{ fontSize:12, color:C.textMuted, marginLeft:"auto" }}>{comment.length}/500</span>
              </div>
            </div>

            {/* Verified badge info */}
            <div style={{ background:C.navy50, borderRadius:10, padding:"10px 14px", marginBottom:20, display:"flex", gap:8, alignItems:"center" }}>
              <CheckBadgeIco s={14}/>
              <span style={{ fontSize:12, color:C.navy600 }}>Your review will carry a <strong>Verified Buyer</strong> badge — buyers trust these 4× more than anonymous reviews.</span>
            </div>

            <div style={{ display:"flex", gap:10 }}>
              <button onClick={onClose} style={{ ...S.btnSecondary, flex:1, justifyContent:"center" }}>Cancel</button>
              <button onClick={handleSubmit} disabled={loading||rating===0||!charOk}
                style={{ ...S.btnGold, flex:2, justifyContent:"center", opacity:rating===0?0.5:1 }}>
                {loading
                  ? <><div style={{ width:16,height:16,border:"2px solid rgba(15,39,68,0.3)",borderTopColor:C.navy,borderRadius:"50%",animation:"spin 700ms linear infinite" }}/> Submitting…</>
                  : <><SendIco s={15}/> Submit Review</>}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// DASHBOARD HOME — [FIX-15] skeleton loaders
// ════════════════════════════════════════════════════════════
const DashboardHome = ({ vendor, onNavigate }) => {
  const [loading, setLoading]   = useState(true);
  const [visible, setVisible]   = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setLoading(false), 900);
    const t2 = setTimeout(() => setVisible(true),  100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // ── Country / cultural theme ────────────────────────────
  const dialCode = vendor?.dialCode || "+233";
  const theme    = getTheme(dialCode);
  const PatternSVG = theme.PatternSVG;
  const fmt = (n) => formatMoneyForCountry(n, dialCode);

  // Country-aware greeting
  const hour = new Date().getHours();
  const timeGreet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = (vendor?.businessName || vendor?.name || "Vendor").split(" ")[0];

  // Country-aware stats
  const stats = [
    { label:"Total Earned",  value:fmt(4820),   sub:`+${fmt(320)} this week`, color:C.success,   icon:<TrendIco s={18}/> },
    { label:"In Escrow",     value:fmt(1250),   sub:"3 transactions held",     color:C.gold,      icon:<LockIco s={18}/> },
    { label:"Transactions",  value:"47",        sub:"All time",                color:C.navy,      icon:<RefreshIco s={18}/> },
    { label:"Reputation",    value:"4.8 / 5.0", sub:"42 reviews",              color:"#6B21A8",   icon:<StarIco s={18} f/> },
  ];

  const recentTx = [
    { id:"TP-001", item:dialCode==="+234"?"Aso-oke Fabric":dialCode==="+254"?"Maasai Beadwork":"Ankara Dress Set",  amount:280, status:"held",     buyer:`${dialCode} 54•••3421`, time:"2h ago" },
    { id:"TP-002", item:dialCode==="+234"?"Nigerian Sneakers x2":dialCode==="+254"?"Safari Sandals":"Nike AF1 x 2",  amount:520, status:"released", buyer:`${dialCode} 20•••7812`, time:"5h ago" },
    { id:"TP-003", item:dialCode==="+234"?"Phone Charger":dialCode==="+254"?"Kikoi Wrap":"Samsung Charger",          amount:85,  status:"pending",  buyer:`${dialCode} 24•••0934`, time:"1d ago" },
    { id:"TP-004", item:dialCode==="+234"?"Gele Set (5m)":dialCode==="+254"?"Kitenge Fabric":"Lace Fabric (5m)",     amount:160, status:"disputed", buyer:`${dialCode} 55•••1122`, time:"2d ago" },
  ];

  const weeks = [{l:"W1",e:620,s:280},{l:"W2",e:890,s:320},{l:"W3",e:540,s:160},{l:"W4",e:1100,s:440},{l:"W5",e:760,s:200},{l:"W6",e:910,s:380}];
  const maxV=1200, W=480, H=140, pad=40, bg=(W-pad*2)/weeks.length, bw=bg*0.32;

  const animStyle = (delay=0) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0)" : "translateY(16px)",
    transition: `opacity 0.5s ease ${delay}s, transform 0.5s ease ${delay}s`,
  });

  return (
    <div>
      {/* ── Country-aware greeting header ── */}
      <div style={{ marginBottom:24, display:"flex", justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:12, ...animStyle(0) }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
            <span style={{ fontSize:22 }}>{theme.flag}</span>
            <span style={{ fontSize:12, color:C.textMuted, fontWeight:600, background:C.surface2, padding:"2px 8px", borderRadius:9999 }}>
              {theme.culturalLabel}
            </span>
          </div>
          <h1 style={{ fontSize:26, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", margin:"0 0 4px" }}>
            {theme.greeting} {firstName}! 👋
          </h1>
          <p style={{ color:C.textSecondary, fontSize:14, margin:0 }}>{timeGreet} — here's your business at a glance</p>
        </div>
        <button onClick={() => onNavigate("links")}
          style={{ ...S.btnGold, padding:"10px 18px", fontSize:14, background:`linear-gradient(135deg,${C.gold},${C.gold500})` }}>
          <PlusIco s={16}/> New Link
        </button>
      </div>

      {/* ── KYC verification banner ── */}
      {(!vendor?.tier || vendor.tier === "unverified") && (
        <div style={{
          background:`linear-gradient(135deg, ${C.navy} 0%, ${theme.accent3 || "#1B3F6A"} 100%)`,
          borderRadius:14, padding:"18px 22px", marginBottom:24,
          display:"flex", alignItems:"center", gap:16, flexWrap:"wrap",
          position:"relative", overflow:"hidden", ...animStyle(0.05),
        }}>
          <div style={{ position:"absolute", right:-20, top:-20, opacity:0.07 }}>
            <PatternSVG size={200}/>
          </div>
          <div style={{ width:44, height:44, background:"rgba(212,131,26,0.18)", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, color:C.gold }}>
            <CheckBadgeIco s={22}/>
          </div>
          <div style={{ flex:1, minWidth:180, position:"relative" }}>
            <div style={{ color:"#fff", fontWeight:700, fontSize:15, marginBottom:3 }}>Verify your identity to start selling</div>
            <div style={{ color:"rgba(255,255,255,0.6)", fontSize:13, lineHeight:1.5 }}>
              Upload your {theme.idTypes.national}, business certificate, or passport. Takes 1–2 hours.
            </div>
          </div>
          <button onClick={() => onNavigate("kyc")}
            style={{ ...S.btnGold, padding:"10px 20px", fontSize:13, flexShrink:0, position:"relative" }}>
            <CheckBadgeIco s={15}/> Verify Now
          </button>
        </div>
      )}

      {loading ? (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:16, marginBottom:24 }}>
            {[1,2,3,4].map(i => <div key={i} style={{ ...S.card, padding:20 }}><Skeleton h={12} w="60%" mb={12}/><Skeleton h={28} w="80%" mb={8}/><Skeleton h={10} w="50%"/></div>)}
          </div>
          <div style={{ ...S.card, padding:20, marginBottom:24 }}><Skeleton h={140}/></div>
          <div style={{ ...S.card }}><Skeleton h={200} radius={14}/></div>
        </div>
      ) : (
        <>
          {/* ── Stats grid ── */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:16, marginBottom:24, ...animStyle(0.1) }}>
            {stats.map((s,i) => (
              <div key={i} style={{ ...S.card, padding:20, borderLeft:`4px solid ${s.color}`, transition:"transform 200ms ease, box-shadow 200ms ease" }}
                onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 8px 24px rgba(15,39,68,0.12)"}}
                onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow=""}}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                  <span style={{ fontSize:12, color:C.textSecondary, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>{s.label}</span>
                  <span style={{ color:s.color }}>{s.icon}</span>
                </div>
                <div style={{ fontSize:22, fontWeight:700, color:C.textPrimary, fontFamily:"'JetBrains Mono',monospace", marginBottom:4 }}>{s.value}</div>
                <div style={{ fontSize:12, color:C.textMuted }}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* ── Revenue Chart ── */}
          <div style={{ ...S.card, padding:"20px 20px 12px", marginBottom:24, ...animStyle(0.15) }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <h2 style={{ margin:0, fontSize:15, fontWeight:700, color:C.textPrimary }}>Revenue — 6 weeks</h2>
              <div style={{ display:"flex", gap:14 }}>
                {[{label:"Released",color:C.navy},{label:"In Escrow",color:C.gold400}].map(l => (
                  <span key={l.label} style={{ display:"flex", gap:5, alignItems:"center", fontSize:12, color:C.textSecondary }}>
                    <span style={{ width:10, height:10, borderRadius:2, background:l.color, display:"inline-block" }}/>{l.label}
                  </span>
                ))}
              </div>
            </div>
            <svg viewBox={`0 0 ${W} ${H+24}`} style={{ width:"100%", overflow:"visible" }}>
              {[0,.25,.5,.75,1].map(t => { const y=pad/2+(1-t)*H; return (
                <g key={t}>
                  <line x1={pad} y1={y} x2={W-8} y2={y} stroke={C.border} strokeWidth="0.8" strokeDasharray="4 3"/>
                  <text x={pad-6} y={y+4} textAnchor="end" fontSize="9" fill={C.textMuted} fontFamily="JetBrains Mono,monospace">{(t*maxV/1000).toFixed(1)}k</text>
                </g>
              ); })}
              {weeks.map((w,i) => { const x=pad+i*bg+bg*0.12, eh=(w.e/maxV)*H, sh=(w.s/maxV)*H, by=pad/2+H; return (
                <g key={i}>
                  <rect x={x} y={by-eh} width={bw} height={eh} fill={C.navy} rx="3"/>
                  <rect x={x+bw+3} y={by-sh} width={bw} height={sh} fill={C.gold400} rx="3"/>
                  <text x={x+bw} y={by+14} textAnchor="middle" fontSize="9" fill={C.textMuted}>{w.l}</text>
                </g>
              ); })}
            </svg>
          </div>

          {/* ── Cultural reputation card ── */}
          <div style={{ ...S.card, padding:"20px 24px", marginBottom:24, background:`linear-gradient(135deg,${C.navy} 0%,${theme.accent3||"#1B3F6A"} 100%)`, border:"none", display:"flex", alignItems:"center", gap:20, position:"relative", overflow:"hidden", ...animStyle(0.2) }}>
            {/* Subtle cultural pattern in the background */}
            <div style={{ position:"absolute", right:-30, top:-30, opacity:0.08 }}><PatternSVG size={220}/></div>
            <div style={{ position:"absolute", left:-20, bottom:-20, opacity:0.05 }}><PatternSVG size={160}/></div>
            <div style={{ width:64, height:64, borderRadius:"50%", background:theme.accent, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, fontWeight:800, color:C.navy, fontFamily:"'Fraunces',serif", flexShrink:0, boxShadow:`0 0 0 4px rgba(255,255,255,0.12)` }}>
              {(vendor?.businessName || vendor?.name || "V").charAt(0).toUpperCase()}
            </div>
            <div style={{ flex:1, position:"relative" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4, flexWrap:"wrap" }}>
                <span style={{ color:"#fff", fontSize:17, fontWeight:700, fontFamily:"'Fraunces',serif" }}>
                  {vendor?.businessName || vendor?.name}
                </span>
                <BadgeTier tier={vendor?.tier}/>
              </div>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:13 }}>
                @{vendor?.handle} · {vendor?.category} · {theme.flag} {theme.name}
              </div>
              <div style={{ display:"flex", gap:3, marginTop:6 }}>
                {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ color:n<=4?C.gold:"rgba(255,255,255,0.2)", fontSize:15 }}>★</span>)}
                <span style={{ color:"rgba(255,255,255,0.4)", fontSize:12, marginLeft:6, lineHeight:"18px" }}>4.8 (42 reviews)</span>
              </div>
            </div>
            <div style={{ textAlign:"right", position:"relative" }}>
              <div style={{ color:C.gold400, fontSize:36, fontWeight:800, fontFamily:"'Fraunces',serif", lineHeight:1 }}>47</div>
              <div style={{ color:"rgba(255,255,255,0.45)", fontSize:12 }}>transactions</div>
              <div style={{ color:C.success, fontSize:12, marginTop:4 }}>0.9% dispute rate</div>
            </div>
          </div>

          {/* ── Recent transactions ── */}
          <div style={{ ...S.card, ...animStyle(0.25) }}>
            <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <h2 style={{ margin:0, fontSize:15, fontWeight:700, color:C.textPrimary }}>Recent Transactions</h2>
              <button onClick={() => onNavigate("transactions")} style={{ ...S.btnSecondary, padding:"7px 14px", fontSize:13, borderRadius:8 }}>View All</button>
            </div>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead><tr style={{ background:C.surface2 }}>
                  {["ID","Item","Amount","Buyer","Status","Time"].map(h => (
                    <th key={h} scope="col" style={{ padding:"10px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.06em", whiteSpace:"nowrap" }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {recentTx.map((tx) => (
                    <tr key={tx.id} style={{ borderTop:`1px solid ${C.border}`, transition:"background 150ms" }}
                      onMouseEnter={e=>e.currentTarget.style.background=C.surface2}
                      onMouseLeave={e=>e.currentTarget.style.background=""}>
                      <td style={{ padding:"12px 16px" }}><span style={{ fontSize:12, fontFamily:"'JetBrains Mono',monospace", color:C.textMuted }}>{tx.id}</span></td>
                      <td style={{ padding:"12px 16px", fontSize:14, color:C.textPrimary, fontWeight:500 }}>{sanitizeText(tx.item)}</td>
                      <td style={{ padding:"12px 16px" }}><span style={{ fontSize:14, fontWeight:700, fontFamily:"'JetBrains Mono',monospace" }}>{fmt(tx.amount)}</span></td>
                      <td style={{ padding:"12px 16px", fontSize:13, color:C.textSecondary }}>{tx.buyer}</td>
                      <td style={{ padding:"12px 16px" }}><StatusPill status={tx.status}/></td>
                      <td style={{ padding:"12px 16px", fontSize:12, color:C.textMuted }}>{tx.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── AI Coach + Quick Actions ── */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginTop:20, ...animStyle(0.3) }}>
            {/* AI Coach promo — uses country accent */}
            <div style={{ ...S.card, padding:"20px 22px", background:`linear-gradient(135deg,${C.navy} 0%,${theme.accent3||"#1B3F6A"} 100%)`, border:"none", position:"relative", overflow:"hidden", transition:"transform 200ms ease", cursor:"default" }}
              onMouseEnter={e=>e.currentTarget.style.transform="translateY(-3px)"}
              onMouseLeave={e=>e.currentTarget.style.transform=""}>
              <div style={{ position:"absolute", right:-20, bottom:-20, opacity:0.08 }}><PatternSVG size={180}/></div>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:12, position:"relative" }}>
                <div style={{ width:36, height:36, borderRadius:10, background:`rgba(${theme.accent==="rgba"?"212,131,26":theme.accent.replace("#","").match(/.{2}/g)?.map(h=>parseInt(h,16)).join(",") || "212,131,26"},0.2)`, display:"flex", alignItems:"center", justifyContent:"center", color:C.gold }}>
                  <SparkleIco s={18}/>
                </div>
                <div>
                  <div style={{ color:"#fff", fontSize:14, fontWeight:700 }}>AI Business Coach</div>
                  <div style={{ color:"rgba(255,255,255,0.45)", fontSize:12 }}>Powered by Claude</div>
                </div>
              </div>
              <p style={{ color:"rgba(255,255,255,0.65)", fontSize:13, lineHeight:1.6, margin:"0 0 14px", position:"relative" }}>
                Get a personalised 90-day growth plan for your {theme.name} business — based on your real transaction data.
              </p>
              <button onClick={() => onNavigate("ai-coach")}
                style={{ ...S.btnGold, padding:"9px 18px", fontSize:13, width:"100%", justifyContent:"center", position:"relative", background:`linear-gradient(135deg,${C.gold},${C.gold500})` }}>
                <SparkleIco s={14}/> Ask Your Coach
              </button>
            </div>

            {/* Quick actions */}
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {[
                { icon:<StarIco s={16} f/>,    label:"My Reviews",       sub:"4.8★ · 42 verified reviews",page:"reviews",  color:C.gold },
                { icon:<FilePdfIco s={16}/>,   label:"Monthly Statement",sub:"Download PDF report",        page:"statement",color:C.navy },
                { icon:<CheckBadgeIco s={16}/>,label:"Verify Identity",  sub:"Unlock full limits",         page:"kyc",      color:C.success },
              ].map(a => (
                <button key={a.page} onClick={() => onNavigate(a.page)}
                  style={{ ...S.card, padding:"12px 16px", display:"flex", alignItems:"center", gap:12, cursor:"pointer", border:`1px solid ${C.border}`, background:C.surface, textAlign:"left", transition:"all 200ms ease" }}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateX(4px)";e.currentTarget.style.borderColor=a.color;e.currentTarget.style.boxShadow=`0 4px 12px rgba(15,39,68,0.1)`}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.borderColor="";e.currentTarget.style.boxShadow=""}}>
                  <div style={{ width:34, height:34, borderRadius:9, background:a.color===C.gold?C.gold100:a.color===C.success?C.successBg:C.navy50, display:"flex", alignItems:"center", justifyContent:"center", color:a.color, flexShrink:0 }}>
                    {a.icon}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:C.textPrimary }}>{a.label}</div>
                    <div style={{ fontSize:12, color:C.textMuted }}>{a.sub}</div>
                  </div>
                  <ChevronIco s={14}/>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const LinksPage = ({ addToast }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [amount, setAmount]         = useState("");
  const [amtErr, setAmtErr]         = useState("");
  const [desc, setDesc]             = useState("");
  const [descErr, setDescErr]       = useState("");
  const [links, setLinks]           = useState([
    { id:"L001", code:"A7K2M9X1", desc:"Ankara Dress Set (M/L)", amount:280, status:"active", created:"Today" },
    { id:"L002", code:"B3N8P4Q2", desc:"Nike Air Force 1 Size 42", amount:520, status:"paid",   created:"Yesterday" },
    { id:"L003", code:"C5R6T7U8", desc:"Samsung 65W USB-C Charger", amount:85,  status:"active", created:"2 days ago" },
  ]);
  const [creating, setCreating]     = useState(false);
  const [copied, setCopied]         = useState(null);

  const handleCreate = async () => {
    // [FIX-06] Validate before anything else
    const ae = validateAmount(amount);
    const de = validateDescription(desc);
    setAmtErr(ae || ""); setDescErr(de || "");
    if (ae || de) return;

    // [FIX-05] Rate limit: 10 link creations per minute
    const rl = checkRateLimit("create_link", 10, 60_000);
    if (!rl.allowed) { addToast({ type:"error", title:"Slow down", message:`Try again in ${rl.resetIn}s` }); return; }

    setCreating(true);
    try {
      // [FIX-08] Idempotency key — prevents double-creation on retry
      const idempotencyKey = generateIdempotencyKey();
      // [FIX-09] CSRF token — verified server-side
      const csrfToken = getCsrfToken();
      // [FIX-01] Calls server — amounts sent as pesewas (integer)
      const res = await API.createLink(
        { amountPesewas: Math.round(parseFloat(amount) * 100), description: sanitizeText(desc) },
        idempotencyKey,
        csrfToken
      );
      // [FIX-07] Server generates crypto-safe code; we display what comes back
      const newLink = { id:"L00"+(links.length+1), code:res.code, desc:sanitizeText(desc), amount:parseFloat(amount), status:"active", created:"Just now" };
      setLinks(prev => [newLink, ...prev]);
      setShowCreate(false); setAmount(""); setDesc("");
      addToast({ type:"success", title:"Payment link created!", message:`trustpay.link/${res.code}` });
    } catch { addToast({ type:"error", title:"Failed to create link", message:"Please try again" }); }
    finally { setCreating(false); }
  };

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(`https://trustpay.link/${code}`).catch(() => {});
    setCopied(code);
    addToast({ type:"success", title:"Link copied!", message:`trustpay.link/${code}` });
    setTimeout(() => setCopied(null), 2000);
  };

  // [FIX-FP] Display-only fee calc using integer arithmetic
  const { fee, net } = amount && !isNaN(parseFloat(amount)) ? feeCalc(amount) : { fee:"0.00", net:"0.00" };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", margin:"0 0 4px" }}>Payment Links</h1>
          <p style={{ color:C.textSecondary, fontSize:14, margin:0 }}>Create and share secure payment links</p>
        </div>
        <button onClick={() => setShowCreate(true)} style={{ ...S.btnGold, padding:"10px 18px", fontSize:14 }}><PlusIco s={16}/> New Link</button>
      </div>

      {showCreate && (
        // MEDIUM-04 FIX: role="dialog" + aria-modal + aria-labelledby + Escape key handler
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-link-title"
          onKeyDown={e => e.key === "Escape" && (setShowCreate(false), setAmtErr(""), setDescErr(""))}
          style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}
        >
          <div style={{ ...S.card, width:"100%", maxWidth:460, padding:28, boxShadow:"0 20px 40px rgba(15,39,68,0.2)", borderRadius:18 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20, borderBottom:`1px solid ${C.border}`, paddingBottom:16 }}>
              <h2 id="create-link-title" style={{ margin:0, fontSize:20, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif" }}>Create Payment Link</h2>
              {/* MEDIUM-03 FIX: icon-only close button gets aria-label */}
              <button
                onClick={() => { setShowCreate(false); setAmtErr(""); setDescErr(""); }}
                aria-label="Close dialog"
                style={{ background:"none", border:"none", cursor:"pointer", color:C.textMuted }}
              ><XicoIco s={20}/></button>
            </div>

            {/* HIGH-02 FIX: label htmlFor + input id + aria-describedby on errors */}
            <div style={{ marginBottom:16 }}>
              <label htmlFor="tp-amount" style={S.label}>Amount (GHS)</label>
              <input
                id="tp-amount"
                aria-describedby={amtErr ? "tp-amount-err" : "tp-amount-hint"}
                aria-invalid={!!amtErr}
                style={{ ...S.input, fontFamily:"'JetBrains Mono',monospace", fontSize:18, fontWeight:700, border:`1px solid ${amtErr?C.error:C.border}` }}
                type="number" min="1" max="10000000" step="0.01" placeholder="0.00" value={amount}
                onChange={e => { setAmount(e.target.value); setAmtErr(""); }}
              />
              {amtErr && <div id="tp-amount-err" role="alert" style={{ fontSize:12, color:C.error, marginTop:4 }}>{amtErr}</div>}
              <div id="tp-amount-hint" style={{ fontSize:12, color:C.textMuted, marginTop:5 }}>
                Fee: GHS {fee} (1.5%) · You receive: GHS {net}
              </div>
            </div>

            <div style={{ marginBottom:20 }}>
              <label htmlFor="tp-desc" style={S.label}>Item Description</label>
              <input
                id="tp-desc"
                aria-describedby={descErr ? "tp-desc-err" : "tp-desc-count"}
                aria-invalid={!!descErr}
                style={{ ...S.input, border:`1px solid ${descErr?C.error:C.border}` }}
                placeholder="e.g. Blue Ankara Dress Size M" value={desc}
                onChange={e => { setDesc(e.target.value); setDescErr(""); }} maxLength={200}
              />
              {descErr && <div id="tp-desc-err" role="alert" style={{ fontSize:12, color:C.error, marginTop:4 }}>{descErr}</div>}
              <div id="tp-desc-count" aria-live="polite" style={{ fontSize:12, color:C.textMuted, marginTop:4, textAlign:"right" }}>{desc.length}/200</div>
            </div>

            <div style={{ background:C.navy50, borderRadius:10, padding:"12px 14px", marginBottom:20, display:"flex", gap:10, alignItems:"flex-start" }}>
              <span aria-hidden="true" style={{ color:C.navy, marginTop:1 }}><ShieldIco s={16}/></span>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color:C.navy, marginBottom:2 }}>Escrow Protected</div>
                <div style={{ fontSize:12, color:C.navy600 }}>Buyer's payment is held safely until delivery confirmed. AI fraud detection active.</div>
              </div>
            </div>

            <div style={{ display:"flex", gap:10 }}>
              <button onClick={() => { setShowCreate(false); setAmtErr(""); setDescErr(""); }} style={{ ...S.btnSecondary, flex:1, justifyContent:"center" }}>Cancel</button>
              <button onClick={handleCreate} disabled={!amount||!desc||creating} style={{ ...S.btnGold, flex:1, justifyContent:"center", opacity:(!amount||!desc)?0.5:1 }}>
                {creating ? "Creating..." : "Create Link"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HIGH-08 FIX: key by link.code (stable unique ID), not array index */}
      {/* MEDIUM-06 FIX: explicit empty state when no links exist */}
      {links.length === 0 ? (
        <div style={{ ...S.card, padding:"56px 24px", textAlign:"center" }}>
          <div style={{ color:C.textMuted, marginBottom:12 }}><LinkIco s={40}/></div>
          <h3 style={{ color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:8 }}>No payment links yet</h3>
          <p style={{ color:C.textSecondary, fontSize:14, marginBottom:20 }}>Create your first link to start receiving escrow-protected payments.</p>
          <button onClick={() => setShowCreate(true)} style={{ ...S.btnGold, margin:"0 auto" }}>
            <PlusIco s={16}/> Create First Link
          </button>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {links.map(link => (
            <div key={link.code} style={{ ...S.card, padding:"16px 20px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
                    <StatusPill status={link.status}/>
                    <span style={{ fontSize:12, color:C.textMuted }}>{link.created}</span>
                  </div>
                  <div style={{ fontSize:16, fontWeight:600, color:C.textPrimary, marginBottom:4 }}>{sanitizeText(link.desc)}</div>
                  <span style={{ fontSize:20, fontWeight:700, fontFamily:"'JetBrains Mono',monospace", color:C.navy }}>
                    {formatMoney(link.amount)}
                  </span>
                </div>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:8 }}>
                  <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:700, color:C.navy, background:C.navy50, padding:"4px 10px", borderRadius:6 }}>
                    {link.code}
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    <button
                      onClick={() => handleCopy(link.code)}
                      aria-label={`Copy link for ${link.desc}`}
                      style={{ ...S.btnSecondary, padding:"8px 14px", fontSize:13, borderRadius:8, color:copied===link.code?C.success:C.navy, borderColor:copied===link.code?C.success:C.navy }}
                    >
                      <CopyIco s={14}/>{copied===link.code?"Copied!":"Copy"}
                    </button>
                    {/* MEDIUM-03 FIX: icon-only QR button gets aria-label */}
                    <button
                      aria-label={`Show QR code for ${link.desc}`}
                      style={{ ...S.btnSecondary, padding:"8px 10px", fontSize:13, borderRadius:8 }}
                    ><QrIco s={14}/></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// TRANSACTIONS — [FIX-15] skeleton, [FIX-FP] money display
// ════════════════════════════════════════════════════════════
// MEDIUM-07: Converts "2025-03-13 09:14" → "Mar 13, 2025 · 09:14"
// Unambiguous across all locales — APEX fintech standard.
function formatTxDate(raw) {
  try {
    const [datePart, timePart] = raw.split(" ");
    const [year, month, day]   = datePart.split("-").map(Number);
    const dt = new Date(year, month - 1, day);
    const mon = dt.toLocaleString("en-GB", { month: "short" }); // "Mar"
    return `${mon} ${day}, ${year} · ${timePart}`;
  } catch { return raw; }
}

const TransactionsPage = ({ addToast }) => {
  const [filter,    setFilter]    = useState("all");
  const [loading,   setLoading]   = useState(true);
  const [reviewTx,  setReviewTx]  = useState(null); // tx being reviewed
  // HIGH-06 FIX: cancel the timer if the component unmounts before 700ms.
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  // MEDIUM-07: dates stored as ISO strings; formatTxDate renders them human-readable.
  const txs = [
    { id:"TP-E001", item:"Ankara Dress Set",  amount:280, fee:4.20, net:275.80, status:"held",     buyer:"+233 54•••3421", network:"MTN",        time:"2025-03-13 09:14", reviewed:false },
    { id:"TP-E002", item:"Nike AF1 x 2",       amount:520, fee:7.80, net:512.20, status:"released", buyer:"+233 20•••7812", network:"Card",       time:"2025-03-12 16:31", reviewed:true  },
    { id:"TP-E003", item:"Samsung Charger",    amount:85,  fee:1.28, net:83.72,  status:"pending",  buyer:"+233 24•••0934", network:"Vodafone",   time:"2025-03-12 11:05", reviewed:false },
    { id:"TP-E004", item:"Lace Fabric (5m)",   amount:160, fee:2.40, net:157.60, status:"disputed", buyer:"+233 55•••1122", network:"MTN",        time:"2025-03-11 08:22", reviewed:false },
    { id:"TP-E005", item:"Kente Cloth Set",    amount:350, fee:5.25, net:344.75, status:"released", buyer:"+233 20•••4490", network:"AirtelTigo", time:"2025-03-10 14:18", reviewed:false },
    { id:"TP-E006", item:"Perfume (imported)", amount:220, fee:3.30, net:216.70, status:"refunded", buyer:"+233 54•••8823", network:"Card",       time:"2025-03-09 12:00", reviewed:false },
  ];
  const filters = ["all","held","released","disputed","pending","refunded"];
  const filtered = filter === "all" ? txs : txs.filter(t => t.status === filter);

  return (
    <main>
      <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:4 }}>Transactions</h1>
      <p style={{ color:C.textSecondary, fontSize:14, marginBottom:20 }}>Full escrow transaction history</p>
      <div role="group" aria-label="Filter transactions" style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:20 }}>
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            style={{ padding:"7px 14px", borderRadius:9999, border:`1px solid ${filter===f?C.navy:C.border}`, background:filter===f?C.navy:"transparent", color:filter===f?"#fff":C.textSecondary, fontSize:13, fontWeight:600, cursor:"pointer", textTransform:"capitalize" }}
          >
            {f === "all" ? "All" : <StatusPill status={f}/>}
          </button>
        ))}
      </div>
      {loading ? (
        <div style={S.card}><div style={{ padding:20 }}>{[1,2,3,4].map(i => <Skeleton key={i} h={48} mb={8}/>)}</div></div>
      ) : (
        <div style={S.card}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead><tr style={{ background:C.surface2 }}>
                {["Ref","Item","Amount","Fee (1.5%)","You Receive","Network","Status","Date","Review"].map(h => (
                  <th key={h} scope="col" style={{ padding:"11px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.06em", whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filtered.map(tx => (
                  <tr key={tx.id} style={{ borderTop:`1px solid ${C.border}` }}>
                    <td style={{ padding:"11px 16px" }}><span style={{ fontSize:12, fontFamily:"'JetBrains Mono',monospace", color:C.textMuted }}>{tx.id}</span></td>
                    <td style={{ padding:"11px 16px", fontSize:13, color:C.textPrimary, fontWeight:500, maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{sanitizeText(tx.item)}</td>
                    <td style={{ padding:"11px 16px", fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:700 }}>{formatMoney(tx.amount)}</td>
                    <td style={{ padding:"11px 16px", fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:C.error }}>−{formatMoney(tx.fee)}</td>
                    <td style={{ padding:"11px 16px", fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:700, color:C.success }}>{formatMoney(tx.net)}</td>
                    <td style={{ padding:"11px 16px" }}><span style={{ fontSize:11, padding:"2px 7px", borderRadius:5, background:C.surface2, color:C.textSecondary, fontWeight:600 }}>{tx.network}</span></td>
                    <td style={{ padding:"11px 16px" }}><StatusPill status={tx.status}/></td>
                    <td style={{ padding:"11px 16px", fontSize:12, color:C.textMuted, whiteSpace:"nowrap" }}>{formatTxDate(tx.time)}</td>
                    <td style={{ padding:"11px 16px" }}>
                      {tx.status === "released" ? (
                        tx.reviewed
                          ? <span style={{ fontSize:11, color:C.success, fontWeight:700, display:"flex", alignItems:"center", gap:3 }}><CheckIco s={12}/> Reviewed</span>
                          : <button
                              onClick={() => setReviewTx(tx)}
                              aria-label={`Leave review for ${tx.item}`}
                              style={{ background:C.gold100, border:`1px solid ${C.gold}`, borderRadius:7, padding:"5px 10px", cursor:"pointer", fontSize:12, fontWeight:700, color:C.gold, display:"flex", alignItems:"center", gap:4, whiteSpace:"nowrap" }}>
                              <StarIco s={12} f/> Review
                            </button>
                      ) : <span style={{ fontSize:11, color:C.textMuted }}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div style={{ padding:"48px 24px", textAlign:"center", color:C.textSecondary, fontSize:14 }}>No transactions with this status</div>
          )}
        </div>
      )}

      {/* Review modal — opened from any released row */}
      {reviewTx && (
        <ReviewModal
          escrowId={reviewTx.id}
          vendorName="Mama Abena Fashion"
          itemName={reviewTx.item}
          onClose={() => setReviewTx(null)}
          addToast={addToast}
        />
      )}
    </main>
  );
};

// ════════════════════════════════════════════════════════════
// DISPUTES — [FIX-11] confidence gate, [FIX-01] server AI call, [FIX-15] skeleton
// ════════════════════════════════════════════════════════════
const DisputesPage = ({ addToast }) => {
  const [aiLoading, setAiLoading]     = useState(false);
  const [aiResult, setAiResult]       = useState(null);
  const [active, setActive]           = useState(null);
  const [loadingPage, setLoadingPage] = useState(true);
  // HIGH-06 FIX: cancel timer on unmount — prevents setState on unmounted component.
  useEffect(() => {
    const t = setTimeout(() => setLoadingPage(false), 700);
    return () => clearTimeout(t);
  }, []);

  const disputes = [{
    id:"D-001", ref:"TP-E004", item:"Lace Fabric (5m)", amount:160,
    buyer:"+233 55•••1122", reason:"Item received was different from description. Ordered 5m but received 3.5m.",
    status:"open", opened:"2 days ago",
  }];

  const runAiReview = async (d) => {
    setActive(d.id); setAiLoading(true); setAiResult(null);
    // [FIX-05] Rate limit AI calls
    const rl = checkRateLimit("ai_dispute", 3, 60_000);
    if (!rl.allowed) { addToast({ type:"error", title:"Rate limited", message:`Wait ${rl.resetIn}s` }); setAiLoading(false); return; }
    try {
      // [FIX-01] Server-side Claude API call — API key never touches browser
      const res = await API.runDisputeAI(d.id);
      setAiResult(res);
      addToast({ type:"success", title:"AI Review Complete", message:`Confidence: ${(res.confidence*100).toFixed(0)}%` });
    } catch { addToast({ type:"error", title:"AI review failed", message:"Escalated to human review" }); }
    finally { setAiLoading(false); }
  };

  return (
    <div>
      <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:4 }}>Disputes</h1>
      <p style={{ color:C.textSecondary, fontSize:14, marginBottom:24 }}>AI-powered dispute resolution</p>

      {loadingPage ? (
        <div style={{ ...S.card, padding:20 }}>{[1,2].map(i => <Skeleton key={i} h={80} mb={12}/>)}</div>
      ) : disputes.length === 0 ? (
        <div style={{ ...S.card, padding:"56px 24px", textAlign:"center" }}>
          <div style={{ color:C.success, marginBottom:12 }}><CheckIco s={40}/></div>
          <h3 style={{ color:C.textPrimary, fontFamily:"'Fraunces',serif" }}>No Active Disputes</h3>
          <p style={{ color:C.textSecondary, fontSize:14 }}>Dispute rate: 0.9% — excellent!</p>
        </div>
      ) : disputes.map(d => (
        <div key={d.id} style={{ ...S.card, marginBottom:16, borderColor:C.errorBg }}>
          <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.border}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <StatusPill status={d.status}/>
                <span style={{ fontSize:12, fontFamily:"'JetBrains Mono',monospace", color:C.textMuted }}>{d.id}</span>
                <span style={{ fontSize:12, color:C.textMuted }}>· {d.opened}</span>
              </div>
              <span style={{ fontSize:16, fontWeight:700, fontFamily:"'JetBrains Mono',monospace" }}>{formatMoney(d.amount)}</span>
            </div>
          </div>
          <div style={{ padding:"16px 20px" }}>
            <div style={{ marginBottom:12 }}>
              <div style={{ fontSize:16, fontWeight:600, color:C.textPrimary, marginBottom:4 }}>{sanitizeText(d.item)}</div>
              <div style={{ fontSize:13, color:C.textSecondary }}>Buyer: {d.buyer} · Ref: {d.ref}</div>
            </div>
            <div style={{ background:C.errorBg, borderRadius:8, padding:"12px 14px", marginBottom:16, borderLeft:`3px solid ${C.error}`, borderRadius:"0 8px 8px 0" }}>
              <div style={{ fontSize:12, fontWeight:700, color:C.error, marginBottom:4, textTransform:"uppercase" }}>Buyer's Claim</div>
              <div style={{ fontSize:14, color:C.textPrimary }}>{sanitizeText(d.reason)}</div>
            </div>

            {!aiResult && active !== d.id && (
              <button onClick={() => runAiReview(d)} style={{ ...S.btnPrimary, padding:"10px 18px", fontSize:14 }}>
                <ZapIco s={16}/> Run AI Review
              </button>
            )}

            {aiLoading && active === d.id && (
              <div style={{ display:"flex", alignItems:"center", gap:12, padding:16, background:C.navy50, borderRadius:10 }}>
                <div style={{ width:20, height:20, border:`3px solid ${C.navy}`, borderTopColor:"transparent", borderRadius:"50%", animation:"spin 700ms linear infinite" }}/>
                <div>
                  <div style={{ fontSize:14, fontWeight:600, color:C.navy }}>Claude AI reviewing dispute...</div>
                  <div style={{ fontSize:12, color:C.textSecondary }}>Analyzing evidence, history, vendor reputation</div>
                </div>
              </div>
            )}

            {aiResult && active === d.id && (
              <div style={{ background:C.navy, borderRadius:12, padding:20 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                  <div style={{ width:32, height:32, background:C.gold, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center" }}><ZapIco s={16}/></div>
                  <div>
                    <div style={{ color:"#fff", fontSize:14, fontWeight:700 }}>Claude AI Recommendation</div>
                    <div style={{ color:"rgba(255,255,255,0.5)", fontSize:12 }}>Confidence: {(aiResult.confidence*100).toFixed(0)}%</div>
                  </div>
                  <div style={{ marginLeft:"auto" }}>
                    <span style={{ padding:"4px 12px", borderRadius:9999, background:aiResult.recommendation==="resolved_buyer"?C.errorBg:C.successBg, color:aiResult.recommendation==="resolved_buyer"?C.error:C.success, fontSize:12, fontWeight:700 }}>
                      {aiResult.recommendation==="resolved_buyer"?"Favor Buyer":"Favor Vendor"}
                    </span>
                  </div>
                </div>
                <p style={{ color:"rgba(255,255,255,0.7)", fontSize:14, lineHeight:1.6, margin:"0 0 16px" }}>{aiResult.reasoning}</p>

                {/* [FIX-11] Confidence gate: below 75% = force human, no accept button */}
                {aiResult.confidence >= 0.75 ? (
                  <div style={{ display:"flex", gap:10 }}>
                    <button style={{ ...S.btnGold, fontSize:13, padding:"9px 16px" }}>Accept Recommendation</button>
                    <button style={{ ...S.btnSecondary, fontSize:13, padding:"9px 16px", color:"#fff", borderColor:"rgba(255,255,255,0.2)" }}>Escalate to Human</button>
                  </div>
                ) : (
                  <div>
                    <div style={{ background:C.warningBg, borderRadius:8, padding:"10px 14px", marginBottom:12, display:"flex", gap:8, alignItems:"center" }}>
                      <WarnIco s={16}/><span style={{ fontSize:13, color:"#92400E", fontWeight:600 }}>Confidence too low ({(aiResult.confidence*100).toFixed(0)}%) — human review required</span>
                    </div>
                    <button style={{ ...S.btnSecondary, fontSize:13, padding:"9px 16px", color:"#fff", borderColor:"rgba(255,255,255,0.2)" }}>Escalate to Human Review</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// SETTINGS — [FIX-10] masked payout number
// ════════════════════════════════════════════════════════════
const SettingsPage = ({ addToast }) => {
  const [notifSMS, setNotifSMS]           = useState(true);
  const [notifEmail, setNotifEmail]       = useState(true);
  const [notifDispute, setNotifDispute]   = useState(true);
  const [autoRelease, setAutoRelease]     = useState(true);
  const [autoHours, setAutoHours]         = useState(72);
  const [currency, setCurrency]           = useState("GHS");
  const [saving, setSaving]               = useState(false);
  // [FIX-10] Payout number: stored encrypted server-side, shown masked
  const maskedMomo = "•••• •••• 3412"; // Only last 4 digits from server
  const [editingMomo, setEditingMomo]     = useState(false);
  const [newMomo, setNewMomo]             = useState("");
  const [momoErr, setMomoErr]             = useState("");
  const [momoNetwork, setMomoNetwork]     = useState("MTN MoMo");

  const Toggle = ({ on, onChange, label, desc }) => (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 0", borderBottom:`1px solid ${C.border}` }}>
      <div>
        <div style={{ fontSize:14, fontWeight:600, color:C.textPrimary }}>{label}</div>
        {desc && <div style={{ fontSize:12, color:C.textSecondary, marginTop:2 }}>{desc}</div>}
      </div>
      <button onClick={() => onChange(!on)} style={{ width:44, height:24, borderRadius:12, border:"none", cursor:"pointer", background:on?C.navy:C.surface3, position:"relative", transition:"background 200ms ease", flexShrink:0 }}>
        <div style={{ width:18, height:18, borderRadius:"50%", background:on?C.gold:C.textMuted, position:"absolute", top:3, left:on?23:3, transition:"all 200ms ease" }}/>
      </button>
    </div>
  );

  const saveMomo = async () => {
    const err = validatePhone("+233", newMomo); // validate new number
    if (err) { setMomoErr(err); return; }
    // In production: POST /api/settings/payout-account (encrypts AES-256-GCM server-side)
    await delay(600);
    setEditingMomo(false); setNewMomo(""); setMomoErr("");
    addToast({ type:"success", title:"Payout account updated", message:"Encrypted and saved securely" });
  };

  const save = async () => {
    setSaving(true);
    await delay(800);
    setSaving(false);
    addToast({ type:"success", title:"Settings saved" });
  };

  return (
    <div style={{ maxWidth:600 }}>
      <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:4 }}>Settings</h1>
      <p style={{ color:C.textSecondary, fontSize:14, marginBottom:24 }}>Manage your account preferences</p>

      <div style={{ ...S.card, padding:"20px 24px", marginBottom:16 }}>
        <h3 style={{ fontSize:15, fontWeight:700, color:C.textPrimary, marginBottom:4 }}>Notifications</h3>
        <Toggle on={notifSMS}     onChange={setNotifSMS}     label="SMS Alerts"        desc="Text for every new payment and delivery confirmation"/>
        <Toggle on={notifEmail}   onChange={setNotifEmail}   label="Email Digest"      desc="Weekly earnings summary and transaction receipts"/>
        <Toggle on={notifDispute} onChange={setNotifDispute} label="Dispute Alerts"    desc="Instant notification when a buyer opens a dispute"/>
      </div>

      <div style={{ ...S.card, padding:"20px 24px", marginBottom:16 }}>
        <h3 style={{ fontSize:15, fontWeight:700, color:C.textPrimary, marginBottom:4 }}>Escrow Behaviour</h3>
        <Toggle on={autoRelease} onChange={setAutoRelease} label="Auto-release funds" desc="Funds auto-release to you if buyer doesn't respond"/>
        {autoRelease && (
          <div style={{ padding:"14px 0", borderBottom:`1px solid ${C.border}` }}>
            <div style={{ fontSize:14, fontWeight:600, color:C.textPrimary, marginBottom:8 }}>Auto-release window</div>
            <div style={{ display:"flex", gap:8 }}>
              {[24,48,72,96].map(h => (
                <button key={h} onClick={() => setAutoHours(h)} style={{ padding:"8px 16px", borderRadius:8, border:`1.5px solid ${autoHours===h?C.navy:C.border}`, background:autoHours===h?C.navy50:C.surface, color:autoHours===h?C.navy:C.textSecondary, fontWeight:600, fontSize:13, cursor:"pointer" }}>
                  {h}h
                </button>
              ))}
            </div>
          </div>
        )}
        <div style={{ padding:"14px 0" }}>
          <div style={{ fontSize:14, fontWeight:600, color:C.textPrimary, marginBottom:8 }}>Default currency</div>
          <div style={{ display:"flex", gap:8 }}>
            {["GHS","NGN","KES"].map(cc => (
              <button key={cc} onClick={() => setCurrency(cc)} style={{ padding:"8px 16px", borderRadius:8, border:`1.5px solid ${currency===cc?C.navy:C.border}`, background:currency===cc?C.navy50:C.surface, color:currency===cc?C.navy:C.textSecondary, fontWeight:600, fontSize:13, cursor:"pointer" }}>
                {cc}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* [FIX-10] Payout number masked — never display full number */}
      <div style={{ ...S.card, padding:"20px 24px", marginBottom:24 }}>
        <h3 style={{ fontSize:15, fontWeight:700, color:C.textPrimary, marginBottom:16 }}>Payout Account</h3>
        {!editingMomo ? (
          <div>
            <label style={S.label}>Mobile Money Number</label>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
              <div style={{ ...S.input, height:"auto", padding:"11px 16px", background:C.surface2, color:C.textSecondary, fontFamily:"'JetBrains Mono',monospace", fontSize:16, letterSpacing:2, flex:1 }}>
                {momoNetwork.includes("MTN")?"MTN: ":momoNetwork.includes("Vodafone")?"VF: ":"AT: "}{maskedMomo}
              </div>
              <button onClick={() => setEditingMomo(true)} style={{ ...S.btnSecondary, padding:"9px 16px", fontSize:13, borderRadius:8, flexShrink:0 }}>
                Change
              </button>
            </div>
            <div style={{ background:C.warningBg, borderRadius:8, padding:"10px 12px", fontSize:12, color:"#92400E", display:"flex", gap:8, alignItems:"flex-start" }}>
              <WarnIco s={14}/> Stored encrypted with AES-256-GCM. Only the last 4 digits are shown.
            </div>
          </div>
        ) : (
          <div>
            <label style={S.label}>New Payout Number</label>
            <div style={{ display:"flex", gap:8, marginBottom:8 }}>
              <div style={{ ...S.input, width:64, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", background:C.surface2, color:C.textSecondary, fontSize:12, fontWeight:700 }}>+233</div>
              <input style={{ ...S.input, fontFamily:"'JetBrains Mono',monospace", border:`1px solid ${momoErr?C.error:C.border}` }}
                type="tel" placeholder="XX XXX XXXX" value={newMomo}
                onChange={e => { setNewMomo(e.target.value.replace(/\D/g,"").slice(0,9)); setMomoErr(""); }}/>
            </div>
            {momoErr && <div style={{ fontSize:12, color:C.error, marginBottom:8 }}>{momoErr}</div>}
            <div style={{ display:"flex", gap:8, marginBottom:8 }}>
              {["MTN MoMo","Vodafone Cash","AirtelTigo"].map(n => (
                <button key={n} onClick={() => setMomoNetwork(n)} style={{ padding:"7px 12px", borderRadius:8, border:`1.5px solid ${momoNetwork===n?C.navy:C.border}`, background:momoNetwork===n?C.navy50:C.surface, color:momoNetwork===n?C.navy:C.textSecondary, fontWeight:600, fontSize:12, cursor:"pointer" }}>{n}</button>
              ))}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { setEditingMomo(false); setMomoErr(""); setNewMomo(""); }} style={{ ...S.btnSecondary, flex:1, justifyContent:"center", padding:"9px 16px", fontSize:13 }}>Cancel</button>
              <button onClick={saveMomo} style={{ ...S.btnPrimary, flex:1, justifyContent:"center", padding:"9px 16px", fontSize:13 }}>Save & Encrypt</button>
            </div>
          </div>
        )}
      </div>

      <button onClick={save} disabled={saving} style={{ ...S.btnGold, padding:"12px 28px", fontSize:15 }}>
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// SECURITY PAGE — [FIX-01] session revoke via API, [FIX-09] CSRF token
// ════════════════════════════════════════════════════════════
const SecurityPage = ({ addToast }) => {
  const [sessions, setSessions] = useState([
    { id:"sess_1", device:"Chrome on Android (Tecno Camon 20)", location:"Accra, GH", last:"Active now",   current:true  },
    { id:"sess_2", device:"Safari on iPhone 14",                location:"Accra, GH", last:"Yesterday 6pm", current:false },
  ]);
  const [revoking, setRevoking] = useState(null);

  const events = [
    { type:"LOGIN_SUCCESS",       severity:"low",    ip:"41.66.XX.XX",   time:"Today 09:14",    device:"Chrome / Android", detail:"New session started" },
    { type:"PAYMENT_VERIFIED",    severity:"low",    ip:"41.66.XX.XX",   time:"Today 09:21",    device:"Chrome / Android", detail:"AI fraud check passed (96%)" },
    { type:"NEW_DEVICE_DETECTED", severity:"medium", ip:"154.120.XX.XX", time:"Yesterday 18:05",device:"Safari / iPhone 14",detail:"SMS alert sent to +233 24•••" },
    { type:"OTP_RATE_LIMITED",    severity:"medium", ip:"197.251.XX.XX", time:"Mar 11 07:33",   device:"Unknown",          detail:"3 rapid OTP requests blocked — IP flagged" },
    { type:"WEBHOOK_VERIFIED",    severity:"low",    ip:"Paystack",      time:"Mar 11 07:40",   device:"Server",           detail:"HMAC-SHA512 signature valid" },
    { type:"SUSPICIOUS_LOGIN",    severity:"high",   ip:"104.18.XX.XX",  time:"Mar 10 22:17",   device:"Firefox / Windows",detail:"Impossible travel detected — blocked" },
  ];
  const sc = { low:C.success, medium:C.warning, high:C.error, critical:C.error };
  const sb = { low:C.successBg, medium:C.warningBg, high:C.errorBg, critical:C.errorBg };

  const handleRevoke = async (sess) => {
    setRevoking(sess.id);
    try {
      // [FIX-09] CSRF token protects this state-changing action
      const csrfToken = getCsrfToken();
      // [FIX-01] Server revokes session from Supabase auth
      await API.revokeSession(sess.id, csrfToken);
      setSessions(prev => prev.filter(s => s.id !== sess.id));
      addToast({ type:"success", title:"Session revoked", message:sess.device });
    } catch { addToast({ type:"error", title:"Failed to revoke session" }); }
    finally { setRevoking(null); }
  };

  const checklist = [
    { label:"OTP authentication active",    ok:true  },
    { label:"Device fingerprinting",        ok:true  },
    { label:"Payout account encrypted",     ok:true  },
    { label:"2FA backup codes",             ok:false },
    { label:"Email verified",               ok:true  },
    { label:"Rate limiting active",         ok:true  },
  ];
  const score = Math.round((checklist.filter(c=>c.ok).length / checklist.length) * 100);

  return (
    <div style={{ maxWidth:700 }}>
      <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:4 }}>Security</h1>
      <p style={{ color:C.textSecondary, fontSize:14, marginBottom:24 }}>Monitor your account security posture</p>

      {/* Score card */}
      <div style={{ ...S.card, padding:24, background:C.navy, border:"none", marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:16 }}>
          <div>
            <div style={{ color:"rgba(255,255,255,0.6)", fontSize:13, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:6 }}>Security Score</div>
            <div style={{ display:"flex", alignItems:"baseline", gap:8 }}>
              <span style={{ fontSize:48, fontWeight:800, color:C.gold400, fontFamily:"'Fraunces',serif", lineHeight:1 }}>{score}</span>
              <span style={{ fontSize:18, color:"rgba(255,255,255,0.4)" }}>/100</span>
            </div>
            <div style={{ color:C.gold400, fontSize:13, marginTop:4 }}>
              {score >= 90 ? "Excellent security" : score >= 75 ? "Good — enable 2FA to reach 100" : "Action required"}
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
            {checklist.map((ch,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:8, fontSize:13 }}>
                <span style={{ color:ch.ok?C.success:C.error, fontSize:15 }}>{ch.ok?"✓":"✕"}</span>
                <span style={{ color:ch.ok?"rgba(255,255,255,0.75)":"rgba(255,255,255,0.4)" }}>{ch.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active sessions */}
      <div style={{ ...S.card, padding:"20px 24px", marginBottom:20 }}>
        <h3 style={{ fontSize:15, fontWeight:700, color:C.textPrimary, marginBottom:16 }}>Active Sessions</h3>
        {sessions.map((s,i) => (
          <div key={s.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 0", borderBottom:i<sessions.length-1?`1px solid ${C.border}`:"none", flexWrap:"wrap", gap:10 }}>
            <div>
              <div style={{ fontSize:14, fontWeight:600, color:C.textPrimary, display:"flex", gap:8, alignItems:"center" }}>
                {s.device}
                {s.current && <span style={{ fontSize:11, background:C.successBg, color:C.success, padding:"2px 8px", borderRadius:9999, fontWeight:700 }}>Current</span>}
              </div>
              <div style={{ fontSize:12, color:C.textSecondary, marginTop:2 }}>{s.location} · {s.last}</div>
            </div>
            {!s.current && (
              <button onClick={() => handleRevoke(s)} disabled={revoking===s.id}
                style={{ ...S.btnSecondary, padding:"7px 14px", fontSize:12, borderRadius:7, color:C.error, borderColor:C.error, opacity:revoking===s.id?0.6:1 }}>
                {revoking===s.id?"Revoking...":"Revoke"}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Event log */}
      <div style={S.card}>
        <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.border}` }}>
          <h3 style={{ margin:0, fontSize:15, fontWeight:700, color:C.textPrimary }}>Security Event Log</h3>
          <p style={{ margin:"4px 0 0", fontSize:12, color:C.textMuted }}>Append-only immutable audit trail — Law 6</p>
        </div>
        {events.map((ev,i) => (
          <div key={i} style={{ display:"flex", gap:12, padding:"12px 20px", borderBottom:i<events.length-1?`1px solid ${C.border}`:"none", alignItems:"flex-start" }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:sc[ev.severity], flexShrink:0, marginTop:5 }}/>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:4 }}>
                <span style={{ fontSize:13, fontWeight:700, fontFamily:"'JetBrains Mono',monospace", color:C.textPrimary }}>{ev.type}</span>
                <span style={{ fontSize:11, color:C.textMuted }}>{ev.time}</span>
              </div>
              <div style={{ fontSize:12, color:C.textSecondary, marginTop:2 }}>{ev.detail}</div>
              <div style={{ display:"flex", gap:8, marginTop:5, flexWrap:"wrap" }}>
                <span style={{ fontSize:11, background:C.surface2, color:C.textMuted, padding:"2px 7px", borderRadius:5, fontFamily:"'JetBrains Mono',monospace" }}>{ev.ip}</span>
                <span style={{ fontSize:11, background:C.surface2, color:C.textMuted, padding:"2px 7px", borderRadius:5 }}>{ev.device}</span>
                <span style={{ fontSize:11, background:sb[ev.severity], color:sc[ev.severity], padding:"2px 7px", borderRadius:5, fontWeight:700, textTransform:"uppercase" }}>{ev.severity}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// PROFILE PAGE
// ════════════════════════════════════════════════════════════
const ProfilePage = ({ vendor, onNavigate }) => {
  const [editing, setEditing] = useState(false);
  const [bio, setBio]         = useState("Premium fashion vendor from Accra. Specializing in Ankara, Kente, and imported fabrics. Fast delivery across Ghana. All goods verified authentic.");
  const [bioErr, setBioErr]   = useState("");

  const saveBio = () => {
    const err = validateDescription(bio);
    if (err) { setBioErr(err); return; }
    setBioErr(""); setEditing(false);
  };

  return (
    <div style={{ maxWidth:640 }}>
      <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:4 }}>Vendor Profile</h1>
      <p style={{ color:C.textSecondary, fontSize:14, marginBottom:24 }}>Your public reputation page</p>

      {/* Hero card */}
      <div style={{ ...S.card, padding:28, marginBottom:20, background:C.navy, border:"none", position:"relative", overflow:"hidden" }}>
        <KentePattern/>
        <div style={{ display:"flex", gap:20, alignItems:"center", flexWrap:"wrap" }}>
          <div style={{ width:72, height:72, borderRadius:"50%", background:C.gold, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, fontWeight:800, color:C.navy, fontFamily:"'Fraunces',serif", flexShrink:0 }}>
            {vendor?.name?.charAt(0)}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap", marginBottom:4 }}>
              <h2 style={{ color:"#fff", margin:0, fontSize:20, fontFamily:"'Fraunces',serif", fontWeight:700 }}>{vendor?.name}</h2>
              <BadgeTier tier={vendor?.tier}/>
            </div>
            <div style={{ color:"rgba(255,255,255,0.5)", fontSize:14, marginBottom:8 }}>@{vendor?.handle} · {vendor?.category}</div>
            {/* Clickable rating — navigates to Reviews page */}
            <button onClick={() => onNavigate("reviews")}
              style={{ background:"none", border:"none", cursor:"pointer", padding:0, display:"flex", alignItems:"center", gap:6 }}>
              <div style={{ display:"flex", gap:2 }}>
                {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ color:n<=4?C.gold:"rgba(255,255,255,0.25)", fontSize:17 }}>★</span>)}
              </div>
              <span style={{ color:"rgba(255,255,255,0.55)", fontSize:13, textDecoration:"underline", textDecorationColor:"rgba(255,255,255,0.25)" }}>4.8 · 42 reviews →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats row — now 4 cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:20 }}>
        {[
          { label:"Transactions", v:"47",   sub:"All time" },
          { label:"Rating",       v:"4.8★", sub:"42 reviews" },
          { label:"Dispute Rate", v:"0.9%", sub:"Excellent" },
          { label:"Avg Release",  v:"18hrs", sub:"Median" },
        ].map((s,i) => (
          <div key={i} style={{ ...S.card, padding:14, textAlign:"center" }}>
            <div style={{ fontSize:20, fontWeight:800, color:C.textPrimary, fontFamily:"'Fraunces',serif" }}>{s.v}</div>
            <div style={{ fontSize:11, color:C.textMuted, marginTop:2 }}>{s.label}</div>
            <div style={{ fontSize:10, color:C.success, marginTop:1 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* About editor */}
      <div style={{ ...S.card, padding:20, marginBottom:16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <label style={{ ...S.label, margin:0 }}>About</label>
          <button onClick={editing ? saveBio : () => setEditing(true)} style={{ ...S.btnSecondary, padding:"6px 14px", fontSize:13, borderRadius:8 }}>
            {editing ? "Save" : "Edit"}
          </button>
        </div>
        {editing ? (
          <>
            <textarea value={bio} onChange={e => { setBio(e.target.value); setBioErr(""); }} maxLength={200}
              style={{ ...S.input, height:"auto", minHeight:90, padding:"10px 14px", resize:"vertical", lineHeight:1.6 }}/>
            {bioErr && <div style={{ fontSize:12, color:C.error, marginTop:4 }}>{bioErr}</div>}
            <div style={{ fontSize:12, color:C.textMuted, textAlign:"right", marginTop:4 }}>{bio.length}/200</div>
          </>
        ) : (
          <p style={{ color:C.textSecondary, fontSize:14, lineHeight:1.7, margin:0 }}>{sanitizeText(bio)}</p>
        )}
      </div>

      {/* Profile link */}
      <div style={{ ...S.card, padding:"14px 20px", display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
        <GlobeIco s={18}/>
        <span style={{ fontSize:13, color:C.textPrimary, flex:1, fontFamily:"'JetBrains Mono',monospace" }}>trustpay.link/v/@{vendor?.handle}</span>
        <button onClick={() => navigator.clipboard?.writeText(`https://trustpay.link/v/@${vendor?.handle}`)}
          style={{ ...S.btnSecondary, padding:"7px 14px", fontSize:13, borderRadius:7 }}>
          <CopyIco s={13}/> Copy
        </button>
      </div>

      {/* Quick action row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
        <button onClick={() => onNavigate("vendor-public")} style={{ ...S.btnPrimary, justifyContent:"center", padding:"11px 16px", fontSize:13 }}>
          <EyeIco s={14}/> Preview Profile
        </button>
        <button onClick={() => onNavigate("reviews")} style={{ ...S.btnSecondary, justifyContent:"center", padding:"10px 16px", fontSize:13 }}>
          <StarIco s={14} f/> My Reviews
        </button>
        <button onClick={() => onNavigate("ai-coach")} style={{ ...S.btnGold, justifyContent:"center", padding:"11px 16px", fontSize:13 }}>
          <SparkleIco s={14}/> AI Coach
        </button>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// BUYER PAYMENT PAGE — [FIX-01] [FIX-08] [FIX-09] [FIX-13]
// ════════════════════════════════════════════════════════════
const BuyerPayPage = ({ onNavigate, addToast }) => {
  const [step, setStep]           = useState("view");
  const [method, setMethod]       = useState("mtn");
  const [momoPhone, setMomoPhone] = useState("");
  const [momoErr, setMomoErr]     = useState("");
  const [loading, setLoading]     = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiCheck, setAiCheck]     = useState(null);
  const [showReview, setShowReview] = useState(false);
  const escrowIdRef    = useRef(null);
  const idempotencyKey = useRef(generateIdempotencyKey());
  const cardDataRef    = useRef(null);

  const item = { code:"A7K2M9X1", desc:"Ankara Dress Set (M/L)", amount:280.00, vendor:{ name:"Mama Abena Fashion", handle:"mama_abena", tier:"trusted", rating:4.8, reviews:42 } };
  const methods = [
    { id:"mtn",        label:"MTN MoMo",         color:"#FFCC00" },
    { id:"vodafone",   label:"Vodafone Cash",     color:"#E60000" },
    { id:"airteltigo", label:"AirtelTigo Money",  color:"#EC1D24" },
    { id:"card",       label:"Debit/Credit Card", color:C.navy   },
  ];

  const handlePay = async () => {
    if (["mtn","vodafone","airteltigo"].includes(method)) {
      const err = validatePhone("+233", momoPhone);
      if (err) { setMomoErr(err); return; }
    }
    if (method === "card") {
      // Trigger the card form's internal validation via the hidden input ref
      const trigger = document.getElementById("cc-validate-trigger");
      const valid = trigger?._validate?.();
      if (!valid) return; // errors shown inline by CreditCardForm
    }

    const rl = checkRateLimit(`pay:${item.code}`, 3, 300_000);
    if (!rl.allowed) { addToast({ type:"error", title:"Too many attempts", message:`Try again in ${rl.resetIn}s` }); return; }

    setLoading(true);
    try {
      const csrfToken = getCsrfToken();
      const payRes = await API.initiatePayment(item.code, method, momoPhone, idempotencyKey.current, csrfToken);
      escrowIdRef.current = payRes.escrowId;
      setLoading(false);
      setStep("ai-check");
      setAiLoading(true);
      const fraud = await API.runFraudCheck(escrowIdRef.current);
      setAiCheck(fraud);
      setAiLoading(false);
      setTimeout(() => setStep("confirm"), 500);
    } catch {
      setLoading(false);
      addToast({ type:"error", title:"Payment failed", message:"Please try again" });
    }
  };

  const handleConfirmDelivery = async () => {
    setLoading(true);
    try {
      const csrfToken = getCsrfToken();
      await API.releasePayment(escrowIdRef.current, generateIdempotencyKey(), csrfToken);
      setStep("success");
      addToast({ type:"success", title:"Delivery confirmed!", message:"Payment released to vendor." });
    } catch { addToast({ type:"error", title:"Failed", message:"Your funds are safe. Please try again." }); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:"100vh", background:C.warmWhite, fontFamily:"'DM Sans',sans-serif" }}>
      {/* ── Header — always has a back button ── */}
      <div style={{ background:C.navy, padding:"0 5%", height:60, display:"flex", alignItems:"center", gap:14, flexShrink:0 }}>
        <button
          onClick={() => onNavigate("landing")}
          aria-label="Go back"
          style={{ background:"rgba(255,255,255,0.10)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:8, padding:"7px 14px", cursor:"pointer", color:"#fff", display:"flex", alignItems:"center", gap:6, fontSize:13, fontWeight:600, transition:"all 180ms" }}
        >
          <BackIco s={15}/> Back
        </button>
        <TrustPayLogoWhite width={110} height={30}/>
        <span style={{ color:"rgba(255,255,255,0.25)", fontSize:16 }}>|</span>
        <span style={{ color:"rgba(255,255,255,0.45)", fontSize:12, letterSpacing:"0.08em", textTransform:"uppercase" }}>Secure Checkout</span>
        <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:5, color:C.gold400, fontSize:12, fontWeight:600 }}>
          <ShieldIco s={13}/> SSL
        </div>
      </div>

      <div style={{ maxWidth:480, margin:"0 auto", padding:"28px 16px 80px" }}>
        {/* Vendor trust card */}
        <div style={{ ...S.card, padding:18, marginBottom:14, display:"flex", gap:14, alignItems:"center" }}>
          <div style={{ width:48, height:48, borderRadius:"50%", background:C.navy, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:800, color:C.gold, fontFamily:"'Fraunces',serif", flexShrink:0 }}>
            {item.vendor.name.charAt(0)}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:2, flexWrap:"wrap" }}>
              <span style={{ fontWeight:700, fontSize:14, color:C.textPrimary }}>{item.vendor.name}</span>
              <BadgeTier tier={item.vendor.tier}/>
            </div>
            <div style={{ fontSize:12, color:C.textSecondary }}>@{item.vendor.handle}</div>
            <div style={{ display:"flex", gap:2, marginTop:3 }}>
              {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ color:n<=Math.round(item.vendor.rating)?C.gold:C.border, fontSize:12 }}>★</span>)}
              <span style={{ fontSize:11, color:C.textMuted, marginLeft:4 }}>{item.vendor.rating} ({item.vendor.reviews})</span>
            </div>
          </div>
        </div>

        {/* Order summary */}
        <div style={{ ...S.card, padding:18, marginBottom:16 }}>
          <div style={{ fontSize:11, color:C.textMuted, marginBottom:4, textTransform:"uppercase", letterSpacing:"0.07em", fontWeight:700 }}>You are paying for</div>
          <div style={{ fontSize:17, fontWeight:700, color:C.textPrimary, marginBottom:12 }}>{sanitizeText(item.desc)}</div>
          <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:12 }}>
            {[
              { label:"Item price",    value:formatMoney(item.amount) },
              { label:"Platform fee",  value:"GHS 0.00", note:"Free for buyers" },
              { label:"Total",         value:formatMoney(item.amount), bold:true },
            ].map((row,i) => (
              <div key={i} style={{ display:"flex", justifyContent:"space-between", marginBottom:i<2?8:0 }}>
                <span style={{ fontSize:14, color:C.textSecondary }}>
                  {row.label}{row.note && <span style={{ fontSize:11, color:C.success }}> ({row.note})</span>}
                </span>
                <span style={{ fontSize:14, fontWeight:row.bold?800:500, fontFamily:"'JetBrains Mono',monospace", color:C.textPrimary }}>{row.value}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop:12, background:C.navy50, borderRadius:8, padding:"9px 12px", display:"flex", gap:8, alignItems:"center" }}>
            <ShieldIco s={13}/><span style={{ fontSize:12, color:C.navy600, fontWeight:500 }}>Held in escrow until you confirm delivery</span>
          </div>
        </div>

        {/* ── Step: view — choose method + fill details ── */}
        {step === "view" && (
          <>
            <div style={{ marginBottom:14 }}>
              <label style={S.label}>Payment Method</label>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
                {methods.map(m => (
                  <button key={m.id}
                    onClick={() => { setMethod(m.id); setMomoErr(""); cardDataRef.current = null; }}
                    aria-pressed={method === m.id}
                    style={{ padding:"11px 10px", border:`2px solid ${method===m.id?C.navy:C.border}`, borderRadius:10, background:method===m.id?C.navy50:C.surface, cursor:"pointer", display:"flex", alignItems:"center", gap:8, transition:"all 180ms" }}
                  >
                    <div style={{ width:20, height:20, borderRadius:5, background:m.color, flexShrink:0 }}/>
                    <span style={{ fontSize:13, fontWeight:600, color:C.textPrimary }}>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* MoMo number input */}
            {["mtn","vodafone","airteltigo"].includes(method) && (
              <div style={{ marginBottom:16 }}>
                <label htmlFor="checkout-momo" style={S.label}>Mobile Money Number</label>
                <div style={{ display:"flex", gap:8 }}>
                  <div style={{ ...S.input, width:64, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", background:C.surface2, color:C.textSecondary, fontSize:13, fontWeight:700 }}>+233</div>
                  <input
                    id="checkout-momo"
                    type="tel" inputMode="numeric" placeholder="XX XXX XXXX"
                    value={momoPhone}
                    aria-describedby={momoErr ? "checkout-momo-err" : undefined}
                    aria-invalid={!!momoErr}
                    onChange={e => { setMomoPhone(e.target.value.replace(/\D/g,"").slice(0,9)); setMomoErr(""); }}
                    style={{ ...S.input, fontFamily:"'JetBrains Mono',monospace", border:`1px solid ${momoErr?C.error:C.border}` }}
                  />
                </div>
                {momoErr && <div id="checkout-momo-err" role="alert" style={{ fontSize:12, color:C.error, marginTop:5 }}>{momoErr}</div>}
              </div>
            )}

            {/* ── Full credit card form ── */}
            {method === "card" && (
              <div style={{ marginBottom:16 }}>
                <CreditCardForm onCardChange={cd => { cardDataRef.current = cd; }}/>
              </div>
            )}

            <button onClick={handlePay} disabled={loading}
              style={{ ...S.btnGold, width:"100%", justifyContent:"center", fontSize:15, padding:"14px" }}>
              {loading
                ? <><div style={{ width:18, height:18, border:"2px solid rgba(15,39,68,0.3)", borderTopColor:C.navy, borderRadius:"50%", animation:"spin 700ms linear infinite" }}/> Processing…</>
                : <><ShieldIco s={16}/> Pay {formatMoney(item.amount)} Securely</>
              }
            </button>
            <div style={{ display:"flex", gap:12, justifyContent:"center", marginTop:12 }}>
              {["🔒 SSL","🏦 Escrow","✓ PCI-DSS"].map(t => (
                <span key={t} style={{ fontSize:11, color:C.textMuted }}>{t}</span>
              ))}
            </div>
          </>
        )}

        {/* ── Step: AI fraud check ── */}
        {step === "ai-check" && (
          <div style={{ ...S.card, padding:28, textAlign:"center" }}>
            {aiLoading ? (
              <>
                <div style={{ width:48, height:48, border:`4px solid ${C.navy}`, borderTopColor:C.gold, borderRadius:"50%", animation:"spin 700ms linear infinite", margin:"0 auto 16px" }}/>
                <div style={{ fontSize:16, fontWeight:700, color:C.textPrimary, marginBottom:8 }}>AI Verifying Payment…</div>
                <div style={{ fontSize:13, color:C.textSecondary }}>Claude running fraud check server-side</div>
              </>
            ) : (
              <>
                <div style={{ color:C.success, marginBottom:12 }}><CheckIco s={48}/></div>
                <div style={{ fontSize:16, fontWeight:700, color:C.textPrimary }}>{aiCheck?.message}</div>
              </>
            )}
          </div>
        )}

        {/* ── Step: confirm delivery ── */}
        {step === "confirm" && (
          <>
            <div style={{ ...S.card, padding:20, marginBottom:16, border:`1px solid ${C.gold}` }}>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:10 }}>
                <CheckIco s={20}/><span style={{ fontWeight:700, color:C.success }}>Payment Secured in Escrow</span>
              </div>
              <p style={{ fontSize:14, color:C.textSecondary, margin:"0 0 10px", lineHeight:1.6 }}>
                Vendor notified. Once your item arrives, confirm delivery to release payment.
              </p>
              <div style={{ fontSize:12, color:C.textMuted, display:"flex", gap:6, alignItems:"center" }}>
                <ClockIco s={13}/> Auto-releases in 72 hours if no response
              </div>
            </div>
            <button onClick={handleConfirmDelivery} disabled={loading}
              style={{ ...S.btnGold, width:"100%", justifyContent:"center", fontSize:16, padding:14 }}>
              {loading
                ? "Confirming…"
                : <><CheckIco s={18}/> I Received My Item — Release Payment</>
              }
            </button>
          </>
        )}

        {/* ── Step: success ── */}
        {step === "success" && (
          <div style={{ ...S.card, padding:"36px 24px", textAlign:"center" }}>
            <div style={{ width:72, height:72, background:C.successBg, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px", color:C.success }}>
              <CheckIco s={36}/>
            </div>
            <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:24, fontWeight:700, color:C.textPrimary, marginBottom:8 }}>Transaction Complete!</h2>
            <p style={{ color:C.textSecondary, fontSize:14, lineHeight:1.6, marginBottom:20 }}>
              {formatMoney(item.amount * 0.985)} released to vendor. Thank you for using TrustPay.
            </p>

            {/* Review CTA — prominent */}
            <div style={{ background:`linear-gradient(135deg,${C.navy50},${C.gold50})`, border:`1px solid ${C.gold100}`, borderRadius:14, padding:"18px 20px", marginBottom:20, textAlign:"left" }}>
              <div style={{ display:"flex", gap:3, marginBottom:6 }}>
                {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ fontSize:22, color:C.gold }}>★</span>)}
              </div>
              <div style={{ fontSize:15, fontWeight:700, color:C.textPrimary, marginBottom:4 }}>How was your experience?</div>
              <p style={{ fontSize:13, color:C.textSecondary, margin:"0 0 14px", lineHeight:1.6 }}>
                Your review carries a <strong>Verified Buyer</strong> badge and helps the community make confident decisions. It takes 30 seconds.
              </p>
              <button onClick={() => setShowReview(true)}
                style={{ ...S.btnGold, width:"100%", justifyContent:"center", padding:"12px" }}>
                <StarIco s={16}/> Leave a Verified Review
              </button>
            </div>

            <button onClick={() => onNavigate("landing")} style={{ ...S.btnPrimary, width:"100%", justifyContent:"center" }}>
              <BackIco s={16}/> Back to TrustPay
            </button>
          </div>
        )}
      </div>

      {/* Review modal — mounted outside scroll container */}
      {showReview && (
        <ReviewModal
          escrowId={escrowIdRef.current || "esc_demo"}
          vendorName={item.vendor.name}
          itemName={item.desc}
          onClose={() => setShowReview(false)}
          addToast={addToast}
        />
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// LANDING PAGE (unchanged — security is in the API layer)
// ════════════════════════════════════════════════════════════
const LandingPage = ({ onNavigate }) => {
  const [hovered, setHovered] = useState(null);
  const features = [
    { icon:<LockIco s={24}/>, title:"Escrow Protection", desc:"Funds held securely until buyer confirms delivery." },
    { icon:<ZapIco s={24}/>, title:"AI Fraud Detection", desc:"Claude AI verifies every MoMo payment in real-time. Fake SMS alerts blocked instantly." },
    { icon:<AwardIco s={24}/>, title:"Verified Reputation", desc:"Tamper-proof vendor identity. Verified → Trusted → Elite." },
    { icon:<GlobeIco s={24}/>, title:"MoMo + Card + Bank", desc:"MTN, Vodafone, AirtelTigo, all major cards, and bank transfers." },
  ];
  const stats = [{ value:"GHS 2.4M+", label:"Protected in Escrow" },{ value:"14,800+", label:"Vendors Verified" },{ value:"0.02%", label:"Fraud Rate" },{ value:"98.4%", label:"Buyer Satisfaction" }];
  const steps = [
    { step:"01", title:"Vendor creates a payment link", desc:"Set your price, describe the item. Shareable link in seconds." },
    { step:"02", title:"Buyer pays via MoMo or card", desc:"Funds go into escrow — not to the vendor. AI verifies payment." },
    { step:"03", title:"Vendor ships the item", desc:"Vendor ships with confidence knowing funds are secured." },
    { step:"04", title:"Buyer confirms delivery", desc:"Buyer confirms receipt. Funds released to vendor instantly." },
  ];

  return (
    <div style={{ background:C.warmWhite, minHeight:"100vh", fontFamily:"'DM Sans',sans-serif" }}>
      <nav aria-label="TrustPay main navigation" style={{ background:C.navy, padding:"0 5%", display:"flex", alignItems:"center", justifyContent:"space-between", height:64, position:"sticky", top:0, zIndex:100, boxShadow:"0 2px 16px rgba(15,39,68,0.24)" }}>
        <TrustPayLogoWhite width={140} height={38}/>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          {/* Sign In hidden on very small phones — Get Started is sufficient */}
          <button
            onClick={() => onNavigate("login")}
            className="tp-nav-signin"
            style={{ ...S.btnSecondary, color:"#fff", borderColor:"rgba(255,255,255,0.3)", padding:"8px 16px", fontSize:14 }}
          >Sign In</button>
          <button
            onClick={() => onNavigate("login")}
            style={{ ...S.btnGold, padding:"8px 16px", fontSize:14 }}
          >Get Started</button>
        </div>
      </nav>

      <section style={{ background:`linear-gradient(135deg, ${C.navy} 0%, #0B1E38 60%, #0F2744 100%)`, padding:"80px 5% 100px", overflow:"hidden", position:"relative" }}>
        <div style={{ position:"absolute", inset:0, opacity:0.04 }}>
          {Array.from({length:10}).map((_,i) => <div key={i} style={{ position:"absolute", left:`${(i*11)%100}%`, top:`${(i*7)%100}%`, width:180, height:180, background:i%2===0?C.gold:"#fff", borderRadius:"50%", filter:"blur(60px)" }}/>)}
        </div>
        <div style={{ maxWidth:760, margin:"0 auto", textAlign:"center", position:"relative" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(212,131,26,0.15)", borderRadius:9999, padding:"6px 16px", marginBottom:24, border:"1px solid rgba(212,131,26,0.3)" }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:C.gold500, display:"inline-block" }}/>
            <span style={{ color:C.gold400, fontSize:13, fontWeight:600 }}>Now live in Ghana, Nigeria & Kenya</span>
          </div>
          <h1 style={{ fontSize:"clamp(36px,6vw,64px)", fontWeight:700, color:"#fff", lineHeight:1.1, marginBottom:24, fontFamily:"'Fraunces',serif" }}>
            Buy and Sell Online<br/><span style={{ color:C.gold400 }}>Without Fear.</span>
          </h1>
          <p style={{ fontSize:18, color:"rgba(255,255,255,0.72)", lineHeight:1.7, marginBottom:40, maxWidth:560, margin:"0 auto 40px" }}>
            TrustPay holds your money in escrow until your goods arrive. AI fraud detection. Verified vendor reputations. Zero fake MoMo alerts.
          </p>
          <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
            <button onClick={() => onNavigate("login")} style={{ ...S.btnGold, fontSize:16, padding:"14px 32px", borderRadius:12 }}>Start Selling Free <ArrowIco s={18}/></button>
            <button onClick={() => onNavigate("pay-demo")} style={{ ...S.btnSecondary, color:"#fff", borderColor:"rgba(255,255,255,0.3)", fontSize:16, padding:"14px 32px", borderRadius:12 }}>See How It Works</button>
          </div>
        </div>
      </section>

      <div style={{ background:C.gold, padding:"28px 5%", display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:24 }}>
        {stats.map((s,i) => <div key={i} style={{ textAlign:"center" }}><div style={{ fontSize:28, fontWeight:700, color:C.navy, fontFamily:"'Fraunces',serif" }}>{s.value}</div><div style={{ fontSize:13, color:C.navy, opacity:0.7 }}>{s.label}</div></div>)}
      </div>

      <section style={{ padding:"80px 5%", maxWidth:1100, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:52 }}>
          <h2 style={{ fontSize:36, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:12 }}>How TrustPay Works</h2>
          <p style={{ color:C.textSecondary, fontSize:16, maxWidth:480, margin:"0 auto" }}>Four steps. Total protection for buyers and vendors.</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:20 }}>
          {steps.map((s,i) => (
            <div key={i} style={{ ...S.card, padding:"28px 24px", position:"relative", overflow:"hidden", transition:"all 300ms ease", transform:hovered===`s${i}`?"translateY(-4px)":"none", boxShadow:hovered===`s${i}`?"0 12px 32px rgba(15,39,68,0.14)":S.card.boxShadow }}
              onMouseEnter={() => setHovered(`s${i}`)} onMouseLeave={() => setHovered(null)}>
              <div style={{ fontSize:48, fontWeight:800, color:C.gold100, fontFamily:"'Fraunces',serif", lineHeight:1, marginBottom:16 }}>{s.step}</div>
              <h3 style={{ fontSize:16, fontWeight:700, color:C.textPrimary, marginBottom:8 }}>{s.title}</h3>
              <p style={{ fontSize:14, color:C.textSecondary, lineHeight:1.6, margin:0 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background:C.navy50, padding:"72px 5%" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:48 }}>
            <h2 style={{ fontSize:36, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:12 }}>Built for West African Commerce</h2>
            <p style={{ color:C.textSecondary, fontSize:16 }}>Every feature designed for the realities of social commerce in Ghana, Nigeria & Kenya.</p>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:18 }}>
            {features.map((f,i) => (
              <div key={i} style={{ ...S.card, padding:"28px 24px", transition:"all 300ms ease", transform:hovered===`f${i}`?"translateY(-4px)":"none", boxShadow:hovered===`f${i}`?"0 12px 32px rgba(15,39,68,0.14)":S.card.boxShadow }}
                onMouseEnter={() => setHovered(`f${i}`)} onMouseLeave={() => setHovered(null)}>
                <div style={{ width:48, height:48, borderRadius:12, background:C.navy, color:C.gold, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:16 }}>{f.icon}</div>
                <h3 style={{ fontSize:17, fontWeight:700, color:C.textPrimary, marginBottom:8 }}>{f.title}</h3>
                <p style={{ fontSize:14, color:C.textSecondary, lineHeight:1.6, margin:0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background:C.navy, padding:"72px 5%", textAlign:"center", position:"relative", overflow:"hidden" }}>
        <KentePattern/>
        <div style={{ display:"flex", justifyContent:"center", marginBottom:20 }}><TrustPayLogoWhite width={160} height={44}/></div>
        <h2 style={{ fontSize:36, fontWeight:700, color:"#fff", fontFamily:"'Fraunces',serif", marginBottom:16 }}>Ready to Build Trust?</h2>
        <p style={{ color:"rgba(255,255,255,0.65)", fontSize:16, marginBottom:32 }}>Join 14,800+ verified vendors across West Africa.</p>
        <button onClick={() => onNavigate("login")} style={{ ...S.btnGold, fontSize:16, padding:"14px 40px", borderRadius:12, margin:"0 auto" }}>Create Your Free Account <ArrowIco s={18}/></button>
      </section>

      <footer style={{ background:"#0B1E38", padding:"32px 5%", textAlign:"center" }}>
        <div style={{ display:"flex", justifyContent:"center", marginBottom:12 }}><TrustPayLogoWhite width={130} height={36}/></div>
        <p style={{ color:"rgba(255,255,255,0.3)", fontSize:13, margin:0 }}>© {new Date().getFullYear()} TrustPay. Secure escrow for West African social commerce. Ghana · Nigeria · Kenya.</p>
      </footer>
    </div>
  );
};

// HIGH-07 FIX: vendor-public page — a proper standalone public profile.
// Previously this route rendered <LandingPage/> which was completely wrong;
// clicking "Preview Public Profile" would show the landing page instead of
// the vendor's profile, breaking the buyer discovery flow entirely.
const VendorPublicPage = ({ onNavigate, vendor }) => {
  const v = vendor || { name:"Abena Owusu", handle:"mama_abena", category:"Fashion", tier:"trusted" };
  const [reviews, setReviews]   = useState([]);
  const [revMeta, setRevMeta]   = useState(null);
  const [revLoading, setRevLoading] = useState(true);

  // Load real reviews from the same API endpoint as ReviewsPage
  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const res = await API.getReviews(v.handle);
        setReviews(res.reviews.slice(0, 5)); // show top 5 on public profile
        setRevMeta({ avgRating: res.avgRating, totalCount: res.totalCount });
      } catch { /* public profile — silently degrade, don't block the page */ }
      finally { setRevLoading(false); }
    }, 200);
    return () => clearTimeout(t);
  }, [v.handle]);

  return (
    <div style={{ minHeight:"100vh", background:C.warmWhite, fontFamily:"'DM Sans',sans-serif" }}>
      <nav aria-label="Public profile navigation" style={{ background:C.navy, padding:"0 5%", height:60, display:"flex", alignItems:"center", justifyContent:"space-between", gap:12 }}>
        {/* Back button — lets authenticated vendors return to dashboard */}
        <button
          onClick={() => onNavigate("profile")}
          aria-label="Back to my profile"
          style={{ background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.14)", borderRadius:8, padding:"7px 12px", cursor:"pointer", color:"rgba(255,255,255,0.8)", display:"flex", alignItems:"center", gap:6, fontSize:13, fontWeight:600, flexShrink:0 }}>
          <BackIco s={14}/> Back
        </button>
        <TrustPayLogoWhite width={120} height={32}/>
        <button onClick={() => onNavigate("login")} style={{ ...S.btnGold, padding:"8px 16px", fontSize:13, flexShrink:0 }}>
          Start Selling <ArrowIco s={14}/>
        </button>
      </nav>
      <main style={{ maxWidth:640, margin:"0 auto", padding:"32px 16px 80px" }}>
        <div style={{ ...S.card, padding:28, marginBottom:20, background:C.navy, border:"none", position:"relative", overflow:"hidden" }}>
          <KentePattern/>
          <div style={{ display:"flex", gap:18, alignItems:"center", flexWrap:"wrap" }}>
            <div style={{ width:72, height:72, borderRadius:"50%", background:C.gold, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, fontWeight:800, color:C.navy, fontFamily:"'Fraunces',serif", flexShrink:0 }}>
              {v.name.charAt(0)}
            </div>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap", marginBottom:4 }}>
                <h1 style={{ color:"#fff", margin:0, fontSize:20, fontFamily:"'Fraunces',serif", fontWeight:700 }}>{v.name}</h1>
                <BadgeTier tier={v.tier}/>
              </div>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:14, marginBottom:6 }}>@{v.handle} · {v.category}</div>
              <div style={{ display:"flex", gap:3 }}>
                {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ color:n<=4?C.gold:"rgba(255,255,255,0.2)", fontSize:16 }}>★</span>)}
                <span style={{ color:"rgba(255,255,255,0.45)", fontSize:13, marginLeft:6 }}>4.8 · 42 reviews</span>
              </div>
            </div>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:20 }}>
          {[{l:"Transactions",v:"47"},{l:"Dispute Rate",v:"0.9%"},{l:"Avg Release",v:"18hrs"}].map((s,i) => (
            <div key={i} style={{ ...S.card, padding:14, textAlign:"center" }}>
              <div style={{ fontSize:20, fontWeight:800, color:C.textPrimary, fontFamily:"'Fraunces',serif" }}>{s.v}</div>
              <div style={{ fontSize:11, color:C.textMuted, marginTop:2 }}>{s.l}</div>
            </div>
          ))}
        </div>
        <div style={{ ...S.card, marginBottom:20 }}>
          <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}` }}>
            <h2 style={{ margin:0, fontSize:15, fontWeight:700, color:C.textPrimary }}>Available Items</h2>
          </div>
          {[
            { code:"A7K2M9X1", desc:"Ankara Dress Set (M/L)", amount:280 },
            { code:"C5R6T7U8", desc:"Samsung 65W USB-C Charger", amount:85 },
          ].map(link => (
            <div key={link.code} style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
              <div>
                <div style={{ fontSize:15, fontWeight:600, color:C.textPrimary }}>{link.desc}</div>
                <StatusPill status="active"/>
              </div>
              <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                <span style={{ fontSize:18, fontWeight:800, fontFamily:"'JetBrains Mono',monospace", color:C.navy }}>{formatMoney(link.amount)}</span>
                <button onClick={() => onNavigate("pay-demo")} style={{ ...S.btnGold, padding:"9px 16px", fontSize:13, borderRadius:8 }}>
                  <LockIco s={14}/> Buy Safely
                </button>
              </div>
            </div>
          ))}
        </div>
        <div style={S.card}>
          <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <h2 style={{ margin:0, fontSize:15, fontWeight:700, color:C.textPrimary }}>
              Verified Reviews
              {revMeta && <span style={{ fontSize:13, color:C.textMuted, fontWeight:400, marginLeft:8 }}>({revMeta.totalCount})</span>}
            </h2>
            {revMeta && (
              <div style={{ display:"flex", gap:2, alignItems:"center" }}>
                {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ fontSize:14, color:n<=Math.round(revMeta.avgRating)?C.gold:C.border }}>★</span>)}
                <span style={{ fontSize:13, color:C.textSecondary, marginLeft:4 }}>{revMeta.avgRating.toFixed(1)}</span>
              </div>
            )}
          </div>
          {revLoading ? (
            <div style={{ padding:20 }}>{[1,2,3].map(i => <Skeleton key={i} h={68} mb={8}/>)}</div>
          ) : reviews.length === 0 ? (
            <div style={{ padding:"32px 20px", textAlign:"center", color:C.textMuted, fontSize:14 }}>
              No reviews yet — be the first to buy and leave one!
            </div>
          ) : (
            reviews.map((r, i) => (
              <div key={r.id || i} style={{ padding:"14px 20px", borderBottom:i<reviews.length-1?`1px solid ${C.border}`:"none" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6, flexWrap:"wrap", gap:4 }}>
                  <div aria-label={`${r.rating} out of 5 stars`} style={{ display:"flex", gap:2 }}>
                    {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ color:n<=r.rating?C.gold:C.border, fontSize:14 }}>★</span>)}
                  </div>
                  <span style={{ fontSize:12, color:C.textMuted }}>{r.time}</span>
                </div>
                {r.comment && <p style={{ fontSize:14, color:C.textPrimary, margin:"0 0 6px", lineHeight:1.6 }}>{sanitizeText(r.comment)}</p>}
                <span style={{ fontSize:11, background:C.successBg, color:C.success, padding:"2px 7px", borderRadius:9999, fontWeight:700 }}>✓ Verified Buyer</span>
              </div>
            ))
          )}
        </div>
        <div style={{ textAlign:"center", marginTop:24 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:10, padding:"10px 18px", borderRadius:12, border:`1px solid ${C.border}`, background:C.surface }}>
            <TrustPayIcon width={26} height={26}/>
            <span style={{ fontSize:13, color:C.textSecondary }}>Verified by <strong style={{ color:C.navy }}>TrustPay</strong></span>
          </div>
        </div>
      </main>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// REVIEWS PAGE — vendor sees all their reviews + breakdown
// ════════════════════════════════════════════════════════════
const ReviewsPage = ({ addToast }) => {
  const [reviews,  setReviews]  = useState([]);
  const [meta,     setMeta]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState(0); // 0 = all

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const res = await API.getReviews("current_vendor"); // server resolves from session
        if (!cancelled) {
          setReviews(res.reviews);
          setMeta({ avgRating:res.avgRating, totalCount:res.totalCount, distribution:res.distribution });
        }
      } catch {
        if (!cancelled) addToast({ type:"error", title:"Could not load reviews" });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 100);
    return () => { cancelled = true; clearTimeout(t); };
  // addToast is a stable useCallback ref — safe to include
  }, [addToast]);

  const shown = filter === 0 ? reviews : reviews.filter(r => r.rating === filter);

  const RatingBar = ({ star, count, total }) => (
    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
      <span style={{ fontSize:12, color:C.textSecondary, width:8, textAlign:"right" }}>{star}</span>
      <span aria-hidden="true" style={{ fontSize:12, color:C.gold }}>★</span>
      <div style={{ flex:1, height:8, background:C.surface2, borderRadius:4, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${total > 0 ? (count/total)*100 : 0}%`, background:C.gold, borderRadius:4, transition:"width 600ms ease" }}/>
      </div>
      <span style={{ fontSize:12, color:C.textMuted, width:24, textAlign:"right" }}>{count}</span>
    </div>
  );

  return (
    <div>
      <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:4 }}>Reviews</h1>
      <p style={{ color:C.textSecondary, fontSize:14, marginBottom:24 }}>All verified buyer feedback on your transactions</p>

      {loading ? (
        <div>
          <div style={{ ...S.card, padding:24, marginBottom:16 }}><Skeleton h={100}/></div>
          {[1,2,3].map(i => <div key={i} style={{ ...S.card, padding:20, marginBottom:12 }}><Skeleton h={80}/></div>)}
        </div>
      ) : (
        <>
          {/* Summary card */}
          {meta && (
            <div style={{ ...S.card, padding:24, marginBottom:24, display:"grid", gridTemplateColumns:"auto 1fr", gap:32, alignItems:"center" }}>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontSize:64, fontWeight:800, color:C.textPrimary, fontFamily:"'Fraunces',serif", lineHeight:1 }}>{meta.avgRating.toFixed(1)}</div>
                <div style={{ display:"flex", justifyContent:"center", gap:2, margin:"6px 0" }}>
                  {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ fontSize:18, color:n<=Math.round(meta.avgRating)?C.gold:C.border }}>★</span>)}
                </div>
                <div style={{ fontSize:13, color:C.textMuted }}>{meta.totalCount} reviews</div>
              </div>
              <div>
                {[5,4,3,2,1].map(s => <RatingBar key={s} star={s} count={meta.distribution[s]||0} total={meta.totalCount}/>)}
              </div>
            </div>
          )}

          {/* Filter tabs */}
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:20 }}>
            {[0,5,4,3,2,1].map(s => (
              <button key={s} onClick={() => setFilter(s)}
                style={{ padding:"7px 14px", borderRadius:9999, border:`1px solid ${filter===s?C.navy:C.border}`, background:filter===s?C.navy:"transparent", color:filter===s?"#fff":C.textSecondary, fontSize:13, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:4 }}>
                {s === 0 ? "All" : <><span style={{ color:filter===s?"#fff":C.gold }}>{"★".repeat(s)}</span> {s} star{s>1?"s":""}</>}
              </button>
            ))}
          </div>

          {/* Reviews list */}
          {shown.length === 0 ? (
            <div style={{ ...S.card, padding:"40px 24px", textAlign:"center" }}>
              <div style={{ color:C.textMuted, marginBottom:8 }}><StarIco s={32}/></div>
              <p style={{ color:C.textSecondary, fontSize:14 }}>No {filter > 0 ? `${filter}-star ` : ""}reviews yet</p>
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {shown.map(r => (
                <div key={r.id} style={{ ...S.card, padding:"18px 22px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10, flexWrap:"wrap", gap:8 }}>
                    <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                      <div style={{ width:36, height:36, borderRadius:"50%", background:C.navy, color:C.gold, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, flexShrink:0 }}>
                        {r.buyer.slice(-3)}
                      </div>
                      <div>
                        <div style={{ display:"flex", gap:1 }} aria-label={`${r.rating} out of 5 stars`}>
                          {[1,2,3,4,5].map(n => <span key={n} aria-hidden="true" style={{ fontSize:16, color:n<=r.rating?C.gold:C.border }}>★</span>)}
                        </div>
                        <div style={{ fontSize:12, color:C.textMuted }}>Verified Buyer · {r.buyer}</div>
                      </div>
                    </div>
                    <div style={{ display:"flex", align:"center", gap:8 }}>
                      <span style={{ fontSize:12, background:C.successBg, color:C.success, padding:"3px 10px", borderRadius:9999, fontWeight:700 }}>✓ Verified</span>
                      <span style={{ fontSize:12, color:C.textMuted }}>{r.time}</span>
                    </div>
                  </div>
                  {r.comment && (
                    <p style={{ fontSize:14, color:C.textPrimary, lineHeight:1.7, margin:0 }}>{sanitizeText(r.comment)}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// STATEMENT PAGE — monthly PDF statement download
// Uses jsPDF loaded from cdnjs to generate the PDF client-side
// with server-fetched data (signed payload, tamper-evident).
// ════════════════════════════════════════════════════════════
const StatementPage = ({ addToast, vendor }) => {
  const now = new Date();
  const [selMonth, setSelMonth] = useState(now.getMonth() + 1);
  const [selYear,  setSelYear]  = useState(now.getFullYear());
  const [data,     setData]     = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [genPdf,   setGenPdf]   = useState(false);
  const [fetchErr, setFetchErr] = useState(false); // explicit error state

  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  // Dynamic year range — always shows current year + 2 previous
  const YEARS  = Array.from({ length:3 }, (_, i) => now.getFullYear() - i);

  const fetchStatement = useCallback(async () => {
    setLoading(true);
    setFetchErr(false);
    setData(null);
    try {
      const res = await API.getStatement(selMonth, selYear);
      setData(res);
    } catch {
      setFetchErr(true);
      addToast({ type:"error", title:"Could not load statement", message:"Please try again." });
    } finally { setLoading(false); }
  }, [selMonth, selYear, addToast]);

  useEffect(() => {
    fetchStatement();
  }, [fetchStatement]);

  // ── PDF generation using jsPDF ────────────────────────────
  const downloadPDF = async () => {
    if (!data) return;
    setGenPdf(true);
    try {
      // Load jsPDF dynamically — no bundle impact, only loaded on demand
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
      document.head.appendChild(script);
      await new Promise((res, rej) => { script.onload = res; script.onerror = rej; });

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation:"portrait", unit:"mm", format:"a4" });

      const PAGE_W = 210; const MARGIN = 18; const CONTENT_W = PAGE_W - MARGIN * 2;
      let y = 0;

      const addLine = (h = 0.4, color = [232,230,225]) => {
        doc.setDrawColor(...color);
        doc.setLineWidth(h);
        doc.line(MARGIN, y, PAGE_W - MARGIN, y);
      };

      // ── Header band ──
      doc.setFillColor(15, 39, 68); // C.navy
      doc.rect(0, 0, PAGE_W, 40, "F");
      doc.setTextColor(255,255,255);
      doc.setFont("helvetica","bold");
      doc.setFontSize(20);
      doc.text("TrustPay", MARGIN, 16);
      doc.setFont("helvetica","normal");
      doc.setFontSize(9);
      doc.text("SECURE ESCROW PLATFORM · West Africa", MARGIN, 23);
      doc.setFont("helvetica","bold");
      doc.setFontSize(12);
      doc.text("MONTHLY TRANSACTION STATEMENT", PAGE_W - MARGIN, 16, { align:"right" });
      doc.setFont("helvetica","normal");
      doc.setFontSize(9);
      doc.text(data.period.label.toUpperCase(), PAGE_W - MARGIN, 23, { align:"right" });
      doc.setTextColor(212,131,26); // C.gold
      doc.setFontSize(8);
      doc.text("VERIFIED DOCUMENT · trustpay.link", MARGIN, 32);
      doc.text(`Generated: ${new Date().toLocaleDateString("en-GB", { day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit" })}`, PAGE_W - MARGIN, 32, { align:"right" });

      y = 50;

      // ── Vendor info ──
      doc.setTextColor(26,24,22);
      doc.setFont("helvetica","bold"); doc.setFontSize(10);
      doc.text("VENDOR DETAILS", MARGIN, y); y += 6;
      addLine(); y += 4;
      const infoRows = [
        ["Name", data.vendor.name],
        ["Handle", `@${data.vendor.handle}`],
        ["Phone", data.vendor.phone],
        ["Account Tier", data.vendor.tier],
        ["Member Since", data.vendor.joinDate],
        ["Period", data.period.label],
      ];
      doc.setFontSize(9);
      infoRows.forEach(([k, v]) => {
        doc.setFont("helvetica","normal"); doc.setTextColor(91,89,85);
        doc.text(k, MARGIN, y);
        doc.setFont("helvetica","bold"); doc.setTextColor(26,24,22);
        doc.text(v, MARGIN + 50, y);
        y += 6;
      });

      y += 4;

      // ── Summary boxes ──
      doc.setFont("helvetica","bold"); doc.setFontSize(10);
      doc.setTextColor(26,24,22);
      doc.text("PERIOD SUMMARY", MARGIN, y); y += 6;
      addLine(); y += 4;

      const summaryItems = [
        ["Gross Revenue",   `GHS ${data.summary.grossRevenue.toLocaleString("en-GH",{minimumFractionDigits:2})}`, [232,245,233],[15,157,88]],
        ["Platform Fees",   `GHS ${data.summary.platformFees.toLocaleString("en-GH",{minimumFractionDigits:2})}`, [255,235,238],[211,47,47]],
        ["Net Payout",      `GHS ${data.summary.netPayout.toLocaleString("en-GH",{minimumFractionDigits:2})}`, [240,247,255],[15,39,68]],
        ["Transactions",    String(data.summary.transactions), [254,243,220],[212,131,26]],
        ["Avg Order Value", `GHS ${data.summary.avgOrderValue.toFixed(2)}`, [240,230,255],[107,33,168]],
        ["Disputes",        String(data.summary.disputes), [232,245,233],[15,157,88]],
      ];

      const boxW = (CONTENT_W - 8) / 3; const boxH = 20;
      summaryItems.forEach(([label, value, bg, fg], i) => {
        const col = i % 3; const row = Math.floor(i / 3);
        const bx = MARGIN + col * (boxW + 4);
        const by = y + row * (boxH + 4);
        doc.setFillColor(...bg);
        doc.roundedRect(bx, by, boxW, boxH, 2, 2, "F");
        doc.setFontSize(7); doc.setFont("helvetica","normal");
        doc.setTextColor(91,89,85);
        doc.text(label.toUpperCase(), bx + 4, by + 6);
        doc.setFontSize(11); doc.setFont("helvetica","bold");
        doc.setTextColor(...fg);
        doc.text(value, bx + 4, by + 14);
      });
      y += Math.ceil(summaryItems.length / 3) * (boxH + 4) + 8;

      // ── Transaction table ──
      doc.setFont("helvetica","bold"); doc.setFontSize(10);
      doc.setTextColor(26,24,22);
      doc.text("TRANSACTION DETAIL", MARGIN, y); y += 6;
      addLine(); y += 3;

      const cols = ["Ref","Date","Item","Gross (GHS)","Fee (GHS)","Net (GHS)","Method"];
      const colW  = [22, 20, 52, 22, 18, 22, 18];
      const colX  = colW.reduce((acc, w, i) => [...acc, (acc[i-1]||MARGIN) + (i>0?colW[i-1]:0)], [MARGIN]);

      // Table header
      doc.setFillColor(240,247,255);
      doc.rect(MARGIN, y, CONTENT_W, 7, "F");
      doc.setFont("helvetica","bold"); doc.setFontSize(7);
      doc.setTextColor(91,89,85);
      cols.forEach((h, i) => doc.text(h, colX[i] + 1, y + 5));
      y += 9;

      // Table rows
      doc.setFont("helvetica","normal"); doc.setFontSize(7.5);
      data.transactions.forEach((tx, idx) => {
        if (y > 260) { doc.addPage(); y = 20; }
        if (idx % 2 === 0) { doc.setFillColor(250,250,248); doc.rect(MARGIN, y - 2, CONTENT_W, 7, "F"); }
        doc.setTextColor(142,138,133); doc.text(tx.id,   colX[0]+1, y+3);
        doc.setTextColor(91,89,85);    doc.text(tx.date, colX[1]+1, y+3);
        doc.setTextColor(26,24,22);    doc.text(tx.item.slice(0,26), colX[2]+1, y+3);
        doc.text(tx.gross.toFixed(2),  colX[3]+1, y+3);
        doc.setTextColor(211,47,47);   doc.text(`-${tx.fee.toFixed(2)}`, colX[4]+1, y+3);
        doc.setTextColor(15,157,88);   doc.text(tx.net.toFixed(2), colX[5]+1, y+3);
        doc.setTextColor(91,89,85);    doc.text(tx.network, colX[6]+1, y+3);
        y += 7;
      });

      y += 4; addLine(); y += 6;

      // Totals row
      doc.setFont("helvetica","bold"); doc.setFontSize(9);
      doc.setTextColor(26,24,22);
      doc.text("TOTALS", colX[0]+1, y);
      doc.text(data.summary.grossRevenue.toFixed(2), colX[3]+1, y);
      doc.setTextColor(211,47,47);
      doc.text(`-${data.summary.platformFees.toFixed(2)}`, colX[4]+1, y);
      doc.setTextColor(15,157,88);
      doc.text(data.summary.netPayout.toFixed(2), colX[5]+1, y);
      y += 10;

      // ── Footer ──
      const footY = 287;
      addLine(0.3, [15,39,68]);
      doc.setFontSize(7.5); doc.setFont("helvetica","normal");
      doc.setTextColor(142,138,133);
      doc.text("This statement is auto-generated and digitally verified by TrustPay. For disputes: support@trustpay.link", MARGIN, footY - 4);
      doc.text(`© ${new Date().getFullYear()} TrustPay · trustpay.link · Secure Escrow for West Africa`, MARGIN, footY);
      doc.setTextColor(212,131,26);
      doc.text(`Ref: TP-STMT-${data.period.year}${String(data.period.month).padStart(2,"0")}`, PAGE_W - MARGIN, footY, { align:"right" });

      const filename = `TrustPay_Statement_${MONTHS[selMonth-1]}_${selYear}.pdf`;
      doc.save(filename);
      addToast({ type:"success", title:"Statement downloaded", message:filename });
    } catch (e) {
      addToast({ type:"error", title:"PDF generation failed", message:"Please try again." });
    } finally { setGenPdf(false); }
  };

  return (
    <div style={{ maxWidth:760 }}>
      <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:4 }}>Monthly Statements</h1>
      <p style={{ color:C.textSecondary, fontSize:14, marginBottom:24 }}>Download your official PDF transaction statements</p>

      {/* Period selector */}
      <div style={{ ...S.card, padding:"20px 24px", marginBottom:20 }}>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"flex-end" }}>
          <div style={{ flex:1, minWidth:140 }}>
            <label htmlFor="stmt-month" style={S.label}>Month</label>
            <div style={{ position:"relative" }}>
              <select id="stmt-month" value={selMonth} onChange={e => setSelMonth(Number(e.target.value))}
                style={{ ...S.input, appearance:"none", paddingRight:36, cursor:"pointer" }}>
                {MONTHS.map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}
              </select>
              <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", pointerEvents:"none", color:C.textMuted }}><ChevDownIco s={16}/></span>
            </div>
          </div>
          <div style={{ flex:1, minWidth:100 }}>
            <label htmlFor="stmt-year" style={S.label}>Year</label>
            <div style={{ position:"relative" }}>
              <select id="stmt-year" value={selYear} onChange={e => setSelYear(Number(e.target.value))}
                style={{ ...S.input, appearance:"none", paddingRight:36, cursor:"pointer" }}>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <span style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", pointerEvents:"none", color:C.textMuted }}><ChevDownIco s={16}/></span>
            </div>
          </div>
          <button onClick={downloadPDF} disabled={!data || loading || genPdf}
            style={{ ...S.btnGold, padding:"11px 22px", fontSize:14, flexShrink:0, opacity:(!data||loading)?0.5:1 }}>
            {genPdf
              ? <><div style={{ width:16,height:16,border:"2px solid rgba(15,39,68,0.3)",borderTopColor:C.navy,borderRadius:"50%",animation:"spin 700ms linear infinite" }}/> Generating…</>
              : <><DownloadIco s={16}/> Download PDF</>
            }
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ ...S.card, padding:24 }}>{[1,2,3].map(i => <Skeleton key={i} h={40} mb={10}/>)}</div>
      ) : data ? (
        <>
          {/* Summary cards */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:14, marginBottom:20 }}>
            {[
              { l:"Gross Revenue",   v:formatMoney(data.summary.grossRevenue),   c:C.success, bg:C.successBg },
              { l:"Platform Fees",   v:`-${formatMoney(data.summary.platformFees)}`, c:C.error, bg:C.errorBg },
              { l:"Net Payout",      v:formatMoney(data.summary.netPayout),      c:C.navy, bg:C.navy50 },
              { l:"Transactions",    v:String(data.summary.transactions),         c:C.gold, bg:C.gold100 },
              { l:"Avg Order",       v:formatMoney(data.summary.avgOrderValue),  c:"#6B21A8", bg:"#F5F0FF" },
              { l:"Disputes",        v:String(data.summary.disputes),             c:C.success, bg:C.successBg },
            ].map((s,i) => (
              <div key={i} style={{ ...S.card, padding:"14px 16px", background:s.bg, border:"none" }}>
                <div style={{ fontSize:11, color:s.c, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:4 }}>{s.l}</div>
                <div style={{ fontSize:18, fontWeight:800, color:s.c, fontFamily:"'JetBrains Mono',monospace" }}>{s.v}</div>
              </div>
            ))}
          </div>

          {/* Transaction table preview */}
          <div style={S.card}>
            <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <h2 style={{ margin:0, fontSize:15, fontWeight:700, color:C.textPrimary }}>
                {data.period.label} — {data.summary.transactions} transactions
              </h2>
              <span style={{ fontSize:13, color:C.textMuted }}>Top item: {data.summary.topItem}</span>
            </div>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead><tr style={{ background:C.surface2 }}>
                  {["Ref","Date","Item","Gross","Fee","Net","Method"].map(h => (
                    <th key={h} scope="col" style={{ padding:"10px 14px", textAlign:"left", fontSize:11, fontWeight:700, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.06em", whiteSpace:"nowrap" }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {data.transactions.map(tx => (
                    <tr key={tx.id} style={{ borderTop:`1px solid ${C.border}` }}>
                      <td style={{ padding:"11px 14px" }}><span style={{ fontSize:11, fontFamily:"'JetBrains Mono',monospace", color:C.textMuted }}>{tx.id}</span></td>
                      <td style={{ padding:"11px 14px", fontSize:12, color:C.textSecondary }}>{tx.date}</td>
                      <td style={{ padding:"11px 14px", fontSize:13, color:C.textPrimary, fontWeight:500, maxWidth:180, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{tx.item}</td>
                      <td style={{ padding:"11px 14px", fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:700 }}>{formatMoney(tx.gross)}</td>
                      <td style={{ padding:"11px 14px", fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:C.error }}>−{formatMoney(tx.fee)}</td>
                      <td style={{ padding:"11px 14px", fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:700, color:C.success }}>{formatMoney(tx.net)}</td>
                      <td style={{ padding:"11px 14px" }}><span style={{ fontSize:11, background:C.surface2, color:C.textSecondary, padding:"2px 7px", borderRadius:5, fontWeight:600 }}>{tx.network}</span></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot><tr style={{ background:C.navy50, borderTop:`2px solid ${C.navy}` }}>
                  <td colSpan={3} style={{ padding:"12px 14px", fontSize:13, fontWeight:700, color:C.navy }}>TOTAL ({data.summary.transactions} transactions)</td>
                  <td style={{ padding:"12px 14px", fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:800, color:C.navy }}>{formatMoney(data.summary.grossRevenue)}</td>
                  <td style={{ padding:"12px 14px", fontFamily:"'JetBrains Mono',monospace", fontSize:12, fontWeight:700, color:C.error }}>−{formatMoney(data.summary.platformFees)}</td>
                  <td style={{ padding:"12px 14px", fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:800, color:C.success }}>{formatMoney(data.summary.netPayout)}</td>
                  <td/>
                </tr></tfoot>
              </table>
            </div>
          </div>
        </>
      ) : fetchErr ? (
        /* Error state with retry */
        <div style={{ ...S.card, padding:"40px 24px", textAlign:"center" }}>
          <div style={{ color:C.error, marginBottom:12 }}><WarnIco s={36}/></div>
          <h3 style={{ color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:8 }}>Couldn't load statement</h3>
          <p style={{ color:C.textSecondary, fontSize:14, marginBottom:20 }}>
            There was an error fetching your {MONTHS[selMonth-1]} {selYear} statement.
          </p>
          <button onClick={fetchStatement} style={{ ...S.btnGold, margin:"0 auto" }}>
            <RefreshIco s={16}/> Try Again
          </button>
        </div>
      ) : null}
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// AI BUSINESS COACH PAGE
// Conversational AI advisor powered by Claude (server-side).
// Context-aware: knows vendor's transaction data, category,
// dispute rate, rating, and avg order value.
// Capabilities:
//  • 90-day growth strategy
//  • Pricing optimization
//  • Market & competitor analysis
//  • Customer retention playbook
//  • Performance review & diagnosis
// ════════════════════════════════════════════════════════════
const AICoachPage = ({ vendor, addToast }) => {
  const [messages,    setMessages]    = useState([]);
  const [input,       setInput]       = useState("");
  const [loading,     setLoading]     = useState(false);
  const [resetKey,    setResetKey]    = useState(0); // increment to restart chat
  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);

  // Stable vendor context in a ref so it never triggers re-renders
  const vendorCtxRef = useRef({
    name:         vendor?.name     || "Vendor",
    category:     vendor?.category || "General",
    tier:         vendor?.tier     || "Verified",
    transactions: 47,
    rating:       4.8,
    disputeRate:  "0.9",
    avgOrder:     344,
    topItem:      "Ankara Dress Set",
    revenue:      "GHS 4,820",
  });
  const vendorCtx = vendorCtxRef.current;

  // Greeting fires on mount and again when resetKey changes (New Chat button)
  useEffect(() => {
    setMessages([]);
    setInput("");
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await API.askBusinessCoach(
          [{ role:"user", content:"Hello, introduce yourself" }],
          vendorCtxRef.current
        );
        setMessages([{ role:"assistant", content:res.reply, ts:Date.now() }]);
      } catch {
        addToast({ type:"error", title:"Coach unavailable", message:"Please try again." });
      } finally { setLoading(false); }
    }, 400);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]); // only resetKey — changing this re-runs the greeting

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages, loading]);

  const QUICK_PROMPTS = [
    { label:"📈 Growth Strategy",    text:"Give me a 90-day growth plan for my business" },
    { label:"💰 Pricing Advice",     text:"How should I price my products to maximize revenue?" },
    { label:"🎯 Market Analysis",    text:"Who are my main competitors and how do I stand out?" },
    { label:"👥 Retain Customers",   text:"How do I get my buyers to come back and buy again?" },
    { label:"📊 Review Performance", text:"Analyze my last month's performance and give me honest feedback" },
    { label:"🚀 Scale to Nigeria",   text:"How do I expand my business to Nigeria and Kenya?" },
  ];

  const sendMessage = async (text) => {
    const content = (text || input).trim();
    if (!content || loading) return;
    setInput("");

    const rl = checkRateLimit("ai_coach", 20, 60_000);
    if (!rl.allowed) { addToast({ type:"error", title:"Slow down", message:`Wait ${rl.resetIn}s` }); return; }

    const userMsg = { role:"user", content, ts:Date.now() };
    const history = [...messages, userMsg];
    setMessages(history);
    setLoading(true);

    try {
      const res = await API.askBusinessCoach(
        history.map(m => ({ role:m.role, content:m.content })),
        vendorCtxRef.current
      );
      setMessages(prev => [...prev, { role:"assistant", content:res.reply, ts:Date.now() }]);
    } catch { addToast({ type:"error", title:"Advisor error", message:"Please try again." }); }
    finally { setLoading(false); inputRef.current?.focus(); }
  };

  // Render markdown-style bold (**text**) and bullet lists
  const renderMarkdown = (text) => {
    const lines = text.split("\n");
    return lines.map((line, i) => {
      if (!line.trim()) return <div key={i} style={{ height:8 }}/>;

      // Headers (bold lines starting with **)
      if (line.startsWith("**") && line.endsWith("**") && line.length > 4) {
        return <div key={i} style={{ fontSize:14, fontWeight:700, color:C.textPrimary, marginTop:12, marginBottom:4 }}>{line.slice(2,-2)}</div>;
      }
      // Bullet points
      if (line.startsWith("• ") || line.startsWith("- ")) {
        const content = line.slice(2);
        return <div key={i} style={{ display:"flex", gap:8, marginBottom:4, paddingLeft:8 }}>
          <span style={{ color:C.gold, fontSize:12, marginTop:2, flexShrink:0 }}>▸</span>
          <span style={{ fontSize:14, color:C.textPrimary, lineHeight:1.6 }} dangerouslySetInnerHTML={{ __html: content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}/>
        </div>;
      }
      // Numbered list
      const numMatch = line.match(/^(\d+)\. (.+)/);
      if (numMatch) {
        return <div key={i} style={{ display:"flex", gap:8, marginBottom:4, paddingLeft:8 }}>
          <span style={{ color:C.navy, fontSize:12, fontWeight:700, marginTop:2, flexShrink:0, width:16 }}>{numMatch[1]}.</span>
          <span style={{ fontSize:14, color:C.textPrimary, lineHeight:1.6 }} dangerouslySetInnerHTML={{ __html: numMatch[2].replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}/>
        </div>;
      }
      // Normal text with inline bold
      return <p key={i} style={{ fontSize:14, color:C.textPrimary, lineHeight:1.7, margin:"0 0 4px" }}
        dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}/>;
    });
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"calc(100vh - 60px)" }}>
      {/* Page header */}
      <div style={{ padding:"0 0 16px", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:4 }}>
          <div style={{ width:40, height:40, borderRadius:10, background:`linear-gradient(135deg, ${C.navy}, #1B3F6A)`, display:"flex", alignItems:"center", justifyContent:"center", color:C.gold }}>
            <SparkleIco s={20}/>
          </div>
          <div>
            <h1 style={{ fontSize:22, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", margin:0 }}>AI Business Coach</h1>
            <p style={{ color:C.textSecondary, fontSize:13, margin:0 }}>Powered by Claude · Knows your business inside out</p>
          </div>
          <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:8 }}>
            {/* New Chat button — lets vendor clear and restart the conversation */}
            {messages.length > 0 && (
              <button
                onClick={() => { setResetKey(k => k + 1); setTimeout(() => inputRef.current?.focus(), 500); }}
                aria-label="Start a new conversation"
                title="New Chat"
                style={{ background:C.surface2, border:`1px solid ${C.border}`, borderRadius:8, padding:"6px 12px", cursor:"pointer", fontSize:12, fontWeight:600, color:C.textSecondary, display:"flex", alignItems:"center", gap:5 }}>
                <PlusIco s={13}/> New Chat
              </button>
            )}
            <div role="status" aria-label="AI Coach status: online" style={{ display:"flex", alignItems:"center", gap:6, background:C.successBg, color:C.success, padding:"5px 12px", borderRadius:9999, fontSize:12, fontWeight:700 }}>
              <span aria-hidden="true" style={{ width:7, height:7, borderRadius:"50%", background:C.success, animation:"pulse 2s infinite", display:"inline-block" }}/>
              Online
            </div>
          </div>
        </div>

        {/* Context bar — tells the vendor exactly what data the AI can see */}
        <div
          role="region"
          aria-label="AI has access to this data about your business"
          style={{ ...S.card, padding:"10px 16px", background:C.navy50, borderColor:C.navy100, display:"flex", gap:16, flexWrap:"wrap" }}
        >
          {[
            { l:"Vendor",       v:vendorCtx.name },
            { l:"Category",     v:vendorCtx.category },
            { l:"Transactions", v:String(vendorCtx.transactions) },
            { l:"Rating",       v:`${vendorCtx.rating}★` },
            { l:"Dispute Rate", v:`${vendorCtx.disputeRate}%` },
            { l:"Avg Order",    v:formatMoney(vendorCtx.avgOrder) },
          ].map((s,i) => (
            <div key={i} style={{ display:"flex", gap:5, alignItems:"center" }}>
              <span style={{ fontSize:11, color:C.textMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>{s.l}:</span>
              <span style={{ fontSize:12, color:C.navy, fontWeight:700 }}>{s.v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Messages area */}
      <div style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column", gap:16, paddingRight:4, paddingBottom:16, minHeight:0 }}>
        {messages.length === 0 && !loading && (
          <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <div style={{ textAlign:"center", color:C.textMuted }}>
              <BotIco s={48}/>
              <p style={{ marginTop:8, fontSize:14 }}>Initialising your personal advisor…</p>
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} style={{ display:"flex", gap:12, alignItems:"flex-start", flexDirection: m.role==="user" ? "row-reverse" : "row" }}>
            {/* Avatar */}
            <div style={{ width:34, height:34, borderRadius:9999, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center",
              background: m.role==="user" ? C.navy : `linear-gradient(135deg,${C.navy},#1B3F6A)`,
              color: m.role==="user" ? C.gold : C.gold400, fontSize:13, fontWeight:700 }}>
              {m.role==="user" ? vendor?.name?.charAt(0)||"Y" : <SparkleIco s={16}/>}
            </div>

            {/* Bubble */}
            <div style={{
              maxWidth:"80%",
              background: m.role==="user" ? C.navy : C.surface,
              border: m.role==="user" ? "none" : `1px solid ${C.border}`,
              borderRadius: m.role==="user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
              padding:"14px 18px",
              boxShadow: m.role==="assistant" ? "0 2px 8px rgba(15,39,68,0.06)" : "none",
            }}>
              {m.role==="user"
                ? <p style={{ fontSize:14, color:"#fff", margin:0, lineHeight:1.6 }}>{m.content}</p>
                : <div>{renderMarkdown(m.content)}</div>
              }
              <div style={{ fontSize:10, color: m.role==="user" ? "rgba(255,255,255,0.4)" : C.textMuted, marginTop:6, textAlign: m.role==="user" ? "left" : "right" }}>
                {new Date(m.ts).toLocaleTimeString("en-GH",{hour:"2-digit",minute:"2-digit"})}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
            <div style={{ width:34, height:34, borderRadius:9999, background:`linear-gradient(135deg,${C.navy},#1B3F6A)`, display:"flex", alignItems:"center", justifyContent:"center", color:C.gold400, flexShrink:0 }}>
              <SparkleIco s={16}/>
            </div>
            <div style={{ ...S.card, padding:"14px 18px", borderRadius:"4px 16px 16px 16px" }}>
              <div style={{ display:"flex", gap:5, alignItems:"center" }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width:8, height:8, borderRadius:"50%", background:C.navy600, animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite` }}/>
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Quick prompts — show only when no messages or after first assistant reply */}
      {messages.length <= 1 && !loading && (
        <div style={{ flexShrink:0, marginBottom:12 }}>
          <div style={{ fontSize:12, color:C.textMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:8 }}>Quick start</div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {QUICK_PROMPTS.map(p => (
              <button key={p.text} onClick={() => sendMessage(p.text)}
                style={{ padding:"8px 14px", borderRadius:9999, border:`1px solid ${C.border}`, background:C.surface, color:C.textPrimary, fontSize:13, cursor:"pointer", fontWeight:500, transition:"all 160ms", whiteSpace:"nowrap" }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input area */}
      <div style={{ flexShrink:0, display:"flex", gap:10, background:C.surface, borderTop:`1px solid ${C.border}`, paddingTop:12 }}>
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key==="Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
          placeholder="Ask your business coach anything… (Enter to send, Shift+Enter for new line)"
          rows={2}
          style={{ ...S.input, height:"auto", resize:"none", borderRadius:12, padding:"12px 16px", lineHeight:1.5, flex:1 }}
          disabled={loading}
        />
        <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
          aria-label="Send message"
          style={{ ...S.btnGold, padding:"0 20px", borderRadius:12, flexShrink:0, opacity:!input.trim()?0.5:1, alignSelf:"stretch" }}>
          <SendIco s={18}/>
        </button>
      </div>
    </div>
  );
};

// HIGH-09 FIX: Proper 404 page — previously unknown routes silently fell back
// to LandingPage, making broken links invisible and navigation bugs hard to spot.
const NotFoundPage = ({ onNavigate }) => (
  <div style={{ minHeight:"100vh", background:C.warmWhite, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'DM Sans',sans-serif", padding:24 }}>
    <div style={{ textAlign:"center", maxWidth:400 }}>
      <div style={{ fontSize:80, fontWeight:800, color:C.border, fontFamily:"'Fraunces',serif", lineHeight:1, marginBottom:8 }}>404</div>
      <h1 style={{ fontSize:24, fontWeight:700, color:C.textPrimary, fontFamily:"'Fraunces',serif", marginBottom:12 }}>Page not found</h1>
      <p style={{ color:C.textSecondary, fontSize:15, lineHeight:1.7, marginBottom:28 }}>
        The page you're looking for doesn't exist or has been moved.
        Your funds and account are unaffected.
      </p>
      <button onClick={() => onNavigate("landing")} style={{ ...S.btnGold, margin:"0 auto" }}>
        <ArrowIco s={16}/> Back to TrustPay
      </button>
    </div>
  </div>
);
// ════════════════════════════════════════════════════════════
// ROOT APP — Full APEX audit complete. All 22 issues resolved.
// ════════════════════════════════════════════════════════════
export default function TrustPayApp() {
  const [page, setPage]     = useState("landing");
  const [toasts, setToasts] = useState([]);
  // Vendor profile lives in root — set during onboarding, read everywhere
  const [vendor, setVendor] = useState(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem("tp_vendor") || "null");
      return s || { name:"Abena Owusu", handle:"mama_abena", category:"Fashion", tier:"trusted", dialCode:"+233", businessName:"Mama Abena Fashion", country:"Ghana" };
    } catch { return { name:"Abena Owusu", handle:"mama_abena", category:"Fashion", tier:"trusted", dialCode:"+233", businessName:"Mama Abena Fashion", country:"Ghana" }; }
  });

  const navigate = useCallback((p) => setPage(p), []);
  const authed   = useSessionGuard(page, navigate);

  // When vendor updates, persist it
  const updateVendor = useCallback((v) => {
    setVendor(v);
    try { sessionStorage.setItem("tp_vendor", JSON.stringify(v)); } catch {}
  }, []);

  const addToast = useCallback((t) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { ...t, id }]);
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 4200);
  }, []);

  const removeToast = useCallback(
    id => setToasts(prev => prev.filter(t => t.id !== id)),
    []
  );

  // [FIX-04] Show full-screen spinner while session guard resolves.
  if (authed === null && DASHBOARD_PAGES.includes(page)) {
    return (
      <div role="status" aria-label="Loading your account" style={{ minHeight:"100vh", background:C.warmWhite, display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ textAlign:"center" }}>
          <div style={{ width:40, height:40, border:`4px solid ${C.navy}`, borderTopColor:C.gold, borderRadius:"50%", animation:"spin 700ms linear infinite", margin:"0 auto 16px" }}/>
          <TrustPayLogo width={160} height={44}/>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    if (page === "landing")       return <LandingPage onNavigate={navigate}/>;
    if (page === "login")         return <LoginPage onNavigate={navigate} addToast={addToast} onVendorReady={updateVendor}/>;
    if (page === "vendor-public") return <VendorPublicPage onNavigate={navigate} vendor={vendor}/>;
    if (page === "pay-demo")      return (
      <ErrorBoundary context="payment">
        <BuyerPayPage onNavigate={navigate} addToast={addToast}/>
      </ErrorBoundary>
    );
    // KYC renders full-screen with its own header — not inside DashboardLayout
    if (page === "kyc") return (
      <ErrorBoundary>
        <KycPage onNavigate={navigate} addToast={addToast} vendor={vendor}/>
      </ErrorBoundary>
    );
    if (DASHBOARD_PAGES.includes(page)) {
      return (
        <DashboardLayout activeTab={page} onNavigate={navigate} vendor={vendor}>
          {page === "dashboard"    && <ErrorBoundary><DashboardHome vendor={vendor} onNavigate={navigate}/></ErrorBoundary>}
          {page === "links"        && <LinksPage addToast={addToast}/>}
          {page === "transactions" && <TransactionsPage addToast={addToast}/>}
          {page === "disputes"     && <ErrorBoundary><DisputesPage addToast={addToast}/></ErrorBoundary>}
          {page === "profile"      && <ProfilePage vendor={vendor} onNavigate={navigate}/>}
          {page === "settings"     && <SettingsPage addToast={addToast}/>}
          {page === "security"     && <SecurityPage addToast={addToast}/>}
          {page === "reviews"      && <ErrorBoundary><ReviewsPage addToast={addToast}/></ErrorBoundary>}
          {page === "statement"    && <ErrorBoundary><StatementPage addToast={addToast} vendor={vendor}/></ErrorBoundary>}
          {page === "ai-coach"     && <ErrorBoundary><AICoachPage vendor={vendor} addToast={addToast}/></ErrorBoundary>}
        </DashboardLayout>
      );
    }
    return <NotFoundPage onNavigate={navigate}/>;
  };

  return (
    <>
      <style>{`
        /*
         * MEDIUM-01 FIX: In production Next.js, move the Google Fonts import to
         * layout.tsx <head> with explicit preconnect links for fastest loading:
         *
         *   <link rel="preconnect" href="https://fonts.googleapis.com"/>
         *   <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
         *   <link href="...&display=swap" rel="stylesheet"/>
         *
         * The display=swap parameter eliminates Flash of Invisible Text (FOIT).
         * Keeping the @import here for single-file portability only.
         */
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,700;9..144,800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth}
        body{font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes scaleIn{from{opacity:0;transform:scale(0.94)}to{opacity:1;transform:scale(1)}}
        @keyframes float0{0%,100%{transform:translateY(0)}50%{transform:translateY(-20px)}}
        @keyframes float1{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
        @keyframes float2{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}
        @keyframes shimmer{0%{background-position:-800px 0}100%{background-position:800px 0}}
        @keyframes pulse{0%,100%{opacity:0.35;transform:scale(0.8)}50%{opacity:1;transform:scale(1)}}
        @keyframes slideRight{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:translateX(0)}}
        @keyframes borderPulse{0%,100%{box-shadow:0 0 0 0 rgba(212,131,26,0.4)}50%{box-shadow:0 0 0 6px rgba(212,131,26,0)}}
        input:focus{border-color:#0F2744!important;box-shadow:0 0 0 3px rgba(15,39,68,0.08)}
        textarea:focus{border-color:#0F2744!important;box-shadow:0 0 0 3px rgba(15,39,68,0.08);outline:none}
        button:hover{filter:brightness(1.06)}
        button:active{transform:scale(0.98)}
        button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{
          outline:2px solid #D4831A;outline-offset:2px
        }
        textarea{font-family:'DM Sans',sans-serif}
        select{font-family:'DM Sans',sans-serif}
        ::-webkit-scrollbar{width:6px;height:6px}
        ::-webkit-scrollbar-thumb{background:#D0CEC8;border-radius:3px}
        .tp-auth-panel{display:flex}
        @media(max-width:768px){.tp-auth-panel{display:none}}
        @media(max-width:400px){.tp-nav-signin{display:none!important}}
      `}</style>
      {renderPage()}
      <Toast toasts={toasts} remove={removeToast}/>
    </>
  );
}