
"use strict";

/* =========================================
   COMMON FUNCTIONS
========================================= */

const $ = id => document.getElementById(id);

const tick = n =>
  Math.round((n + Number.EPSILON) / 0.05) * 0.05;

const money = n => `₹${n.toFixed(2)}`;


/* =========================================
   TAB SWITCHING
========================================= */

document.querySelectorAll("nav button").forEach(button => {

  button.addEventListener("click", () => {

    document.querySelectorAll("nav button").forEach(b => {
      b.classList.toggle("active", b === button);
    });

    document.querySelectorAll("main > section").forEach(section => {
      section.classList.toggle(
        "active",
        section.id === button.dataset.tab
      );
    });

  });

});


/* =========================================
   3-MIN OHLC CALCULATOR
========================================= */

function calculateOHLC() {

  const O = Number($("ohlcOpen").value);
  const H = Number($("ohlcHigh").value);
  const L = Number($("ohlcLow").value);
  const C = Number($("ohlcClose").value);

  const out = $("ohlcResult");

  const values = [O, H, L, C];

  if (
    values.some(v => !Number.isFinite(v)) ||
    values.some(v => v <= 0)
  ) {
    out.innerHTML = '<span class="red">Please enter all four valid OHLC values.</span>';
    return;
  }

  if (H < L || H < O || H < C || L > O || L > C) {
    out.innerHTML = '<span class="red">Invalid OHLC values. Check High and Low.</span>';
    return;
  }

  // Candle range
  const range = H - L;

  // Floor Pivot Point
  const P = (H + L + C) / 3;

  // Resistance levels
  const R1 = (2 * P) - L;
  const R2 = P + (H - L);
  const R3 = H + (2 * (P - L));

  // Support levels
  const S1 = (2 * P) - H;
  const S2 = P - (H - L);
  const S3 = L - (2 * (H - P));

  // Breakout and breakdown
  const bullishBreakout = H + 1;
  const bearishBreakdown = L - 1;

  // Projected targets
  const bullishTarget = H + range;
  const bearishTarget = L - range;

  out.innerHTML = `

    <div class="signal blue">
      3-Min OHLC Results
    </div>

    <div class="grid">

      <div class="metric">
        <span>Open</span>
        <b>${money(O)}</b>
      </div>

      <div class="metric">
        <span>High</span>
        <b>${money(H)}</b>
      </div>

      <div class="metric">
        <span>Low</span>
        <b>${money(L)}</b>
      </div>

      <div class="metric">
        <span>Close</span>
        <b>${money(C)}</b>
      </div>

      <div class="metric">
        <span>Candle Range</span>
        <b>${money(range)}</b>
      </div>

      <div class="metric">
        <span>Pivot Point</span>
        <b class="blue">${money(P)}</b>
      </div>

    </div>

    <hr>

    <h3>Resistance Levels</h3>

    <div class="grid">

      <div class="metric">
        <span>R1</span>
        <b class="green">${money(R1)}</b>
      </div>

      <div class="metric">
        <span>R2</span>
        <b class="green">${money(R2)}</b>
      </div>

      <div class="metric">
        <span>R3</span>
        <b class="green">${money(R3)}</b>
      </div>

    </div>

    <h3>Support Levels</h3>

    <div class="grid">

      <div class="metric">
        <span>S1</span>
        <b class="red">${money(S1)}</b>
      </div>

      <div class="metric">
        <span>S2</span>
        <b class="red">${money(S2)}</b>
      </div>

      <div class="metric">
        <span>S3</span>
        <b class="red">${money(S3)}</b>
      </div>

    </div>

    <hr>

    <h3>Breakout / Breakdown</h3>

    <div class="grid">

      <div class="metric">
        <span>Bullish Breakout Trigger (High + 1)</span>
        <b class="green">${money(bullishBreakout)}</b>
      </div>

      <div class="metric">
        <span>Bearish Breakdown Trigger (Low − 1)</span>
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
      Entry reference: ${money(P)}<br>
      Stop Loss: ${money(S1)}<br>
      Target 1: ${money(R1)}<br>
      Target 2: ${money(R2)}<br>
      Target 3: ${money(R3)}
    </p>

    <hr>

    <p>
      <b class="red">SELL Reference</b><br>
      Entry reference: ${money(P)}<br>
      Stop Loss: ${money(R1)}<br>
      Target 1: ${money(S1)}<br>
      Target 2: ${money(S2)}<br>
      Target 3: ${money(S3)}
    </p>

  `;
}

$("ohlcCalculate").addEventListener("click", calculateOHLC);

