'use strict';
const beForm = document.querySelector('#break-even-form');
const beKeys = ['nights', 'saving', 'tripCost', 'trips', 'minutes'];
const beMoney = n => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR'}).format(n);
const beHours = n => `${n.toFixed(1)} hours`;
function updateBreakEven() {
  const raw = Object.fromEntries(beKeys.map(k => [k, beForm.elements[k].value]));
  const n = Object.fromEntries(beKeys.map(k => [k, Number(raw[k])]));
  const valid = beKeys.every(k => raw[k].trim() !== '' && Number.isFinite(n[k]) && n[k] >= 0)
    && Number.isInteger(n.nights) && n.nights >= 1 && n.nights <= 60
    && n.trips <= 20;
  const days = n.nights + 1;
  const saved = n.saving * n.nights;
  const travel = n.tripCost * n.trips * days;
  const net = saved - travel;
  const extraMinutes = n.minutes * n.trips * days;
  const breakEvenTrips = n.tripCost > 0 ? saved / (n.tripCost * days) : null;
  const safe = valid && Number.isFinite(net);
  document.querySelector('.we-total').hidden = !safe;
  document.querySelector('#be-error').hidden = safe;
  document.querySelector('.hf-breakdown').hidden = !safe;
  document.querySelector('#copy-status').textContent = '';
  document.querySelector('#copy-comparison').disabled = !safe;
  if (!safe) return;
  document.querySelector('#cost-saving').textContent = beMoney(saved);
  document.querySelector('#cost-travel').textContent = beMoney(travel);
  document.querySelector('#cost-time').textContent = beHours(extraMinutes / 60);
  document.querySelector('#cost-breakeven').textContent = breakEvenTrips === null ? 'No fare to recover' : `${(Math.round(breakEvenTrips * 10) / 10)} per day`;
  document.querySelector('#net').textContent = beMoney(net);
  let verdict;
  if (n.tripCost === 0 && n.minutes === 0) {
    verdict = 'No extra travel cost or time entered: this is a room-price comparison only.';
  } else if (net > 0) {
    verdict = `The cheaper room is still ahead by ${beMoney(net)} over ${n.nights} ${n.nights === 1 ? 'night' : 'nights'}, and adds about ${beHours(extraMinutes / 60)} of travel.`;
  } else if (net === 0) {
    verdict = `The extra travel uses up the whole room saving: ${beMoney(0)} difference, plus ${beHours(extraMinutes / 60)} of extra travel.`;
  } else {
    verdict = `The extra travel costs ${beMoney(-net)} more than the room saves, and adds about ${beHours(extraMinutes / 60)} of travel.`;
  }
  document.querySelector('#verdict').textContent = verdict;
}
beForm.addEventListener('input', updateBreakEven);
beForm.addEventListener('reset', () => setTimeout(updateBreakEven, 0));
beForm.addEventListener('submit', e => e.preventDefault());
updateBreakEven();

document.querySelector('#copy-comparison').addEventListener('click', async () => {
  const summary = `My Holiday Footnotes room-location comparison\n${document.querySelector('#net').textContent} net difference\n${document.querySelector('#verdict').textContent}\n${Array.from(document.querySelectorAll('#be-breakdown div')).map(x => x.innerText.replace(/\n/g, ': ')).join('\n')}\nMy inputs, not live prices. No bookings.\nTool: https://holiday-footnotes.pages.dev/room-location-break-even.html`;
  try { await navigator.clipboard.writeText(summary); document.querySelector('#copy-status').textContent = 'Comparison copied. Share it only if you choose.'; }
  catch { document.querySelector('#copy-status').textContent = 'Copy is unavailable in this browser. You can select and copy the comparison above.'; }
});
