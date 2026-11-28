// Search, filter and sort logic for the deal finder.
// Pure functions over the deal list so the views stay simple.

// A transparent real-deal score: the genuine discount, a bonus for a
// verified new low, a smaller bonus for a strong deal, a penalty for an
// inflated listing, plus a capped share of the dollar saving.
export function dealScore(deal) {
  const saving = deal.usual - deal.sale;
  const verdictBonus = deal.verdict === 'NEW LOW' ? 25 : deal.verdict === 'STRONG DEAL' ? 15 : deal.verdict === 'INFLATED' ? -40 : 0;
  const savingBonus = Math.max(-10, Math.min(20, Math.round(saving / 25)));
  return Math.max(0, Math.min(120, deal.pct + verdictBonus + savingBonus));
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !(d.name + ' ' + d.store + ' ' + d.cat).toLowerCase().includes(q)) return false;
    if (state.cat !== 'All' && d.cat !== state.cat) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (state.band === '50plus' && d.pct < 50) return false;
    if (state.band === '30to49' && (d.pct < 30 || d.pct > 49)) return false;
    if (state.band === 'under30' && d.pct >= 30) return false;
    if (state.onlyNewLow && d.verdict !== 'NEW LOW') return false;
    return true;
  });
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a) || b.pct - a.pct,
    discount: (a, b) => b.pct - a.pct || dealScore(b) - dealScore(a),
    saving: (a, b) => (b.usual - b.sale) - (a.usual - a.sale),
    priceLow: (a, b) => a.sale - b.sale,
    priceHigh: (a, b) => b.sale - a.sale,
  };
  out = out.slice().sort(by[state.sort] || by.score);
  return out;
}

export function compareGroups(deals) {
  // Same product name at more than one store, cheapest first.
  const groups = new Map();
  for (const d of deals) {
    if (!groups.has(d.name)) groups.set(d.name, []);
    groups.get(d.name).push(d);
  }
  return [...groups.entries()].filter(([, list]) => list.length > 1)
    .map(([name, list]) => ({ name, list: list.slice().sort((a, b) => a.sale - b.sale) }));
}

export function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}
