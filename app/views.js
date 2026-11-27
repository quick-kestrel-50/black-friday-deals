// HTML for every page, built from the deal data. Every value is escaped
// before it goes into the page. The list is a dense table: product, store,
// sale price, usual price, discount, dollars saved, the verdict — and a star
// to save a deal to the watchlist. Everything a shopper needs to judge a
// deal without opening another page.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";
const verdictClass = (v) => ({ "NEW LOW": "v-new", "REAL DEAL": "v-real", GOOD: "v-good", OK: "v-ok" })[v] || "v-ok";

export function allCategories(deals) {
  return [...new Set(deals.map((d) => d.category))];
}
export function allStores(deals) {
  return [...new Set(deals.map((d) => d.store))];
}

export function applyFilters(deals, state, watch) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (state.cat === "All" || d.category === state.cat) &&
      (state.store === "All" || d.store === state.store) &&
      (state.verdict === "All" || d.verdict === state.verdict) &&
      (!state.watchOnly || watch.has(d.id)) &&
      percentOff(d) >= state.minOff &&
      (q === "" || `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)),
  );
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    alpha: (a, b) => a.title.localeCompare(b.title),
  }[state.sort];
  return shown.sort(by);
}

// One table row. main.js reuses this for live re-rendering, so the list and
// its filtered updates can never drift apart.
export function row(d, i, watch) {
  const starred = watch.has(d.id);
  return `<tr>
  <td class="n">${i + 1}</td>
  <td class="p"><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a><span class="cat">${escape(d.category)}</span></td>
  <td>${escape(d.store)}</td>
  <td class="price">${usd(d.price)}</td>
  <td class="was"><s>${usd(d.was)}</s></td>
  <td class="off">−${percentOff(d)}%</td>
  <td class="save">${usd(saved(d))}</td>
  <td><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span></td>
  <td><button class="star${starred ? " on" : ""}" data-id="${escape(d.id)}" aria-label="${starred ? "Remove from" : "Save to"} watchlist" title="${starred ? "Saved — click to remove" : "Save to watchlist"}">${starred ? "★" : "☆"}</button></td>
  <td><a class="go" href="${escape(d.url)}" target="_blank" rel="noopener">Shop ↗</a></td>
</tr>`;
}

function statsBar(deals) {
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const avgOff = Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length);
  const newLows = deals.filter((d) => d.verdict === "NEW LOW").length;
  const biggest = [...deals].sort((a, b) => percentOff(b) - percentOff(a))[0];
  return `<section class="stats" aria-label="Sale totals">
  <div><b>${deals.length}</b><span>real deals checked</span></div>
  <div><b>${avgOff}%</b><span>average discount</span></div>
  <div><b>${usd(totalSaved)}</b><span>total savings if you bought one of each</span></div>
  <div><b>${newLows}</b><span>record-low prices</span></div>
  <div><b>−${percentOff(biggest)}%</b><span>biggest cut: ${escape(biggest.title)}</span></div>
</section>`;
}

function topFive(deals) {
  const top = [...deals].sort((a, b) => percentOff(b) - percentOff(a)).slice(0, 5);
  return `<section class="top5"><h2>Biggest cuts in the sale</h2><ol>${top
    .map(
      (d) => `<li><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a> <b>−${percentOff(d)}%</b> · ${escape(d.store)} ${usd(d.price)} <s>${usd(d.was)}</s> <span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span></li>`,
    )
    .join("")}</ol><p><a href="#/biggest">See all ${deals.length} deals ranked by discount →</a></p></section>`;
}

export function list(deals, state, watch) {
  const shown = applyFilters(deals, state, watch);
  const cats = allCategories(deals);
  const stores = allStores(deals);
  const opt = (v, cur, n) => `<option value="${escape(v)}"${v === cur ? " selected" : ""}>${escape(v)}${n !== undefined ? ` (${n})` : ""}</option>`;
  return `<h1>DEAL OR NO DEAL<span>Black Friday 2026 · every price checked 27 Nov 2026 · verdict on each deal</span></h1>
${statsBar(deals)}
${topFive(deals)}
<section class="controls" aria-label="Find a deal">
  <label>Search <input id="q" type="search" placeholder="TV, AirPods, Dyson…  ( / )" value="${escape(state.q)}"></label>
  <label>Category <select id="cat"><option>All</option>${cats.map((c) => opt(c, state.cat, deals.filter((d) => d.category === c).length)).join("")}</select></label>
  <label>Store <select id="store"><option>All</option>${stores.map((s) => opt(s, state.store, deals.filter((d) => d.store === s).length)).join("")}</select></label>
  <label>Verdict <select id="verdict"><option>All</option>${["NEW LOW", "REAL DEAL", "GOOD", "OK"].map((v) => opt(v, state.verdict)).join("")}</select></label>
  <label>At least <select id="minoff">${[0, 30, 40, 50, 60].map((n) => `<option value="${n}"${n === state.minOff ? " selected" : ""}>${n === 0 ? "any discount" : n + "% off"}</option>`).join("")}</select></label>
  <label>Sort by <select id="sort">
    <option value="off"${state.sort === "off" ? " selected" : ""}>Biggest % off</option>
    <option value="saved"${state.sort === "saved" ? " selected" : ""}>Most dollars saved</option>
    <option value="low"${state.sort === "low" ? " selected" : ""}>Lowest price</option>
    <option value="high"${state.sort === "high" ? " selected" : ""}>Highest price</option>
    <option value="alpha"${state.sort === "alpha" ? " selected" : ""}>A to Z</option>
  </select></label>
  <label class="check"><input id="watchonly" type="checkbox"${state.watchOnly ? " checked" : ""}> ★ Watchlist only (<span id="watchcount">${watch.size}</span>)</label>
  <button id="reset" type="button">Reset filters</button>
</section>
<p class="count"><b>${shown.length}</b> of ${deals.length} deals shown. Prices move — check the store page before you buy. <a href="#/how">How every price was checked →</a></p>
<table class="deals"><thead><tr><th>#</th><th>Product</th><th>Store</th><th>Sale</th><th>Was</th><th>Off</th><th>You save</th><th>Verdict</th><th>★</th><th></th></tr></thead>
<tbody>${shown.length ? shown.map((d, i) => row(d, i, watch)).join("") : `<tr><td colspan="10">No deal matches. Loosen a filter.</td></tr>`}</tbody></table>`;
}

export function deal(d, deals) {
  const same = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 4);
  return `<p><a href="#/">&larr; All ${deals.length} deals</a></p>
<h1>${escape(d.title)}</h1>
<p class="verdict-line"><span class="verdict big ${verdictClass(d.verdict)}">${escape(d.verdict)}</span> ${escape(d.evidence)}</p>
<table class="facts"><tbody>
<tr><th>Store</th><td>${escape(d.store)}</td></tr>
<tr><th>Category</th><td>${escape(d.category)}</td></tr>
<tr><th>Sale price</th><td class="price big">${usd(d.price)}</td></tr>
<tr><th>Usual price</th><td><s>${usd(d.was)}</s></td></tr>
<tr><th>Discount</th><td>−${percentOff(d)}% — you save ${usd(saved(d))}</td></tr>
${d.alsoAt ? `<tr><th>Also at</th><td>${escape(d.alsoAt)} — same price reported elsewhere</td></tr>` : ""}
<tr><th>Price checked</th><td>${day(d.checked)}</td></tr>
<tr><th>Read in</th><td>${escape(d.source)}</td></tr>
</tbody></table>
<p><a class="cta" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} ↗</a></p>
<p class="note">Prices move during Black Friday week. This price is what the source above reported on 27 Nov 2026; the store page is the final word.</p>
${same.length ? `<h2>More ${escape(d.category)}</h2><ul class="mini">${same.map((x) => `<li><a href="#/deal/${encodeURIComponent(x.id)}">${escape(x.title)}</a> — ${escape(x.store)} ${usd(x.price)} <s>${usd(x.was)}</s> (−${percentOff(x)}%)</li>`).join("")}</ul>` : ""}`;
}

export function biggest(deals, watch) {
  const ranked = [...deals].sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a));
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>Ranked by discount<span>All ${deals.length} deals, biggest cut first</span></h1>
<table class="deals"><thead><tr><th>#</th><th>Product</th><th>Store</th><th>Sale</th><th>Was</th><th>Off</th><th>You save</th><th>Verdict</th><th>★</th><th></th></tr></thead>
<tbody>${ranked.map((d, i) => row(d, i, watch)).join("")}</tbody></table>`;
}

