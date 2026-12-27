
"use strict";

/* COMMON FUNCTIONS */
const $ = id => document.getElementById(id);

const tick = n =>
  Math.round((n + Number.EPSILON) / 0.05) * 0.05;

const money = n => `₹${n.toFixed(2)}`;

/* TAB SWITCHING */
document.querySelectorAll("nav button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("nav button").forEach(b =>
      b.classList.toggle("active", b === button)
    );

    document.querySelectorAll("main > section").forEach(section => {
      section.classList.toggle(
        "active",
        section.id === button.dataset.tab
      );
    });
  });
});

/* 3-MIN OHLC CALCULATOR */
function calculateOHLC() {
  const O = Number($("ohlcOpen").value);
  const H = Number($("ohlcHigh").value);
  const L = Number($("ohlcLow").value);
  const C = Number($("ohlcClose").value);
  const out = $("ohlcResult");

  const values = [O, H, L, C];

  if (values.some(v => !Number.isFinite(v) || v <= 0)) {
    out.innerHTML =
      '<span class="red">Please enter all four valid OHLC values.</span>';
    return;
  }

  if (H < L || H < O || H < C || L > O || L > C) {
    out.innerHTML =
      '<span class="red">Invalid OHLC values. Check High and Low.</span>';
    return;
  }

  const range = H - L;
  const P = (H + L + C) / 3;

  const R1 = 2 * P - L;
  const R2 = P + (H - L);
  const R3 = H + 2 * (P - L);

  const S1 = 2 * P - H;
  const S2 = P - (H - L);
  const S3 = L - 2 * (H - P);

  const bullishBreakout = H + 1;
  const bearishBreakdown = L - 1;

  const bullishTarget = H + range;
  const bearishTarget = L - range;

  out.innerHTML = `
    <div class="signal blue">3-Min OHLC Results</div>

    <div class="grid">
      ${[
        ["Open", O],
        ["High", H],
        ["Low", L],
        ["Close", C],
        ["Candle Range", range],
        ["Pivot Point", P]
      ].map(([name, value]) => `
        <div class="metric">
          <span>${name}</span>
          <b>${money(value)}</b>
        </div>
      `).join("")}
    </div>

    <hr>
    <h3>Resistance Levels</h3>
    <div class="grid">
      ${[["R1",R1],["R2",R2],["R3",R3]].map(([n,v]) => `
        <div class="metric">
          <span>${n}</span>
          <b class="green">${money(v)}</b>
        </div>
      `).join("")}
    </div>

    <h3>Support Levels</h3>
    <div class="grid">
      ${[["S1",S1],["S2",S2],["S3",S3]].map(([n,v]) => `
        <div class="metric">
          <span>${n}</span>
          <b class="red">${money(v)}</b>
        </div>
      `).join("")}
    </div>

    <hr>
    <h3>Breakout / Breakdown</h3>
    <div class="grid">
      <div class="metric">
        <span>Bullish Breakout Trigger</span>
        <b class="green">${money(bullishBreakout)}</b>
      </div>
      <div class="metric">
        <span>Bearish Breakdown Trigger</span>
        <b class="red">${money(bearishBreakdown)}</b>
      </div>
      <div class="metric">
        <span>Bullish Projected Target</span>
        <b class="green">${money(bullishTarget)}</b>
      </div>
      <div class="metric">
        <span>Bearish Projected Target</span>
        <b class="red">${money(bearishTarget)}</b>
      </div>
    </div>

    <hr>
    <h3>Trade Reference</h3>
    <p>
      <b class="green">BUY Reference</b><br>
      Entry: ${money(P)}<br>
      SL: ${money(S1)}<br>
      Target 1: ${money(R1)}<br>
      Target 2: ${money(R2)}<br>
      Target 3: ${money(R3)}
    </p>

    <hr>
    <p>
      <b class="red">SELL Reference</b><br>
      Entry: ${money(P)}<br>
      SL: ${money(R1)}<br>
      Target 1: ${money(S1)}<br>
      Target 2: ${money(S2)}<br>
      Target 3: ${money(S3)}
    </p>
  `;
}

$("ohlcCalculate").addEventListener("click", calculateOHLC);

$("ohlcReset").addEventListener("click", () => {
  ["ohlcOpen","ohlcHigh","ohlcLow","ohlcClose"].forEach(id => {
    $(id).value = "";
  });

  $("ohlcResult").textContent =
    "Enter OHLC values to calculate pivots and breakout levels.";
});

