
function calculateStrategy() {

  const actual = Number($("stActual").value);
  const strategy = $("stStrategy").value;
  const day = $("stDay").value;
  const side = $("stSide").value;
  const out = $("stResult");

  if (!Number.isFinite(actual) || actual <= 0) {
    out.innerHTML = '<span class="red">Enter a valid premium.</span>';
    return;
  }

  const r = rules[strategy][day];

  // Strategy calculations
  const base = actual + 2;
  const entry = actual + 3;

  const target = tick(base * (1 + r.target / 100));
  const stop = tick(base * (1 - r.sl / 100));
  const reversal = tick(base * (1 + r.reversal / 100));
  const onePercent = tick(base * 0.99);

  // ENTRY BUY GTT
  const entryTrigger = tick(entry);
  const entryLimit = tick(entryTrigger + 0.50);

  // STOP LOSS SELL GTT
  const slTrigger = tick(stop);
  const slLimit = tick(slTrigger - 0.50);

  // TARGET SELL GTT
  const targetTrigger = tick(target - 0.50);
  const targetLimit = tick(target);

  // 1% LEVEL GTT - retain existing rule
  const oneTrigger = tick(onePercent + 0.50);
  const oneLimit = tick(oneTrigger - 0.50);

  out.innerHTML = `

    <div class="signal blue">
      ${strategy} · ${day} Day · ${side}
    </div>

    <!-- ENTRY BOX -->
    <div class="metric" style="margin-bottom:12px;">
      <span>ENTRY (Actual + ₹3)</span>
      <b class="green">${money(entry)}</b>
    </div>

    <!-- SL AND TARGET BOX -->
    <div class="metric" style="margin-bottom:12px;">

      <h3>SL & TARGET</h3>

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

    <!-- REVERSAL AND REFERENCE BOX -->
    <div class="metric" style="margin-bottom:12px;">

      <h3>REVERSAL & REFERENCE LEVELS</h3>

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

    <h3>GTT TRIGGER & LIMIT</h3>

    <div class="metric">
      <b>ENTRY BUY GTT</b>
      <p>Trigger: ${money(entryTrigger)}</p>
      <p>Limit: ${money(entryLimit)}</p>
    </div>

    <div class="metric">
      <b>STOP LOSS SELL GTT</b>
      <p>Trigger: ${money(slTrigger)}</p>
      <p>Limit: ${money(slLimit)}</p>
    </div>

    <div class="metric">
      <b>TARGET SELL GTT</b>
      <p>Trigger: ${money(targetTrigger)}</p>
      <p>Limit: ${money(targetLimit)}</p>
    </div>

    <div class="metric">
      <b>1% LEVEL GTT</b>
      <p>Trigger: ${money(oneTrigger)}</p>
      <p>Limit: ${money(oneLimit)}</p>
    </div>

    <p class="small">
      Reversal is a reference level only.
      No GTT is generated for Reversal.
    </p>

    <p class="small">
      Prices are rounded to the nearest ₹0.05.
      Verify broker execution rules before live orders.
    </p>

  `;
}
