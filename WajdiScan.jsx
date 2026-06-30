import { useState } from "react";

// ── Design Tokens ──────────────────────────────────────────
const C = {
  bg:      "#050b18",
  surface: "#0d1526",
  card:    "#111e35",
  border:  "#1a2d50",
  accent:  "#0ea5e9",
  accentD: "#0369a1",
  danger:  "#f43f5e",
  warn:    "#f59e0b",
  safe:    "#10b981",
  text:    "#e2e8f0",
  muted:   "#64748b",
  subtle:  "#1e3a5f",
};

// ── Helpers ────────────────────────────────────────────────
const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// ── Sub-components ─────────────────────────────────────────
function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 6 }}>
      {/* Shield icon */}
      <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
        <path d="M19 3 L34 9 L34 20 C34 28 27 34 19 36 C11 34 4 28 4 20 L4 9 Z"
          fill={C.accent} fillOpacity="0.15" stroke={C.accent} strokeWidth="1.5"/>
        <path d="M14 19 L17.5 22.5 L24 15" stroke={C.accent} strokeWidth="2.2"
          strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <div>
        <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px", color: C.text }}>
          Wajdi
        </span>
        <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px", color: C.accent }}>
          Scan
        </span>
      </div>
    </div>
  );
}

function RiskBadge({ level }) {
  const map = {
    high:   { label: "خطر عالٍ",       color: C.danger, icon: "🔴" },
    medium: { label: "خطر متوسط",      color: C.warn,   icon: "🟡" },
    low:    { label: "آمن نسبياً",     color: C.safe,   icon: "🟢" },
  };
  const d = map[level] || map.low;
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      background: d.color + "22", border: `1px solid ${d.color}55`,
      borderRadius: 20, padding: "5px 14px", fontSize: 14, color: d.color, fontWeight: 700,
    }}>
      {d.icon} {d.label}
    </div>
  );
}

