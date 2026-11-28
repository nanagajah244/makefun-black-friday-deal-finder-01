// Boot and routing for Checked Live Deal Finder.
// Hash routes: #/ is the finder, #/deal/<id> is one deal's evidence page.
import { DEALS, CATEGORIES, CHECKED_LABEL } from './data.js';
import { applyFilters, compareGroups } from './filters.js';
import { cardHtml, detailHtml, compareHtml, esc } from './views.js';

const state = { query: '', cat: 'All', store: 'All', band: 'all', sort: 'score', onlyNewLow: false };
const app = document.getElementById('app');
const stores = [...new Set(DEALS.map((d) => d.store))].sort();

function headerHtml() {
  const newLows = DEALS.filter((d) => d.verdict === 'NEW LOW').length;
  const totalSaving = DEALS.reduce((s, d) => s + Math.max(0, d.usual - d.sale), 0);
  return `<div class="stats">
    <span><strong>${DEALS.length}</strong> deals checked live</span>
    <span><strong>${stores.length}</strong> stores</span>
    <span><strong>${newLows}</strong> new lows</span>
    <span><strong>$${Math.round(totalSaving).toLocaleString('en-US')}</strong> total savings vs usual prices</span>
    <span class="stats-note">${esc(CHECKED_LABEL)}</span>
  </div>`;
}

function controlsHtml() {
  const catOpts = ['All', ...CATEGORIES].map((c) => `<option ${state.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('');
  const storeOpts = ['All', ...stores].map((s) => `<option ${state.store === s ? 'selected' : ''}>${esc(s)}</option>`).join('');
  return `<form id="controls" class="controls">
    <label class="grow">Search <input id="q" type="search" placeholder="Try: AirPods, Dyson, LEGO, Ninja..." value="${esc(state.query)}"></label>
    <label>Category <select id="cat">${catOpts}</select></label>
    <label>Store <select id="store">${storeOpts}</select></label>
    <label>Discount <select id="band">
      <option value="all" ${state.band === 'all' ? 'selected' : ''}>Any discount</option>
      <option value="50plus" ${state.band === '50plus' ? 'selected' : ''}>50% off or more</option>
      <option value="30to49" ${state.band === '30to49' ? 'selected' : ''}>30% to 49% off</option>
      <option value="under30" ${state.band === 'under30' ? 'selected' : ''}>Under 30% off</option>
    </select></label>
    <label>Sort <select id="sort">
      <option value="score" ${state.sort === 'score' ? 'selected' : ''}>Real-deal score</option>
      <option value="discount" ${state.sort === 'discount' ? 'selected' : ''}>Biggest % off</option>
      <option value="saving" ${state.sort === 'saving' ? 'selected' : ''}>Biggest $ saving</option>
      <option value="priceLow" ${state.sort === 'priceLow' ? 'selected' : ''}>Price: low to high</option>
      <option value="priceHigh" ${state.sort === 'priceHigh' ? 'selected' : ''}>Price: high to low</option>
    </select></label>
    <label class="check"><input id="newlow" type="checkbox" ${state.onlyNewLow ? 'checked' : ''}> New lows only</label>
  </form>`;
}

function bindControls() {
  const form = document.getElementById('controls');
  if (!form) return;
  form.addEventListener('submit', (e) => e.preventDefault());
  document.getElementById('q').addEventListener('input', (e) => { state.query = e.target.value; renderGrid(); });
  document.getElementById('cat').addEventListener('change', (e) => { state.cat = e.target.value; renderGrid(); });
  document.getElementById('store').addEventListener('change', (e) => { state.store = e.target.value; renderGrid(); });
  document.getElementById('band').addEventListener('change', (e) => { state.band = e.target.value; renderGrid(); });
  document.getElementById('sort').addEventListener('change', (e) => { state.sort = e.target.value; renderGrid(); });
  document.getElementById('newlow').addEventListener('change', (e) => { state.onlyNewLow = e.target.checked; renderGrid(); });
}

function renderGrid() {
  const grid = document.getElementById('grid');
  const count = document.getElementById('count');
  if (!grid) return;
  const list = applyFilters(DEALS, state);
  count.textContent = `Showing ${list.length} of ${DEALS.length} deals`;
  grid.innerHTML = list.length ? list.map(cardHtml).join('') : '<p class="empty">No deals match that search. Try a shorter word, or clear a filter.</p>';
}

function renderHome() {
  app.innerHTML = headerHtml() + controlsHtml() + compareHtml(compareGroups(DEALS)) + '<p id="count" class="count"></p><section id="grid" class="grid"></section>' +
    '<section class="how"><h2>How the verdicts work</h2><p><strong>NEW LOW</strong> — the source or a cross-store check shows the lowest price seen on that product. <strong>STRONG DEAL</strong> — a deep, verified cut well below recent pricing. <strong>ROUTINE SALE</strong> — real, but this product reaches this price in most big sales, or another store beats it. <strong>INFLATED</strong> — the numbers do not add up in the shopper\u2019s favour; skip it. The real-deal score combines the true discount, the verdict and the dollar saving, so honest deals sort first.</p></section>';
  bindControls();
  renderGrid();
}

function render() {
  const hash = location.hash || '#/';
  const m = hash.match(/^#\/deal\/(.+)$/);
  if (m) {
    const deal = DEALS.find((d) => d.id === decodeURIComponent(m[1]));
    app.innerHTML = deal ? detailHtml(deal, DEALS) : '<p class="empty">That deal is not in the checked list. <a href="#/">Back to all deals</a></p>';
    window.scrollTo(0, 0);
    return;
  }
  renderHome();
}

window.addEventListener('hashchange', render);
render();