export function how(deals) {
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>How every price was checked<span>No invented prices. No "was" prices made up to flatter a cut.</span></h1>
<section class="how">
<p>On the morning of <b>27 November 2026</b> (Black Friday itself) I read the live Black Friday roundups that name their store — The Verge, 9to5Toys, Popular Science (which checks each price on Walmart.com), TradingView / Benzinga, DealNews, FreebieShark and the retailers' own Black Friday releases — and took each deal's sale price and usual price exactly as reported for that store.</p>
<p>Every deal on this site carries its source and its check time. A store link goes to that store's search for the product, so you land on the live listing even as stock moves. Where the same price was reported at another store, the deal page says so under "Also at".</p>
<h2>The verdict, and what it means</h2>
<ul>
<li><span class="verdict v-new">NEW LOW</span> — a roundup reported it as a record or all-time low price.</li>
<li><span class="verdict v-real">REAL DEAL</span> — a cut of 40% or more off the usual price.</li>
<li><span class="verdict v-good">GOOD</span> — a solid 25–39% cut on a current product.</li>
<li><span class="verdict v-ok">OK</span> — a real cut under 25%. Buy it if you wanted it anyway.</li>
</ul>
<h2>What to watch out for</h2>
<ul>
<li>Prices move during Black Friday week — a price checked at 08:30 UTC can change by the evening. The store page is the final word.</li>
<li>A big percentage off a price nobody ever paid is not a deal. That is why the verdict weighs the evidence — record-low reports and the size of the cut — not the percentage alone.</li>
<li>Apple's own store does not cut prices for Black Friday; it gives gift cards instead. The Apple deals here are the cash cuts at Amazon, Best Buy, Target and Walmart.</li>
</ul>
<p><b>${deals.length} deals</b> · stores: ${allStores(deals).join(", ")} · checked 27 Nov 2026, 08:30 UTC.</p>
</section>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
