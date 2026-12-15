'use strict';
/* The usable hours test */
(function(){
const root = document.getElementById('uh');
if(!root) return;

const hForm = document.getElementById('uh-hours-form');
const hNums = ['nights', 'inTransfer', 'outTransfer', 'buffer', 'sleep', 'delay'];
const hTimes = ['arrive', 'checkin', 'depart'];
const toMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
const fmtTime = m => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
const fh = n => `${n.toFixed(1)} hours`;
function updateHours() {
  const raw = Object.fromEntries(hNums.concat(hTimes).map(k => [k, hForm.elements[k].value]));
  const n = Object.fromEntries(hNums.map(k => [k, Number(raw[k])]));
  const t = Object.fromEntries(hTimes.map(k => [k, toMin(raw[k])]));
  const numsOk = hNums.every(k => raw[k].trim() !== '' && Number.isFinite(n[k]) && n[k] >= 0)
    && Number.isInteger(n.nights) && n.nights >= 1 && n.nights <= 60 && n.sleep <= 24;
  const timesOk = hTimes.every(k => Number.isFinite(t[k]));
  let safe = numsOk && timesOk, awake = 0, ground = 0, start = 0, sleepAll = 0, days = 0, lost = 0;
  if (safe) {
    days = n.nights + 1;
    const end = t.depart - n.outTransfer - n.buffer;
    const start0 = Math.max(t.arrive + n.inTransfer, t.checkin);
    start = Math.max(t.arrive + n.delay + n.inTransfer, t.checkin);
    const ground0 = (end + n.nights * 1440 - start0) / 60;
    ground = (end + n.nights * 1440 - start) / 60;
    sleepAll = n.sleep * n.nights;
    awake = Math.max(0, ground - sleepAll);
    lost = Math.max(0, ground0 - ground);
    safe = ground > 0 && Number.isFinite(awake);
  }
  document.getElementById('uh-awake').closest('.we-total').hidden = !safe;
  document.getElementById('uh-hours-error').hidden = safe;
  document.getElementById('uh-hours-breakdown').closest('.hf-breakdown').hidden = !safe;
  document.getElementById('uh-copy-status').textContent = '';
  document.getElementById('uh-copy-comparison').disabled = !safe;
  if (!safe) return;
  document.getElementById('uh-cost-ground').textContent = fh(ground);
  document.getElementById('uh-cost-sleep').textContent = fh(sleepAll);
  document.getElementById('uh-cost-perday').textContent = fh(awake / days);
  document.getElementById('uh-cost-day1').textContent = fmtTime(start);
  document.getElementById('uh-awake').textContent = awake.toFixed(1);
  const lostEl = document.getElementById('uh-cost-delay');
  if (lostEl) {
    lostEl.textContent = lost > 0
      ? `${fh(lost)} (${((lost / (awake + lost)) * 100).toFixed(0)}% of the awake time you would have had)`
      : (n.delay > 0
        ? 'No usable time lost: the delay is absorbed by the wait before check-in'
        : 'None: no delay entered');
  }
  document.getElementById('uh-verdict').textContent = lost > 0
    ? `That is about ${(awake / days).toFixed(1)} awake hours a day across ${days} days, after sleep, the journeys in and out, and ${fh(lost)} lost to the delay.`
    : `That is about ${(awake / days).toFixed(1)} awake hours a day across ${days} days, after sleep and the journeys in and out.`;
}
hForm.addEventListener('input', updateHours);
hForm.addEventListener('reset', () => setTimeout(updateHours, 0));
hForm.addEventListener('submit', e => e.preventDefault());
updateHours();
document.getElementById('uh-copy-comparison').addEventListener('click', async () => {
  const summary = `My Holiday Footnotes usable hours estimate\n${document.getElementById('uh-awake').textContent} awake hours on the ground\n${document.getElementById('uh-verdict').textContent}\nMy inputs, not a timetable. No bookings.\nTool: https://holiday-footnotes.pages.dev/city-break-cost-calculator#uh`;
  try { await navigator.clipboard.writeText(summary); document.getElementById('uh-copy-status').textContent = 'Estimate copied. Share it only if you choose.'; }
  catch { document.getElementById('uh-copy-status').textContent = 'Copy is unavailable in this browser. You can select and copy the estimate above.'; }
});

})();

