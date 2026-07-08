import { useState, useMemo } from "react";

// ---- Content model -------------------------------------------------------

const CATEGORIES = [
  {
    id: "operating",
    label: "Operating",
    letter: "O",
    accent: "#0EA472",
    tint: "#E7F8F1",
    tintStrong: "#D2F2E4",
    note: "The residual category — everything not classified as investing, financing, tax, or discontinued.",
    subtotalLabel: "Operating profit / (loss)",
  },
  {
    id: "investing",
    label: "Investing",
    letter: "I",
    accent: "#2F7BE0",
    tint: "#EAF3FE",
    tintStrong: "#D6E9FD",
    note: "Returns from assets held separately from an entity's main business, e.g. investments, associates.",
    subtotalLabel: "Profit before financing and income taxes",
  },
  {
    id: "financing",
    label: "Financing",
    letter: "F",
    accent: "#E28A0D",
    tint: "#FDF3E5",
    tintStrong: "#FBE7CB",
    note: "Effects of raising capital: interest and other costs of financing liabilities.",
    subtotalLabel: "Profit before tax",
  },
  {
    id: "tax",
    label: "Income taxes",
    letter: "T",
    accent: "#8B5CD6",
    tint: "#F3EEFD",
    tintStrong: "#E6DBFB",
    note: "Income tax expense or benefit, shown as its own required category under IFRS 18.",
    subtotalLabel: "Profit for the period from continuing operations",
  },
  {
    id: "discontinued",
    label: "Discontinued operations",
    letter: "D",
    accent: "#E5406F",
    tint: "#FDECF1",
    tintStrong: "#FBD9E3",
    note: "Results of operations classified as held for sale / discontinued, kept separate from continuing operations.",
    subtotalLabel: "Profit or loss for the period",
  },
];

const ITEMS = [
  { id: "rev", label: "Net sales / Revenue", cat: "operating", amount: 125000 },
  { id: "cogs", label: "Cost of revenue", cat: "operating", amount: -68000 },
  { id: "sga", label: "Selling, general & administrative expenses", cat: "operating", amount: -22000 },
  { id: "rnd", label: "Research & development expenses", cat: "operating", amount: -9000 },
  { id: "restr", label: "Restructuring charges", cat: "operating", amount: -1500 },
  { id: "impair", label: "Impairment charges", cat: "operating", amount: -800 },
  { id: "otherop", label: "Other operating expense, net", cat: "operating", amount: -600 },
  { id: "intinc", label: "Interest income", cat: "investing", amount: 900 },
  { id: "equity", label: "Equity in earnings of unconsolidated affiliates", cat: "investing", amount: 1200 },
  { id: "gainsale", label: "Gain on sale of investments", cat: "investing", amount: 400 },
  { id: "intexp", label: "Interest expense", cat: "financing", amount: -3200 },
  { id: "fx", label: "Foreign currency transaction gain/(loss)", cat: "financing", amount: -350 },
  { id: "taxexp", label: "Income tax expense", cat: "tax", amount: -6800 },
  { id: "disc", label: "Income/(loss) from discontinued operations, net of tax", cat: "discontinued", amount: -1100 },
];

const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const catMeta = (id) => CATEGORIES.find((c) => c.id === id);

const OPEX_IDS = ["sga", "rnd", "restr", "impair", "otherop"];
const OTHER_IDS = ["intinc", "equity", "gainsale", "intexp", "fx"];

function fmt(n) {
  const abs = Math.abs(Math.round(n));
  const s = abs.toLocaleString("en-US");
  return n < 0 ? `(${s})` : s;
}
const posColor = "#0E8F5C";
const negColor = "#D8455F";
function amtColor(n) {
  return n < 0 ? negColor : n > 0 ? posColor : "#8C8577";
}