function BreachCard({ breach }) {
  return (
    <div style={{
      background: C.surface, borderRadius: 10, padding: "12px 14px",
      borderRight: `3px solid ${C.danger}`, marginBottom: 8,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: C.text }}>{breach.name}</span>
        <span style={{ fontSize: 12, color: C.muted, background: C.card, borderRadius: 6, padding: "2px 8px" }}>
          {breach.year}
        </span>
      </div>
      <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 4 }}>
        {breach.dataTypes?.map((t, i) => (
          <span key={i} style={{
            fontSize: 11, background: C.danger + "18", color: C.danger,
            borderRadius: 4, padding: "2px 7px",
          }}>{t}</span>
        ))}
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────
export default function WajdiScan() {
  const [email, setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState("");

  const scan = async () => {
    if (!isValidEmail(email)) { setError("يرجى إدخال بريد إلكتروني صحيح"); return; }
    setError(""); setLoading(true); setResult(null);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: `أنت محرك فحص تسرب بيانات. عند إدخال بريد إلكتروني، أعطِ تقريراً محاكاة واقعياً.
أجب فقط بـ JSON بدون أي نص إضافي أو backticks:
{
  "riskLevel": "low"|"medium"|"high",
  "breachCount": number,
  "breaches": [{"name":string,"year":number,"dataTypes":[string]}],
  "recommendations": [string],
  "summary": string
}
البريد القديم (قبل 2015) له احتمالية أعلى للتسريب. اجعل النتائج منطقية.`,
          messages: [{ role: "user", content: `افحص: ${email}` }],
        }),
      });

      const data = await res.json();
      const text = data.content?.find((b) => b.type === "text")?.text || "";
      const clean = text.replace(/```json|```/g, "").trim();
      setResult(JSON.parse(clean));
    } catch {
      setError("فشل الفحص، حاول مرة أخرى.");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh", background: C.bg, color: C.text,
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: "32px 16px", direction: "rtl",
    }}>
      <div style={{ maxWidth: 480, margin: "0 auto" }}>

        {/* ── Header ── */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Logo />
          <p style={{ color: C.muted, fontSize: 14, marginTop: 6 }}>
            اكتشف إذا كانت بياناتك مسرَّبة على الإنترنت
          </p>
          {/* Decorative line */}
          <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${C.accent}55, transparent)`, margin: "16px 0 0" }} />
        </div>

        {/* ── Input Card ── */}
        <div style={{
          background: C.card, borderRadius: 18, padding: 24,
          border: `1px solid ${C.border}`, marginBottom: 20,
          boxShadow: `0 0 40px ${C.accent}10`,
        }}>
          <label style={{ display: "block", marginBottom: 8, fontSize: 13, color: C.muted }}>
            البريد الإلكتروني
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && scan()}
            placeholder="you@example.com"
            style={{
              width: "100%", padding: "13px 16px", borderRadius: 10,
              background: C.surface, border: `1px solid ${error ? C.danger : C.border}`,
              color: C.text, fontSize: 15, outline: "none",
              boxSizing: "border-box", direction: "ltr", textAlign: "left",
              transition: "border-color 0.2s",
            }}
          />
          {error && (
            <p style={{ color: C.danger, fontSize: 13, margin: "6px 0 0" }}>{error}</p>
          )}

          <button
            onClick={scan}
            disabled={loading}
            style={{
              width: "100%", marginTop: 14, padding: "13px",
              background: loading ? C.subtle : `linear-gradient(135deg, ${C.accent}, ${C.accentD})`,
              color: "#fff", border: "none", borderRadius: 10,
              fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
              letterSpacing: "0.3px", transition: "opacity 0.2s",
            }}
          >
            {loading ? "⏳  جاري الفحص…" : "🔎  فحص الآن"}
          </button>
        </div>

        {/* ── Loading pulse ── */}
        {loading && (
          <p style={{ textAlign: "center", color: C.muted, fontSize: 13, marginBottom: 16 }}>
            يتم البحث في قواعد بيانات التسريبات…
          </p>
        )}

        {/* ── Results ── */}
        {result && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Risk summary */}
            <div style={{
              background: C.card, borderRadius: 16, padding: 20,
              border: `1px solid ${C.border}`, textAlign: "center",
            }}>
              <RiskBadge level={result.riskLevel} />
              <p style={{ fontSize: 13, color: C.muted, margin: "10px 0 0", lineHeight: 1.6 }}>
                {result.summary}
              </p>
              <div style={{
                marginTop: 12, fontSize: 13, color: C.accent,
                background: C.accent + "15", display: "inline-block",
                borderRadius: 20, padding: "4px 14px",
              }}>
                {result.breachCount} تسريب مكتشف
              </div>
            </div>

            {/* Breaches list */}
            {result.breaches?.length > 0 && (
              <div style={{ background: C.card, borderRadius: 16, padding: 20, border: `1px solid ${C.border}` }}>
                <h3 style={{ margin: "0 0 14px", fontSize: 14, color: C.danger }}>
                  🚨 التسريبات المكتشفة
                </h3>
                {result.breaches.map((b, i) => <BreachCard key={i} breach={b} />)}
              </div>
            )}

            {/* Recommendations */}
            {result.recommendations?.length > 0 && (
              <div style={{ background: C.card, borderRadius: 16, padding: 20, border: `1px solid ${C.border}` }}>
                <h3 style={{ margin: "0 0 14px", fontSize: 14, color: C.safe }}>
                  ✅ التوصيات
                </h3>
                {result.recommendations.map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 10, fontSize: 13, color: C.muted, lineHeight: 1.5 }}>
                    <span style={{ color: C.safe, flexShrink: 0, marginTop: 1 }}>›</span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Reset */}
            <button
              onClick={() => { setResult(null); setEmail(""); }}
              style={{
                width: "100%", padding: 11, background: "transparent",
                color: C.muted, border: `1px solid ${C.border}`, borderRadius: 10,
                fontSize: 13, cursor: "pointer",
              }}
            >
              ← فحص بريد آخر
            </button>
          </div>
        )}

        {/* ── Footer ── */}
        <p style={{ textAlign: "center", fontSize: 11, color: C.muted, marginTop: 28, opacity: 0.6 }}>
          WajdiScan v1.0 · للتوعية فقط · النتائج محاكاة بالذكاء الاصطناعي
        </p>
      </div>
    </div>
  );
}