$("ohlcReset").addEventListener("click", () => {

  $("ohlcOpen").value = "";
  $("ohlcHigh").value = "";
  $("ohlcLow").value = "";
  $("ohlcClose").value = "";

  $("ohlcResult").textContent =
    "Enter OHLC values to calculate pivots and breakout levels.";

});


/* =========================================
   THREE STRATEGY RULES
========================================= */

const rules = {

  Directional: {
    Normal: {
      target: 21.9,
      reversal: 15,
      sl: 11.9
    },

    Expiry: {
      target: 31.9,
      reversal: 20,
      sl: 16.9
    }
  },

  Vortex: {
    Normal: {
      target: 21.9,
      reversal: 15,
      sl: 11.9
    },

    Expiry: {
      target: 31.9,
      reversal: 20,
      sl: 11.9
    }
  },

  "12.05": {
    Normal: {
      target: 31.9,
      reversal: 20,
      sl: 11.9
    },

    Expiry: {
      target: 41.9,
      reversal: 25,
      sl: 11.9
    }
  }

};


/* =========================================
   THREE STRATEGY CALCULATOR
========================================= */

function calculateStrategy() {

  const actual = Number($("stActual").value);
  const strategy = $("stStrategy").value;
  const day = $("stDay").value;
  const side = $("stSide").value;

  const out = $("stResult");

  if (!Number.isFinite(actual) || actual <= 0) {
    out.innerHTML =
      '<span class="red">Enter a valid premium.</span>';
    return;
  }

  const r = rules[strategy][day];

  // Calculation base
  const base = actual + 2;

  // Entry
  const entry = actual + 3;

  // Target, SL and reversal
  const target = tick(base * (1 + r.target / 100));

  const stop = tick(base * (1 - r.sl / 100));

  const reversal = tick(base * (1 + r.reversal / 100));

  // 1% level
  const onePercent = tick(base * 0.99);

  // Entry GTT
  const entryTrigger = tick(entry);
  const entryLimit = tick(entryTrigger + 0.50);

  // Stop-loss GTT
  const slTrigger = tick(stop + 0.50);
  const slLimit = tick(slTrigger - 0.50);

  // Target GTT
  const targetTrigger = tick(target - 0.50);
  const targetLimit = tick(targetTrigger - 0.50);

  // 1% GTT
  const oneTrigger = tick(onePercent + 0.50);
  const oneLimit = tick(oneTrigger - 0.50);

  out.innerHTML = `

    <div class="signal blue">
      ${strategy} · ${day} Day · ${side}
    </div>

    <div class="grid">

      <div class="metric">
        <span>Actual Premium</span>
        <b>${money(actual)}</b>
      </div>

      <div class="metric">
        <span>Calculation Base</span>
        <b>${money(base)}</b>
      </div>

      <div class="metric">
        <span>Entry (Actual + ₹3)</span>
        <b>${money(entry)}</b>
      </div>

      <div class="metric">
        <span>Target (+${r.target}%)</span>
        <b class="green">${money(target)}</b>
      </div>

      <div class="metric">
        <span>Reversal (+${r.reversal}%)</span>
        <b class="amber">${money(reversal)}</b>
      </div>

      <div class="metric">
        <span>Stop Loss (−${r.sl}%)</span>
        <b class="red">${money(stop)}</b>
      </div>

      <div class="metric">
        <span>1% Level (−1%)</span>
        <b>${money(onePercent)}</b>
      </div>

    </div>

    <hr>

    <h3>GTT Trigger and Limit</h3>

    <p>
      <b>ENTRY GTT</b><br>
      Trigger: ${money(entryTrigger)}<br>
      Limit: ${money(entryLimit)}
    </p>

    <hr>

    <p>
      <b>STOP LOSS GTT</b><br>
      Trigger: ${money(slTrigger)}<br>
      Limit: ${money(slLimit)}
    </p>

    <hr>

    <p>
      <b>TARGET GTT</b><br>
      Trigger: ${money(targetTrigger)}<br>
      Limit: ${money(targetLimit)}
    </p>

    <hr>

    <p>
      <b>1% LEVEL GTT</b><br>
      Trigger: ${money(oneTrigger)}<br>
      Limit: ${money(oneLimit)}
    </p>

    <hr>

    <p class="small">
      Reversal is only a reference price.
      No GTT is generated for Reversal.
    </p>

    <p class="small">
      All calculated prices are rounded to the nearest ₹0.05.
      Verify broker order rules before placing GTT orders.
    </p>

  `;

}

$("stCalculate").addEventListener("click", calculateStrategy);

$("stActual").addEventListener("keydown", event => {
  if (event.key === "Enter") {
    calculateStrategy();
  }
});