/* The airport transfer test */
(function(){
const root = document.getElementById('tr');
if(!root) return;

const tForm = document.getElementById('tr-transfer-form');
const tKeys = ['people','trips','aFare','aShared','aMin','bFare','bShared','bMin'];
const tMoney = n => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR'}).format(n);
const tHours = n => `${n.toFixed(1)} hours`;
function updateTransfer() {
  const raw = Object.fromEntries(tKeys.map(k => [k, tForm.elements[k].value]));
  const n = Object.fromEntries(tKeys.map(k => [k, Number(raw[k])]));
  const safe = tKeys.every(k => raw[k].trim() !== '' && Number.isFinite(n[k]) && n[k] >= 0)
    && Number.isInteger(n.people) && n.people >= 1 && n.people <= 50
    && Number.isInteger(n.trips) && n.trips >= 1 && n.trips <= 20;
  document.getElementById('tr-diff').closest('.we-total').hidden = !safe;
  document.getElementById('tr-tr-error').hidden = safe;
  document.getElementById('tr-tr-breakdown').closest('.hf-breakdown').hidden = !safe;
  document.getElementById('tr-copy-status').textContent = '';
  document.getElementById('tr-copy-comparison').disabled = !safe;
  if (!safe) return;
  const a = (n.aFare * n.people + n.aShared) * n.trips;
  const b = (n.bFare * n.people + n.bShared) * n.trips;
  const ta = n.aMin * n.trips / 60, tb = n.bMin * n.trips / 60;
  const d = b - a, saved = ta - tb;
  document.getElementById('tr-cost-a').textContent = tMoney(a);
  document.getElementById('tr-cost-b').textContent = tMoney(b);
  document.getElementById('tr-time-a').textContent = tHours(ta);
  document.getElementById('tr-time-b').textContent = tHours(tb);
  document.getElementById('tr-per-hour').textContent = (d > 0 && saved > 0) ? tMoney(d / saved) : 'Not applicable';
  document.getElementById('tr-diff').closest('.we-total').querySelector('span').textContent = d >= 0 ? 'Option B costs more than option A by' : 'Option B costs less than option A by';
  document.getElementById('tr-diff').textContent = tMoney(Math.abs(d));
  const j = `${n.trips} ${n.trips === 1 ? 'journey' : 'journeys'}`;
  const money = d > 0 ? `Option B costs ${tMoney(d)} more` : d < 0 ? `Option B costs ${tMoney(-d)} less` : 'The two options cost the same';
  const time = saved > 0 ? `saves ${tHours(saved)} of travel` : saved < 0 ? `adds ${tHours(-saved)} of travel` : 'takes the same time';
  document.getElementById('tr-verdict').textContent = `${money} and ${time} over ${j}.`;
}
tForm.addEventListener('input', updateTransfer);
tForm.addEventListener('reset', () => setTimeout(updateTransfer, 0));
tForm.addEventListener('submit', e => e.preventDefault());
updateTransfer();
document.getElementById('tr-copy-comparison').addEventListener('click', async () => {
  const summary = `My Holiday Footnotes transfer comparison\n${document.getElementById('tr-verdict').textContent}\nMy inputs, not live prices. No bookings.\nTool: https://holiday-footnotes.pages.dev/transfer-test`;
  try { await navigator.clipboard.writeText(summary); document.getElementById('tr-copy-status').textContent = 'Comparison copied. Share it only if you choose.'; }
  catch { document.getElementById('tr-copy-status').textContent = 'Copy is unavailable in this browser. You can select and copy the comparison above.'; }
});

})();

