'use strict';
const tForm = document.querySelector('#transfer-form');
const tKeys = ['people','trips','aFare','aShared','aMin','bFare','bShared','bMin'];
const tMoney = n => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR'}).format(n);
const tHours = n => `${n.toFixed(1)} hours`;
function updateTransfer() {
  const raw = Object.fromEntries(tKeys.map(k => [k, tForm.elements[k].value]));
  const n = Object.fromEntries(tKeys.map(k => [k, Number(raw[k])]));
  const safe = tKeys.every(k => raw[k].trim() !== '' && Number.isFinite(n[k]) && n[k] >= 0)
    && Number.isInteger(n.people) && n.people >= 1 && n.people <= 50
    && Number.isInteger(n.trips) && n.trips >= 1 && n.trips <= 20;
  document.querySelector('.we-total').hidden = !safe;
  document.querySelector('#tr-error').hidden = safe;
  document.querySelector('.hf-breakdown').hidden = !safe;
  document.querySelector('#copy-status').textContent = '';
  document.querySelector('#copy-comparison').disabled = !safe;
  if (!safe) return;
  const a = (n.aFare * n.people + n.aShared) * n.trips;
  const b = (n.bFare * n.people + n.bShared) * n.trips;
  const ta = n.aMin * n.trips / 60, tb = n.bMin * n.trips / 60;
  const d = b - a, saved = ta - tb;
  document.querySelector('#cost-a').textContent = tMoney(a);
  document.querySelector('#cost-b').textContent = tMoney(b);
  document.querySelector('#time-a').textContent = tHours(ta);
  document.querySelector('#time-b').textContent = tHours(tb);
  document.querySelector('#per-hour').textContent = (d > 0 && saved > 0) ? tMoney(d / saved) : 'Not applicable';
  document.querySelector('.we-total span').textContent = d >= 0 ? 'Option B costs more than option A by' : 'Option B costs less than option A by';
  document.querySelector('#diff').textContent = tMoney(Math.abs(d));
  const j = `${n.trips} ${n.trips === 1 ? 'journey' : 'journeys'}`;
  const money = d > 0 ? `Option B costs ${tMoney(d)} more` : d < 0 ? `Option B costs ${tMoney(-d)} less` : 'The two options cost the same';
  const time = saved > 0 ? `saves ${tHours(saved)} of travel` : saved < 0 ? `adds ${tHours(-saved)} of travel` : 'takes the same time';
  document.querySelector('#verdict').textContent = `${money} and ${time} over ${j}.`;
}
tForm.addEventListener('input', updateTransfer);
tForm.addEventListener('reset', () => setTimeout(updateTransfer, 0));
tForm.addEventListener('submit', e => e.preventDefault());
updateTransfer();
document.querySelector('#copy-comparison').addEventListener('click', async () => {
  const summary = `My Holiday Footnotes transfer comparison\n${document.querySelector('#verdict').textContent}\nMy inputs, not live prices. No bookings.\nTool: https://holiday-footnotes.pages.dev/transfer-test`;
  try { await navigator.clipboard.writeText(summary); document.querySelector('#copy-status').textContent = 'Comparison copied. Share it only if you choose.'; }
  catch { document.querySelector('#copy-status').textContent = 'Copy is unavailable in this browser. You can select and copy the comparison above.'; }
});