export default function App() {
  const [placed, setPlaced] = useState({});
  const [amounts, setAmounts] = useState(() => Object.fromEntries(ITEMS.map((i) => [i.id, i.amount])));

  const isLeft = (id) => !placed[id];
  const leftAmt = (id) => (isLeft(id) ? Number(amounts[id]) || 0 : 0);

  const grouped = useMemo(() => {
    const g = {};
    CATEGORIES.forEach((c) => (g[c.id] = []));
    ITEMS.forEach((i) => {
      if (placed[i.id]) g[i.cat].push(i);
    });
    return g;
  }, [placed]);

  const revenueAmt = leftAmt("rev");
  const cogsAmt = leftAmt("cogs");
  const grossProfit = revenueAmt + cogsAmt;
  const totalOpex = OPEX_IDS.reduce((s, id) => s + leftAmt(id), 0);
  const incomeFromOps = grossProfit + totalOpex;
  const totalOther = OTHER_IDS.reduce((s, id) => s + leftAmt(id), 0);
  const incomeBeforeTax = incomeFromOps + totalOther;
  const taxAmt = leftAmt("taxexp");
  const incomeContinuing = incomeBeforeTax + taxAmt;
  const discAmt = leftAmt("disc");
  const netIncome = incomeContinuing + discAmt;

  const catSum = (id) => grouped[id].reduce((s, i) => s + (Number(amounts[i.id]) || 0), 0);
  const sums = CATEGORIES.map((c) => catSum(c.id));
  const running = [];
  sums.reduce((acc, s, idx) => {
    const next = acc + s;
    running[idx] = next;
    return next;
  }, 0);

  const placedCount = ITEMS.filter((i) => placed[i.id]).length;
  const pct = Math.round((placedCount / ITEMS.length) * 100);
  const allDone = placedCount === ITEMS.length;

  const moveRight = (id) => setPlaced((p) => ({ ...p, [id]: true }));
  const moveLeft = (id) =>
    setPlaced((p) => {
      const next = { ...p };
      delete next[id];
      return next;
    });
  const reset = () => setPlaced({});
  const setAmount = (id, val) => setAmounts((a) => ({ ...a, [id]: val }));

  return (
    <div
      style={{
        fontFamily: "'Inter', ui-sans-serif, system-ui",
        background: "linear-gradient(180deg, #FBF9F4 0%, #F7F5EE 100%)",
        color: "#1B2430",
        minHeight: "100vh",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,500;8..60,600;8..60,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
        * { box-sizing: border-box; }
        .row { transition: transform .14s ease, box-shadow .14s ease, border-color .14s ease; }
        .row:hover { transform: translateY(-2px) scale(1.005); box-shadow: 0 8px 20px rgba(27,36,48,0.10); }
        .row:active { transform: translateY(0) scale(0.995); }
        .row:focus-visible { outline: 2px solid #1B2430; outline-offset: 2px; }
        .placed-item { animation: land .3s cubic-bezier(.2,.8,.3,1); }
        @keyframes land { from { opacity: 0; transform: translateX(14px) scale(.98); } to { opacity: 1; transform: translateX(0) scale(1); } }
        @keyframes pop { 0% { transform: scale(.9); opacity: 0; } 60% { transform: scale(1.03); } 100% { transform: scale(1); opacity: 1; } }
        .celebrate { animation: pop .4s ease; }
        .amt-input {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px;
          font-weight: 600;
          width: 92px;
          text-align: right;
          border: 1px solid transparent;
          border-radius: 6px;
          background: transparent;
          padding: 3px 6px;
        }
        .amt-input:hover, .amt-input:focus { border-color: #D8D4C9; background: #fff; }
        .amt-input:focus { outline: none; box-shadow: 0 0 0 3px rgba(47,123,224,0.15); }
        .reset-btn { transition: background .15s ease, color .15s ease, border-color .15s ease; }
        .reset-btn:hover { background: #1B2430; color: #fff; border-color: #1B2430; }
        .badge { transition: transform .12s ease; }
        .row:hover .badge { transform: scale(1.12); }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-thumb { background: #D8D4C9; border-radius: 4px; }
      `}</style>

      {/* Header */}
      <header style={{ padding: "40px 32px 20px", maxWidth: 1220, margin: "0 auto" }}>
        <div
          style={{
            display: "inline-block",
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 12,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "#fff",
            background: "linear-gradient(90deg, #0EA472, #2F7BE0)",
            padding: "5px 12px",
            borderRadius: 999,
            marginBottom: 14,
          }}
        >
          US GAAP → IFRS 18
        </div>
        <h1
          style={{
            fontFamily: "'Source Serif 4', serif",
            fontWeight: 700,
            fontSize: "clamp(26px, 3.4vw, 38px)",
            margin: 0,
            lineHeight: 1.15,
          }}
        >
          Reclassify the statement of operations
        </h1>
        <p style={{ maxWidth: 680, color: "#5B6B7A", fontSize: 15, lineHeight: 1.55, marginTop: 12 }}>
          Click a line item to move it into its IFRS&nbsp;18 category. Click it again on the right
          to send it back. Both sides recompute live as you go.
        </p>

        {/* legend */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
          {CATEGORIES.map((c) => (
            <div
              key={c.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: c.tint,
                border: `1px solid ${c.accent}33`,
                borderRadius: 999,
                padding: "4px 10px 4px 4px",
              }}
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: c.accent,
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'IBM Plex Mono', monospace",
                }}
              >
                {c.letter}
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: "#1B2430" }}>{c.label}</span>
            </div>
          ))}
        </div>

        {/* progress + reset */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 160, height: 8, background: "#EAE6DA", borderRadius: 999, overflow: "hidden" }}>
              <div
                style={{
                  width: `${pct}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #0EA472, #2F7BE0)",
                  borderRadius: 999,
                  transition: "width .3s ease",
                }}
              />
            </div>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, fontWeight: 600 }}>
              {placedCount}/{ITEMS.length} classified
            </span>
          </div>
          <button
            onClick={reset}
            className="reset-btn"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 13,
              background: "none",
              border: "1px solid #C9C4B6",
              borderRadius: 999,
              padding: "6px 14px",
              cursor: "pointer",
              color: "#5B6B7A",
            }}
          >
            Reset classification
          </button>
          <div style={{ fontSize: 12.5, color: "#8C8577", fontStyle: "italic" }}>
            Figures in $ thousands — illustrative, fully editable
          </div>
        </div>

        {allDone && (
          <div
            className="celebrate"
            style={{
              marginTop: 18,
              padding: "12px 16px",
              borderRadius: 10,
              background: "linear-gradient(90deg, #E7F8F1, #EAF3FE)",
              border: "1px solid #0EA47244",
              fontSize: 14,
              fontWeight: 600,
              color: "#0E8F5C",
            }}
          >
            All 14 line items reclassified — the IFRS 18 statement on the right is complete.
          </div>
        )}
      </header>

      {/* Two-column ledger */}
      <div
        style={{
          maxWidth: 1220,
          margin: "0 auto",
          padding: "8px 32px 64px",
          display: "grid",
          gridTemplateColumns: "1.05fr 1px 1.3fr",
          gap: 0,
          alignItems: "start",
        }}
      >
        {/* LEFT: US GAAP */}
        <div style={{ paddingRight: 28 }}>
          <ColumnHeader eyebrow="Column 1" title="Statement of Operations" sub="US GAAP" color="#0EA472" />

          <div style={{ marginTop: 18 }}>
            <SectionLabel text="Revenue" />
            <ItemRow item={ITEM.rev} visible={isLeft("rev")} amounts={amounts} setAmount={setAmount} onClick={moveRight} />

            <SectionLabel text="Cost of revenue" />
            <ItemRow item={ITEM.cogs} visible={isLeft("cogs")} amounts={amounts} setAmount={setAmount} onClick={moveRight} />
            <SubtotalLine label="Gross profit" value={grossProfit} />

            <SectionLabel text="Operating expenses" />
            {OPEX_IDS.map((id) => (
              <ItemRow key={id} item={ITEM[id]} visible={isLeft(id)} amounts={amounts} setAmount={setAmount} onClick={moveRight} />
            ))}
            <SubtotalLine label="Total operating expenses" value={totalOpex} />
            <SubtotalLine label="Income from operations" value={incomeFromOps} emphasize />

            <SectionLabel text="Other income (expense)" />
            {OTHER_IDS.map((id) => (
              <ItemRow key={id} item={ITEM[id]} visible={isLeft(id)} amounts={amounts} setAmount={setAmount} onClick={moveRight} />
            ))}
            <SubtotalLine label="Total other income (expense), net" value={totalOther} />
            <SubtotalLine label="Income before income taxes" value={incomeBeforeTax} emphasize />

            <SectionLabel text="Income tax" />
            <ItemRow item={ITEM.taxexp} visible={isLeft("taxexp")} amounts={amounts} setAmount={setAmount} onClick={moveRight} />
            <SubtotalLine label="Income from continuing operations" value={incomeContinuing} emphasize />

            <SectionLabel text="Discontinued operations" />
            <ItemRow item={ITEM.disc} visible={isLeft("disc")} amounts={amounts} setAmount={setAmount} onClick={moveRight} />
            <SubtotalLine label="Net income" value={netIncome} final />
          </div>
        </div>

        {/* Spine */}
        <div
          style={{
            background: "repeating-linear-gradient(to bottom, #DAD5C8 0, #DAD5C8 6px, transparent 6px, transparent 14px)",
            height: "100%",
            minHeight: 640,
            justifySelf: "center",
          }}
        />

        {/* RIGHT: IFRS 18 */}
        <div style={{ paddingLeft: 28 }}>
          <ColumnHeader eyebrow="Column 2" title="Statement of Financial Performance" sub="IFRS 18" color="#2F7BE0" />
          <div style={{ display: "flex", flexDirection: "column", gap: 0, marginTop: 18 }}>
            {CATEGORIES.map((cat, idx) => (
              <div key={cat.id} style={{ marginBottom: 14 }}>
                <CategorySlot cat={cat} items={grouped[cat.id]} amounts={amounts} setAmount={setAmount} onItemClick={moveLeft} />
                <SubtotalLine
                  label={cat.subtotalLabel}
                  value={running[idx]}
                  final={idx === CATEGORIES.length - 1}
                  emphasize={idx !== CATEGORIES.length - 1}
                  dim={!(grouped[cat.id].length > 0 || (idx > 0 && running[idx - 1] !== 0))}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ColumnHeader({ eyebrow, title, sub, color }) {
  return (
    <div>
      <div
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color,
          fontWeight: 700,
        }}
      >
        {eyebrow}
      </div>
      <h2 style={{ fontFamily: "'Source Serif 4', serif", fontWeight: 700, fontSize: 21, margin: "4px 0 2px" }}>
        {title}
      </h2>
      <div style={{ fontSize: 13, color: "#8C8577" }}>{sub}</div>
    </div>
  );
}

function SectionLabel({ text }) {
  return (
    <div
      style={{
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 11,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "#A8A192",
        marginTop: 16,
        marginBottom: 6,
      }}
    >
      {text}
    </div>
  );
}

function CategoryBadge({ cat }) {
  return (
    <span
      className="badge"
      style={{
        flexShrink: 0,
        width: 22,
        height: 22,
        borderRadius: "50%",
        background: cat.accent,
        color: "#fff",
        fontSize: 11,
        fontWeight: 700,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'IBM Plex Mono', monospace",
      }}
    >
      {cat.letter}
    </span>
  );
}

function ItemRow({ item, visible, amounts, setAmount, onClick }) {
  if (!visible) return null;
  const m = catMeta(item.cat);
  const val = Number(amounts[item.id]) || 0;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick(item.id)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick(item.id)}
      className="row"
      style={{
        cursor: "pointer",
        background: "#fff",
        border: `1px solid ${m.accent}2A`,
        borderLeft: `4px solid ${m.accent}`,
        borderRadius: 10,
        padding: "10px 12px",
        fontSize: 14.5,
        color: "#1B2430",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        width: "100%",
        marginBottom: 7,
        boxShadow: "0 1px 3px rgba(27,36,48,0.04)",
      }}
    >
      <CategoryBadge cat={m} />
      <span style={{ flex: 1 }}>{item.label}</span>
      <input
        className="amt-input"
        type="number"
        value={amounts[item.id]}
        onChange={(e) => setAmount(item.id, e.target.value === "" ? 0 : Number(e.target.value))}
        onClick={(e) => e.stopPropagation()}
        onFocus={(e) => e.stopPropagation()}
        style={{ color: amtColor(val) }}
      />
      <span style={{ fontSize: 17, color: m.accent, fontWeight: 700 }}>→</span>
    </div>
  );
}

function CategorySlot({ cat, items, amounts, setAmount, onItemClick }) {
  const empty = items.length === 0;
  return (
    <div
      style={{
        border: `1px solid ${empty ? "#E6E2D6" : cat.accent + "40"}`,
        borderTop: `4px solid ${cat.accent}`,
        borderRadius: 12,
        background: empty ? "#FCFBF8" : cat.tint,
        padding: "12px 14px 14px",
        minHeight: 68,
        boxShadow: empty ? "none" : "0 2px 10px rgba(27,36,48,0.05)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <CategoryBadge cat={cat} />
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 12.5,
              fontWeight: 700,
              color: cat.accent,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            {cat.label}
          </span>
        </div>
        <span
          style={{
            fontSize: 11,
            color: cat.accent,
            fontWeight: 700,
            background: cat.tintStrong,
            borderRadius: 999,
            padding: "2px 8px",
          }}
        >
          {items.length}
        </span>
      </div>
      <div style={{ fontSize: 12, color: "#8C8577", marginTop: 5, lineHeight: 1.4 }}>{cat.note}</div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
        {items.map((item) => {
          const val = Number(amounts[item.id]) || 0;
          return (
            <div
              key={item.id}
              className="placed-item row"
              role="button"
              tabIndex={0}
              onClick={() => onItemClick(item.id)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onItemClick(item.id)}
              style={{
                cursor: "pointer",
                background: "#fff",
                border: "1px solid #E6E2D6",
                borderRadius: 8,
                padding: "9px 10px",
                fontSize: 14,
                color: "#1B2430",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                boxShadow: "0 1px 3px rgba(27,36,48,0.04)",
              }}
            >
              <span style={{ flex: 1 }}>{item.label}</span>
              <input
                className="amt-input"
                type="number"
                value={amounts[item.id]}
                onChange={(e) => setAmount(item.id, e.target.value === "" ? 0 : Number(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                style={{ color: amtColor(val) }}
              />
              <span style={{ fontSize: 15, color: cat.accent, fontWeight: 700 }}>×</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SubtotalLine({ label, value, emphasize, final: isFinal, dim }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "8px 6px",
        marginTop: 2,
        marginBottom: isFinal ? 0 : 4,
        borderTop: "1px solid #D8D4C9",
        borderBottom: isFinal ? "3px double #1B2430" : "none",
        opacity: dim ? 0.4 : 1,
      }}
    >
      <span
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontStyle: emphasize || isFinal ? "italic" : "normal",
          fontSize: isFinal ? 15 : 13.5,
          fontWeight: isFinal ? 700 : emphasize ? 600 : 500,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: isFinal ? 15 : 13.5,
          fontWeight: isFinal || emphasize ? 700 : 500,
          color: amtColor(value),
        }}
      >
        {fmt(value)}
      </span>
    </div>
  );
}