/* The city pass test */
(function(){
const root = document.getElementById('cp');
if(!root) return;

const passForm = document.getElementById('cp-pass-form');
const passKeys = ['passPrice', 'passDays', 'resFee', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
const priceKeys = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
const passMoney = n => new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR'}).format(n);

function updatePass() {
  const raw = Object.fromEntries(passKeys.map(k => [k, passForm.elements[k].value]));
  const n = Object.fromEntries(passKeys.map(k => [k, Number(raw[k])]));
  const valid = passKeys.every(k => raw[k].trim() !== '' && Number.isFinite(n[k]) && n[k] >= 0)
    && Number.isInteger(n.passDays) && n.passDays >= 1 && n.passDays <= 30;

  const prices = priceKeys.map(k => n[k]);
  const count = prices.filter(p => p > 0).length;
  const door = prices.reduce((a, b) => a + b, 0);
  const fees = n.resFee * count;
  const doorTotal = door + fees;
  const diff = n.passPrice - doorTotal;
  const perPlace = count > 0 ? n.passPrice / count : null;
  const avg = count > 0 ? door / count : 0;

  const safe = valid && Number.isFinite(diff);
  document.getElementById('cp-diff').closest('.we-total').hidden = !safe;
  document.getElementById('cp-pass-error').hidden = safe;
  document.getElementById('cp-pass-breakdown').closest('.hf-breakdown').hidden = !safe;
  document.getElementById('cp-copy-status').textContent = '';
  document.getElementById('cp-copy-comparison').disabled = !safe;
  if (!safe) return;

  document.getElementById('cp-cost-door').textContent = passMoney(door);
  document.getElementById('cp-cost-fees').textContent = fees > 0 ? passMoney(fees) : 'None entered';
  document.getElementById('cp-cost-pass').textContent = passMoney(n.passPrice);
  document.getElementById('cp-cost-per-place').textContent = perPlace === null ? 'No places entered' : passMoney(perPlace);

  document.getElementById('cp-diff').textContent = passMoney(Math.abs(diff));

  const placesText = `${count} ${count === 1 ? 'place' : 'places'}`;
  let verdict;
  if (count === 0) {
    verdict = 'No places entered yet: the pass costs ' + passMoney(n.passPrice) + ' with nothing to compare it against. Add the door prices of the places you would really visit.';
  } else if (diff > 0) {
    verdict = `The door is ${passMoney(diff)} cheaper than the pass for ${placesText}` + (fees > 0 ? `, even with ${passMoney(fees)} of reservation fees` : '') + '.';
    if (avg > 0) {
      const extra = Math.ceil(diff / avg);
      verdict += ` You would need about ${extra} more ${extra === 1 ? 'place' : 'places'} at roughly ${passMoney(avg)} each for the pass to pay for itself.`;
    }
  } else if (diff === 0) {
    verdict = `The pass and the door cost the same for ${placesText}. That makes the pass a decision about convenience, not money.`;
  } else {
    verdict = `The pass is ${passMoney(-diff)} cheaper than the door for ${placesText}` + (fees > 0 ? `, including ${passMoney(fees)} of reservation fees` : '') + '.';
    verdict += ' That holds only if you use it for every place you listed.';
  }
  document.getElementById('cp-verdict').textContent = verdict;
}

passForm.addEventListener('input', updatePass);
passForm.addEventListener('reset', () => setTimeout(updatePass, 0));
passForm.addEventListener('submit', e => e.preventDefault());
updatePass();

document.getElementById('cp-copy-comparison').addEventListener('click', async () => {
  const summary = `My Holiday Footnotes city pass comparison\n${document.getElementById('cp-diff').textContent} difference between the pass and the door\n${document.getElementById('cp-verdict').textContent}\n${Array.from(document.querySelectorAll('#cp-pass-breakdown div')).map(x => x.innerText.replace(/\n/g, ': ')).join('\n')}\nMy inputs, not live prices. No bookings.\nTool: https://holiday-footnotes.pages.dev/city-break-cost-calculator#cp`;
  try {
    await navigator.clipboard.writeText(summary);
    document.getElementById('cp-copy-status').textContent = 'Comparison copied. Share it only if you choose.';
  } catch {
    document.getElementById('cp-copy-status').textContent = 'Copy is unavailable in this browser. You can select and copy the comparison above.';
  }
});

})();

/* The cheaper room test */
(function(){
const root = document.getElementById('rl');
if(!root) return;

const beForm = document.getElementById('rl-break-even-form');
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
  document.getElementById('rl-net').closest('.we-total').hidden = !safe;
  document.getElementById('rl-be-error').hidden = safe;
  document.getElementById('rl-be-breakdown').closest('.hf-breakdown').hidden = !safe;
  document.getElementById('rl-copy-status').textContent = '';
  document.getElementById('rl-copy-comparison').disabled = !safe;
  if (!safe) return;
  document.getElementById('rl-cost-saving').textContent = beMoney(saved);
  document.getElementById('rl-cost-travel').textContent = beMoney(travel);
  document.getElementById('rl-cost-time').textContent = beHours(extraMinutes / 60);
  document.getElementById('rl-cost-breakeven').textContent = breakEvenTrips === null ? 'No fare to recover' : `${(Math.round(breakEvenTrips * 10) / 10)} per day`;
  document.getElementById('rl-net').textContent = beMoney(net);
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
  document.getElementById('rl-verdict').textContent = verdict;
}
beForm.addEventListener('input', updateBreakEven);
beForm.addEventListener('reset', () => setTimeout(updateBreakEven, 0));
beForm.addEventListener('submit', e => e.preventDefault());
updateBreakEven();

document.getElementById('rl-copy-comparison').addEventListener('click', async () => {
  const summary = `My Holiday Footnotes room-location comparison\n${document.getElementById('rl-net').textContent} net difference\n${document.getElementById('rl-verdict').textContent}\n${Array.from(document.querySelectorAll('#rl-be-breakdown div')).map(x => x.innerText.replace(/\n/g, ': ')).join('\n')}\nMy inputs, not live prices. No bookings.\nTool: https://holiday-footnotes.pages.dev/city-break-cost-calculator#rl`;
  try { await navigator.clipboard.writeText(summary); document.getElementById('rl-copy-status').textContent = 'Comparison copied. Share it only if you choose.'; }
  catch { document.getElementById('rl-copy-status').textContent = 'Copy is unavailable in this browser. You can select and copy the comparison above.'; }
});

})();