/* THREE STRATEGY RULES */
const rules = {
  Directional: {
    Normal: {target:21.9,reversal:15,sl:11.9},
    Expiry: {target:31.9,reversal:20,sl:16.9}
  },
  Vortex: {
    Normal: {target:21.9,reversal:15,sl:11.9},
    Expiry: {target:31.9,reversal:20,sl:11.9}
  },
  "12.05": {
    Normal: {target:31.9,reversal:20,sl:11.9},
    Expiry: {target:41.9,reversal:25,sl:11.9}
  }
};

/* THREE STRATEGY CALCULATOR */
function calculateStrategy() {
  const actual = Number($("stActual").value);
  const strategy = $("stStrategy").value;
  const day = $("stDay").value;
  // const side = $("stSide").value;
  const out = $("stResult");

  if (!Number.isFinite(actual) || actual <= 0) {
    out.innerHTML =
      '<span class="red">Enter a valid premium.</span>';
    return;
  }

  const r = rules[strategy][day];

  // Existing calculation rules
  const base = actual + 2;
  const entry = actual + 3;

  const target = tick(base * (1 + r.target / 100));
  const stop = tick(base * (1 - r.sl / 100));
  const reversal = tick(base * (1 + r.reversal / 100));
  const onePercent = tick(base * 0.99);

  // ENTRY BUY GTT
  const entryTrigger = tick(entry);
  const entryLimit = tick(entryTrigger + 0.50);

  // SL SELL GTT
  const slTrigger = tick(stop);
  const slLimit = tick(slTrigger - 0.50);

  // TARGET SELL GTT
  const targetTrigger = tick(target - 0.50);
  const targetLimit = tick(target);

// Updated 1% Reversal GTT
const oneTrigger = tick(onePercent);
const oneLimit = tick(oneTrigger - 0.50);
  out.innerHTML = `
    <div class="signal blue">
${strategy} · ${day} Day    </div>

    <div class="metric" style="margin-bottom:12px;">
      <h3>ENTRY</h3>
      <span>Actual + ₹3</span>
      <b class="green">${money(entry)}</b>
    </div>

    <div class="metric" style="margin-bottom:12px;">
      <h3>SL &amp; TARGET</h3>
      <div class="grid">
        <div>
          <span>Stop Loss (−${r.sl}%)</span>
          <b class="red">${money(stop)}</b>
        </div>
        <div>
          <span>Target (+${r.target}%)</span>
          <b class="green">${money(target)}</b>
        </div>
      </div>
    </div>

    <div class="metric" style="margin-bottom:12px;">
      <h3>REVERSAL &amp; REFERENCE LEVELS</h3>
      <div class="grid">
        <div>
          <span>Reversal (+${r.reversal}%)</span>
          <b class="amber">${money(reversal)}</b>
        </div>
        <div>
          <span>1% SL Level (−1%)</span>
          <b>${money(onePercent)}</b>
        </div>
      </div>
    </div>

    <hr>
<h3>GTT TRIGGER &amp; LIMIT</h3>

<style>
  .gtt-value {
    font-size: 21px;
    font-weight: 800;
    color: #ffffff;
  }

  .gtt-trigger {
    color: #4ade80;
  }

  .gtt-limit {
    color: #60a5fa;
  }
</style>

<div class="metric">
  <b>ENTRY BUY GTT</b>
  <p>Trigger: <span class="gtt-value gtt-trigger">${money(entryTrigger)}</span></p>
  <p>Limit: <span class="gtt-value gtt-limit">${money(entryLimit)}</span></p>
</div>

<div class="metric">
  <b>STOP LOSS SELL GTT</b>
  <p>Trigger: <span class="gtt-value gtt-trigger">${money(slTrigger)}</span></p>
  <p>Limit: <span class="gtt-value gtt-limit">${money(slLimit)}</span></p>
</div>

<div class="metric">
  <b>TARGET SELL GTT</b>
  <p>Trigger: <span class="gtt-value gtt-trigger">${money(targetTrigger)}</span></p>
  <p>Limit: <span class="gtt-value gtt-limit">${money(targetLimit)}</span></p>
</div>

<div class="metric">
  <b>1% LEVEL GTT</b>
  <p>Trigger: <span class="gtt-value gtt-trigger">${money(oneTrigger)}</span></p>
  <p>Limit: <span class="gtt-value gtt-limit">${money(oneLimit)}</span></p>
</div>
    <p class="small">
      Reversal is a reference price only.
      No GTT is generated for Reversal.
    </p>

    <p class="small">
      Prices are rounded to the nearest ₹0.05.
      Verify broker order rules before placing GTT orders.
    </p>
  `;
}

$("stCalculate").addEventListener("click", calculateStrategy);

$("stActual").addEventListener("keydown", event => {
  if (event.key === "Enter") calculateStrategy();
});
