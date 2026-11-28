'use strict';
const form = document.querySelector('#budget-form');
const keys = ['people', 'nights', 'room', 'travel', 'daily', 'extras'];
const money = n => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR'}).format(n);
function updateBudget() {
  const values = Object.fromEntries(keys.map(k => [k, form.elements[k].value]));
  const n = Object.fromEntries(keys.map(k => [k, Number(values[k])]));
  const valid = keys.every(k => values[k].trim() !== '' && Number.isFinite(n[k]) && n[k] >= 0) && Number.isInteger(n.people) && n.people >= 1 && n.people <= 50 && Number.isInteger(n.nights) && n.nights >= 1 && n.nights <= 60;
  const total = n.room * n.nights + n.travel * n.people + n.daily * (n.nights + 1) * n.people + n.extras;
  const safe = valid && Number.isFinite(total);
  document.querySelector('.we-total').hidden = !safe;
  document.querySelector('#budget-error').hidden = safe;
  document.querySelector('.hf-breakdown').hidden = !safe;
  document.querySelector('#copy-status').textContent = '';
  document.querySelector('#copy-budget').disabled = !safe;
  if (safe) {
    const costs = {room: n.room*n.nights, travel: n.travel*n.people, daily:n.daily*(n.nights+1)*n.people, extras:n.extras};
    Object.entries(costs).forEach(([key,value])=>document.querySelector('#cost-'+key).textContent=money(value));
    const one = n.room*n.nights+n.travel+n.daily*(n.nights+1)+n.extras;
    document.querySelector('#solo-comparison').textContent = n.people === 1 ? 'Travelling solo: the room and group extras are paid by one person in this estimate.' : `Same inputs for one traveller: ${money(one)} total. Your current shared estimate: ${money(total/n.people)} each.`;

    document.querySelector('#total').textContent = money(total);
    document.querySelector('#per-person').textContent = `${money(total / n.people)} per person · ${n.nights} nights / ${n.nights + 1} budget days`;
  }
}
form.addEventListener('input', updateBudget);
form.addEventListener('reset', () => setTimeout(updateBudget, 0));
form.addEventListener('submit', e => e.preventDefault());
updateBudget();

document.querySelector('#copy-budget').addEventListener('click', async()=>{
 const summary = `My Holiday Footnotes budget estimate\n${document.querySelector('#total').textContent} total\n${document.querySelector('#per-person').textContent}\n${Array.from(document.querySelectorAll('#budget-breakdown div')).map(x=>x.innerText.replace(/\n/g, ': ')).join('\n')}\nMy inputs, not live prices. No bookings or automatic taxes.\nCalculator: https://holiday-footnotes.pages.dev/#budget`;
 try { await navigator.clipboard.writeText(summary); document.querySelector('#copy-status').textContent='Budget summary copied. Share it only if you choose.'; }
 catch { document.querySelector('#copy-status').textContent='Copy is unavailable in this browser. You can select and copy the estimate above.'; }
});
