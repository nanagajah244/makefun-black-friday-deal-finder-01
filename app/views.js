// Rendering for the deal finder: cards, the detail view, comparisons.
import { dealScore, money } from './filters.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function verdictClass(v) {
  return v === 'NEW LOW' ? 'v-new' : v === 'STRONG DEAL' ? 'v-strong' : v === 'INFLATED' ? 'v-inflated' : 'v-routine';
}

export function cardHtml(d) {
  const saving = d.usual - d.sale;
  return `<article class="card">
    <div class="card-top"><span class="badge-pct">${d.pct > 0 ? '-' + d.pct + '%' : '+' + Math.abs(d.pct) + '%'}</span><span class="badge-verdict ${verdictClass(d.verdict)}">${esc(d.verdict)}</span><span class="score" title="Real-deal score">Score ${dealScore(d)}</span></div>
    <h3><a href="#/deal/${esc(d.id)}">${esc(d.name)}</a></h3>
    <p class="meta">${esc(d.store)} &middot; ${esc(d.cat)}</p>
    <p class="prices"><span class="sale">${money(d.sale)}</span> <span class="usual">${money(d.usual)}</span> <span class="save">${saving > 0 ? 'save ' + money(saving) : 'costs ' + money(-saving) + ' MORE'}</span></p>
    <p class="checked">Checked ${esc(d.checked)}</p>
    <p class="card-actions"><a class="btn-store" href="${esc(d.link)}" target="_blank" rel="noopener">View at ${esc(d.store)}</a> <a class="btn-detail" href="#/deal/${esc(d.id)}">Evidence</a></p>
  </article>`;
}

export function detailHtml(d, allDeals) {
  const saving = d.usual - d.sale;
  const others = allDeals.filter((x) => x.name === d.name && x.id !== d.id);
  const compare = others.length ? `<section class="compare"><h3>Same product, other stores</h3>${others.map((o) => `<p><a href="#/deal/${esc(o.id)}">${esc(o.store)}</a>: <strong>${money(o.sale)}</strong> (was ${money(o.usual)}, -${o.pct}%) — ${o.sale < d.sale ? 'cheaper than here by ' + money(d.sale - o.sale) : o.sale > d.sale ? 'costs ' + money(o.sale - d.sale) + ' more than here' : 'same price as here'}</p>`).join('')}</section>` : '';
  return `<article class="detail">
    <p><a href="#/">&larr; All deals</a></p>
    <div class="card-top"><span class="badge-pct">${d.pct > 0 ? '-' + d.pct + '%' : '+' + Math.abs(d.pct) + '%'}</span><span class="badge-verdict ${verdictClass(d.verdict)}">${esc(d.verdict)}</span><span class="score">Real-deal score ${dealScore(d)} / 120</span></div>
    <h2>${esc(d.name)}</h2>
    <p class="meta">${esc(d.store)} &middot; ${esc(d.cat)}</p>
    <p class="prices big"><span class="sale">${money(d.sale)}</span> <span class="usual">${money(d.usual)}</span> <span class="save">${saving > 0 ? 'You save ' + money(saving) : 'Costs ' + money(-saving) + ' more than list'}</span></p>
    <h3>Why this verdict</h3><p>${esc(d.note)}</p>
    <h3>Evidence</h3>
    <ul class="evidence">
      <li>Sale price ${money(d.sale)} vs usual price ${money(d.usual)} = ${d.pct}% ${d.pct >= 0 ? 'off' : 'ABOVE list'} — the math checks out.</li>
      <li>Checked: ${esc(d.checked)} (Asia/Jakarta).</li>
      <li>Source: ${esc(d.source)}.</li>
      <li>Conditions: ${esc(d.cond)}</li>
    </ul>
    ${compare}
    <p><a class="btn-store big-btn" href="${esc(d.link)}" target="_blank" rel="noopener">Open the deal at ${esc(d.store)}</a></p>
    <p class="fineprint">Prices move during Black Friday week. If the store shows a different price, the store has updated it — the check time above is when this price was read.</p>
  </article>`;
}

export function compareHtml(groups) {
  if (!groups.length) return '';
  return `<section class="compare-strip"><h2>Same product, compared across stores</h2>${groups.map((g) => `<div class="compare-row"><strong>${esc(g.name)}</strong>: ${g.list.map((d, i) => `<a href="#/deal/${esc(d.id)}">${esc(d.store)} ${money(d.sale)}</a>${i === 0 ? ' <span class="best">cheapest</span>' : ''}`).join(' &middot; ')}</div>`).join('')}</section>`;
}
