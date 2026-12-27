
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


/* CE AND PE OHLC PIVOT CALCULATORS */

function calculatePivot(prefix) {
  const O = Number($(prefix + "Open").value);
  const H = Number($(prefix + "High").value);
  const L = Number($(prefix + "Low").value);
  const C = Number($(prefix + "Close").value);

  const out = $(prefix + "Result");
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

  // Pivot calculation
  const pivot = (H + L + C) / 3;

  out.innerHTML = `
    <div class="metric">
      <span>${prefix.toUpperCase()} PIVOT VALUE</span>
      <b class="green" style="font-size:25px;">
        ${money(pivot)}
      </b>
    </div>
  `;
}

// CE Calculate and Reset
$("ceCalculate").addEventListener("click", () => {
  calculatePivot("ce");
});

$("ceReset").addEventListener("click", () => {
  ["ceOpen", "ceHigh", "ceLow", "ceClose"].forEach(id => {
    $(id).value = "";
  });

  $("ceResult").textContent =
    "Enter CE OHLC values to calculate Pivot.";
});

// PE Calculate and Reset
$("peCalculate").addEventListener("click", () => {
  calculatePivot("pe");
});

$("peReset").addEventListener("click", () => {
  ["peOpen", "peHigh", "peLow", "peClose"].forEach(id => {
    $(id).value = "";
  });

  $("peResult").textContent =
    "Enter PE OHLC values to calculate Pivot.";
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

<div class="metric">
  <b>ENTRY BUY GTT</b>
  <p>Trigger:</p>
  <strong style="font-size:25px;font-weight:900;color:#4ade80;">
    ${money(entryTrigger)}
  </strong>
  <p>Limit:</p>
  <strong style="font-size:25px;font-weight:900;color:#60a5fa;">
    ${money(entryLimit)}
  </strong>
</div>

<div class="metric">
  <b>STOP LOSS SELL GTT</b>
  <p>Trigger:</p>
  <strong style="font-size:25px;font-weight:900;color:#4ade80;">
    ${money(slTrigger)}
  </strong>
  <p>Limit:</p>
  <strong style="font-size:25px;font-weight:900;color:#60a5fa;">
    ${money(slLimit)}
  </strong>
</div>

<div class="metric">
  <b>TARGET SELL GTT</b>
  <p>Trigger:</p>
  <strong style="font-size:25px;font-weight:900;color:#4ade80;">
    ${money(targetTrigger)}
  </strong>
  <p>Limit:</p>
  <strong style="font-size:25px;font-weight:900;color:#60a5fa;">
    ${money(targetLimit)}
  </strong>
</div>

<div class="metric">
  <b>1% LEVEL GTT</b>
  <p>Trigger:</p>
  <strong style="font-size:25px;font-weight:900;color:#4ade80;">
    ${money(oneTrigger)}
  </strong>
  <p>Limit:</p>
  <strong style="font-size:25px;font-weight:900;color:#60a5fa;">
    ${money(oneLimit)}
  </strong>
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
