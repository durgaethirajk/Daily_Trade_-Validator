
/* Three-strategy calculator for Daily Trade Validator */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const rules = {
    Directional: {
      Normal: { target: 21.9, reversal: 15, sl: 11.9 },
      Expiry: { target: 31.9, reversal: 20, sl: 16.9 }
    },
    Vortex: {
      Normal: { target: 21.9, reversal: 15, sl: 11.9 },
      Expiry: { target: 31.9, reversal: 20, sl: 11.9 }
    },
    "12.05": {
      Normal: { target: 31.9, reversal: 20, sl: 11.9 },
      Expiry: { target: 41.9, reversal: 25, sl: 11.9 }
    }
  };

  const tick = n =>
    Math.round((n + Number.EPSILON) / 0.05) * 0.05;

  const money = n => `₹${n.toFixed(2)}`;

  function addCalculator() {
    const nav = document.querySelector("nav");
    const anchor = $("journal");

    if (!nav || !anchor || $("strategies")) return;

    const tab = document.createElement("button");
    tab.type = "button";
    tab.dataset.tab = "strategies";
    tab.textContent = "3 Strategies";
    nav.appendChild(tab);

    const section = document.createElement("section");
    section.id = "strategies";

    section.innerHTML = `
      <div class="card">
        <h2>Three Strategy Calculator</h2>
        <p class="small">
          Directional · Vortex · 12.05
        </p>

        <div class="grid">
          <div class="field">
            <label>Strategy</label>
            <select id="stStrategy">
              <option>Directional</option>
              <option>Vortex</option>
              <option>12.05</option>
            </select>
          </div>

          <div class="field">
            <label>Day Type</label>
            <select id="stDay">
              <option>Normal</option>
              <option>Expiry</option>
            </select>
          </div>

          <div class="field">
            <label>Option Side</label>
            <select id="stSide">
              <option>CE</option>
              <option>PE</option>
            </select>
          </div>

          <div class="field">
            <label>Actual Premium ₹</label>
            <input
              id="stActual"
              type="number"
              min="0"
              step="0.05"
              placeholder="Enter actual premium"
            >
          </div>
        </div>

        <button class="btn" id="stCalculate" type="button">
          Calculate
        </button>

        <div id="stResult" class="result" aria-live="polite">
          Enter actual premium to calculate.
        </div>
      </div>
    `;

    anchor.insertAdjacentElement("afterend", section);

    nav.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        nav.querySelectorAll("button").forEach(b =>
          b.classList.toggle("active", b === button)
        );

        document.querySelectorAll("body > section").forEach(s => {
          s.classList.toggle("active", s.id === button.dataset.tab);
        });
      });
    });

    $("stCalculate").addEventListener("click", calculate);

    $("stActual").addEventListener("keydown", event => {
      if (event.key === "Enter") calculate();
    });
  }

  function calculate() {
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

    // 1% level: 1% below calculation base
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
          <span class="small">Actual Premium</span>
          <b>${money(actual)}</b>
        </div>

        <div class="metric">
          <span class="small">Calculation Base</span>
          <b>${money(base)}</b>
        </div>

        <div class="metric">
          <span class="small">Entry (Actual + ₹3)</span>
          <b>${money(entry)}</b>
        </div>

        <div class="metric">
          <span class="small">Target (+${r.target}%)</span>
          <b class="green">${money(target)}</b>
        </div>

        <div class="metric">
          <span class="small">Reversal (+${r.reversal}%)</span>
          <b class="amber">${money(reversal)}</b>
        </div>

        <div class="metric">
          <span class="small">Stop Loss (−${r.sl}%)</span>
          <b class="red">${money(stop)}</b>
        </div>

        <div class="metric">
          <span class="small">1% Level (−1%)</span>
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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addCalculator);
  } else {
    addCalculator();
  }
})();
