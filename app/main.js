// DEAL OR NO DEAL: hash routes, live search and filters, and a watchlist.
// The deals live in data.js, so the site needs no network to show them;
// each deal links out to its store. The watchlist lives in localStorage,
// so saved deals survive a reload.
//
//   #/            the full deals table, with search and filters
//   #/deal/<id>   one deal, with its verdict and evidence
//   #/biggest     all deals ranked by discount
//   #/how         how every price was checked
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, biggest, deal, how, list, missing, row } from "./views.js";

const app = document.getElementById("app");

const state = { q: "", cat: "All", store: "All", verdict: "All", minOff: 0, sort: "off", watchOnly: false };

// The watchlist: deal ids saved in this browser, nothing sent anywhere.
const watch = new Set(JSON.parse(localStorage.getItem("deal-watchlist") || "[]"));
function saveWatch() {
  localStorage.setItem("deal-watchlist", JSON.stringify([...watch]));
}
function toggleWatch(id) {
  if (watch.has(id)) watch.delete(id);
  else watch.add(id);
  saveWatch();
}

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
    state.watchOnly = app.querySelector("#watchonly").checked;
    const pos = q.selectionStart;
    renderListOnly();
    const next = app.querySelector("#q");
    next.focus();
    next.setSelectionRange(pos, pos);
  };
  q.addEventListener("input", rerender);
  for (const id of ["cat", "store", "verdict", "minoff", "sort", "watchonly"]) {
    app.querySelector(`#${id}`).addEventListener("change", rerender);
  }
  // Reset returns every control to its starting value and shows all deals.
  app.querySelector("#reset").addEventListener("click", () => {
    Object.assign(state, { q: "", cat: "All", store: "All", verdict: "All", minOff: 0, sort: "off", watchOnly: false });
    render();
  });
  // Pressing / anywhere puts the cursor in the search box.
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement !== q) {
      event.preventDefault();
      q.focus();
    }
  });
  // Stars toggle the watchlist without losing the search text or scroll.
  app.querySelector("tbody").addEventListener("click", (event) => {
    const star = event.target.closest(".star");
    if (!star) return;
    toggleWatch(star.dataset.id);
    renderListOnly();
  });
}

function renderListOnly() {
  // Re-render just the count, the watchlist label and the table body, so
  // typing in search never loses focus or scroll position.
  const shown = applyFilters(deals, state, watch);
  const count = app.querySelector(".count");
  if (count) {
    count.innerHTML = `<b>${shown.length}</b> of ${deals.length} deals shown. Prices move — check the store page before you buy. <a href="#/how">How every price was checked →</a>`;
  }
  // Update the watchlist count in place: replacing the label would destroy
  // the checkbox and its change listener.
  const countSpan = app.querySelector("#watchcount");
  if (countSpan) countSpan.textContent = watch.size;
  const watchBox = app.querySelector("#watchonly");
  if (watchBox) watchBox.checked = state.watchOnly;
  const body = app.querySelector("tbody");
  if (body) {
    body.innerHTML = shown.length
      ? shown.map((d, i) => row(d, i, watch)).join("")
      : `<tr><td colspan="10">No deal matches. Loosen a filter.</td></tr>`;
  }
}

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
    app.innerHTML = biggest(deals, watch);
    app.querySelector("tbody").addEventListener("click", (event) => {
      const star = event.target.closest(".star");
      if (!star) return;
      toggleWatch(star.dataset.id);
      render();
    });
  } else if (hash.startsWith("#/how")) {
    document.title = "How prices were checked | DEAL OR NO DEAL";
    app.innerHTML = how(deals);
  } else {
    document.title = "DEAL OR NO DEAL — Black Friday 2026: 51 real deals, checked";
    app.innerHTML = list(deals, state, watch);
    bindControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