/* The city tax test */
(function(){
const root = document.getElementById('ct');
if(!root) return;
const form = document.getElementById('ct-form');
const el = id => document.getElementById(id);
const eur = n => '€' + n.toFixed(2);
function update(){
  const v = k => form.elements[k].value;
  const nights = Number(v('nights')), people = Number(v('people')), room = Number(v('room'));
  const flat = Number(v('flat')), pct = Number(v('percent'));
  const model = form.elements.model.value;
  const nums = [nights, people, room, flat, pct];
  const safe = nums.every(n => Number.isFinite(n) && n >= 0)
    && Number.isInteger(nights) && nights >= 1 && nights <= 60
    && Number.isInteger(people) && people >= 1 && people <= 20
    && pct <= 100;
  document.getElementById('ct-total').closest('.we-total').hidden = !safe;
  el('ct-error').hidden = safe;
  document.getElementById('ct-bd').closest('.hf-breakdown').hidden = !safe;
  if(!safe) return;
  const flatTotal = flat * people * nights;
  const pctTotal = room * nights * (pct / 100);
  const active = model === 'flat' ? flatTotal : pctTotal;
  const roomSpend = room * nights;
  el('ct-total').textContent = eur(active);
  const diff = Math.abs(flatTotal - pctTotal);
  el('ct-verdict').textContent = diff < 0.005
    ? 'Both models come to the same figure with these numbers.'
    : 'Under the ' + (model === 'flat' ? 'per-person' : 'percentage') + ' model the stay costs ' + eur(active)
      + ', which is ' + eur(diff) + (active > (model === 'flat' ? pctTotal : flatTotal) ? ' more' : ' less')
      + ' than the other model with the same numbers.';
  el('ct-flat-total').textContent = eur(flatTotal) + ' (' + people + ' people, ' + nights + ' nights)';
  el('ct-pct-total').textContent = eur(pctTotal) + ' (' + pct + '% of ' + eur(roomSpend) + ' of room)';
  el('ct-extra-night').textContent = model === 'flat'
    ? eur(flat * people) + ' under this model; ' + eur(room * (pct / 100)) + ' under the other'
    : eur(room * (pct / 100)) + ' under this model; ' + eur(flat * people) + ' under the other';
  el('ct-extra-person').textContent = model === 'flat'
    ? eur(flat * nights) + ' under this model; nothing under the other'
    : 'Nothing under this model; ' + eur(flat * nights) + ' under the other';
  el('ct-share').textContent = roomSpend > 0 ? (active / roomSpend * 100).toFixed(1) + '%' : 'Not applicable with a zero room price';
}
form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('input', update);
form.addEventListener('change', update);
form.addEventListener('reset', () => setTimeout(update, 0));
update();
})();
