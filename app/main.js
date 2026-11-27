// DEAL OR NO DEAL: hash routes, live search and filters. The deals live in
// data.js, so the site needs no network to show them; each deal links out
// to its store.
//
//   #/            the full deals table, with search and filters
//   #/deal/<id>   one deal, with its verdict and evidence
//   #/biggest     all deals ranked by discount
//   #/how         how every price was checked
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, biggest, deal, how, list, missing } from "./views.js";

const app = document.getElementById("app");

const state = { q: "", cat: "All", store: "All", verdict: "All", minOff: 0, sort: "off" };

function bindControls() {
  const q = app.querySelector("#q");
  if (!q) return;
  const rerender = () => {
    state.q = q.value;
    state.cat = app.querySelector("#cat").value;
    state.store = app.querySelector("#store").value;
    state.verdict = app.querySelector("#verdict").value;
    state.minOff = Number(app.querySelector("#minoff").value);
    state.sort = app.querySelector("#sort").value;
    const pos = q.selectionStart;
    renderListOnly();
    const next = app.querySelector("#q");
    next.focus();
    next.setSelectionRange(pos, pos);
  };
  q.addEventListener("input", rerender);
  for (const id of ["cat", "store", "verdict", "minoff", "sort"]) {
    app.querySelector(`#${id}`).addEventListener("change", rerender);
  }
}

function renderListOnly() {
  // Re-render just the count + table body so typing in search never loses focus.
  const shown = applyFilters(deals, state);
  const count = app.querySelector(".count");
  if (count) count.innerHTML = `<b>${shown.length}</b> of ${deals.length} deals shown. Prices move — check the store page before you buy. <a href="#/how">How every price was checked →</a>`;
  const body = app.querySelector("tbody");
  if (body) {
    body.innerHTML = shown.length
      ? shown
          .map(
            (d, i) =>
              `<tr><td class="n">${i + 1}</td><td class="p"><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.title)}</a><span class="cat">${esc(d.category)}</span></td><td>${esc(d.store)}</td><td class="price">$${fmt(d.price)}</td><td class="was"><s>$${fmt(d.was)}</s></td><td class="off">−${Math.round((1 - d.price / d.was) * 100)}%</td><td class="save">$${fmt(d.was - d.price)}</td><td><span class="verdict ${vclass(d.verdict)}">${esc(d.verdict)}</span></td><td><a class="go" href="${esc(d.url)}" target="_blank" rel="noopener">Shop ↗</a></td></tr>`,
          )
          .join("")
      : `<tr><td colspan="9">No deal matches. Loosen a filter.</td></tr>`;
  }
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (n) => Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
const vclass = (v) => ({ "NEW LOW": "v-new", "REAL DEAL": "v-real", GOOD: "v-good", OK: "v-ok" })[v] || "v-ok";

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const match = hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DEAL OR NO DEAL`;
    app.innerHTML = found ? deal(found, deals) : missing();
  } else if (hash.startsWith("#/biggest")) {
    document.title = "Ranked by discount | DEAL OR NO DEAL";
    app.innerHTML = biggest(deals);
  } else if (hash.startsWith("#/how")) {
    document.title = "How prices were checked | DEAL OR NO DEAL";
    app.innerHTML = how(deals);
  } else {
    document.title = "DEAL OR NO DEAL — Black Friday 2026: 49 real deals, checked";
    app.innerHTML = list(deals, state);
    bindControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
