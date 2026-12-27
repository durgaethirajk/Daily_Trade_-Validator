
/* Daily Trade Validator - Three Strategy Calculator */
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

  const tick = (n) =>
    Math.round((n + Number.EPSILON) / 0.05) * 0.05;

  const money = (n) => `₹${n.toFixed(2)}`;

  function addCalculator() {
    const nav = document.querySelector("nav");
    const anchor = document.getElementById("journal");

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
        <h2>Three-strategy calculator</h2>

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
            <label>Day type</label>
            <select id="stDay">
              <option>Normal</option>
              <option>Expiry</option>
            </select>
          </div>

          <div class="field">
            <label>Option side</label>
            <select id="stSide">
              <option>CE</option>
              <option>PE</option>
            </select>
          </div>

          <div class="field">
            <label>Actual premium ₹</label>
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
          Calculate strategy levels
        </button>

        <div id="stResult" class="result">
          Enter actual premium and calculate.
        </div>
      </div>
    `;

    anchor.insertAdjacentElement("afterend", section);

    nav.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        nav.querySelectorAll("button").forEach((b) =>
          b.classList.toggle("active", b === button)
        );

        document.querySelectorAll("body > section").forEach((s) => {
          s.classList.toggle(
            "active",
            s.id === button.dataset.tab
          );
        });
      });
    });

    $("stCalculate").addEventListener("click", calculate);

    $("stActual").addEventListener("keydown", (event) => {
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
      out.innerHTML = "Enter a valid actual premium.";
      return;
    }

    const r = rules[strategy][day];

    // Existing strategy calculations
    const calcBase = actual + 2;
    const entry = actual + 3;

    const target = tick(
      calcBase * (1 + r.target / 100)
    );

    const stop = tick(
      calcBase * (1 - r.sl / 100)
    );

    const reversal = tick(
      calcBase * (1 + r.reversal / 100)
    );

    const onePercent = tick(calcBase * 0.99);

    // ==================================
    // UPDATED GTT LOGIC
    // ==================================

    // ENTRY BUY
    const entryTrigger = tick(entry);
    const entryLimit = tick(entryTrigger + 0.50);

    // STOP LOSS SELL
    const slTrigger = tick(stop);
    const slLimit = tick(slTrigger - 0.50);

    // TARGET SELL
    const targetLimit = tick(target);
    const targetTrigger = tick(targetLimit - 0.50);

    // Existing 1% GTT rule
    const onePercentTrigger = tick(onePercent + 0.50);
    const onePercentLimit = tick(onePercentTrigger - 0.50);

    // ==================================
    // DISPLAY RESULTS
    // ==================================

    out.innerHTML = `
      <div class="signal blue">
        ${strategy} · ${day} day · ${side}
      </div>

      <div class="grid">

        <div class="metric">
          <span>Actual Premium</span>
          <b>${money(actual)}</b>
        </div>

        <div class="metric">
          <span>Calculation Base</span>
          <b>${money(calcBase)}</b>
        </div>

        <div class="metric">
          <span>Entry</span>
          <b>${money(entry)}</b>
        </div>

        <div class="metric">
          <span>Target (+${r.target}%)</span>
          <b>${money(target)}</b>
        </div>

        <div class="metric">
          <span>Reversal (+${r.reversal}%)</span>
          <b>${money(reversal)}</b>
        </div>

        <div class="metric">
          <span>Stop Loss (-${r.sl}%)</span>
          <b>${money(stop)}</b>
        </div>

        <div class="metric">
          <span>1% Level</span>
          <b>${money(onePercent)}</b>
        </div>

      </div>

      <hr>

      <h3>GTT ORDER DETAILS</h3>

      <div class="metric">
        <b>ENTRY BUY GTT</b>
        <p>Trigger: ${money(entryTrigger)}</p>
        <p>Limit: ${money(entryLimit)}</p>
        <small>Entry + ₹0.50</small>
      </div>

      <div class="metric">
        <b>STOP LOSS SELL GTT</b>
        <p>Trigger: ${money(slTrigger)}</p>
        <p>Limit: ${money(slLimit)}</p>
        <small>SL − ₹0.50</small>
      </div>

      <div class="metric">
        <b>TARGET SELL GTT</b>
        <p>Trigger: ${money(targetTrigger)}</p>
        <p>Limit: ${money(targetLimit)}</p>
        <small>Target trigger = Limit − ₹0.50</small>
      </div>

      <div class="metric">
        <b>1% LEVEL GTT</b>
        <p>Trigger: ${money(onePercentTrigger)}</p>
        <p>Limit: ${money(onePercentLimit)}</p>
      </div>

      <p class="small">
        Reversal is a reference level only.
        No GTT is generated for Reversal.
      </p>

      <p class="small">
        Verify broker tick-size and GTT execution rules
        before placing live orders.
      </p>
    `;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addCalculator);
  } else {
    addCalculator();
  }

})();
