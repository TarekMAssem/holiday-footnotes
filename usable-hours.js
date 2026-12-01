'use strict';
const hForm = document.querySelector('#hours-form');
const hNums = ['nights', 'inTransfer', 'outTransfer', 'buffer', 'sleep'];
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
  let safe = numsOk && timesOk, awake = 0, ground = 0, start = 0, sleepAll = 0, days = 0;
  if (safe) {
    days = n.nights + 1;
    start = Math.max(t.arrive + n.inTransfer, t.checkin);
    const end = t.depart - n.outTransfer - n.buffer;
    ground = (end + n.nights * 1440 - start) / 60;
    sleepAll = n.sleep * n.nights;
    awake = ground - sleepAll;
    safe = ground > 0 && awake > 0 && Number.isFinite(awake);
  }
  document.querySelector('.we-total').hidden = !safe;
  document.querySelector('#hours-error').hidden = safe;
  document.querySelector('.hf-breakdown').hidden = !safe;
  document.querySelector('#copy-status').textContent = '';
  document.querySelector('#copy-comparison').disabled = !safe;
  if (!safe) return;
  document.querySelector('#cost-ground').textContent = fh(ground);
  document.querySelector('#cost-sleep').textContent = fh(sleepAll);
  document.querySelector('#cost-perday').textContent = fh(awake / days);
  document.querySelector('#cost-day1').textContent = fmtTime(start);
  document.querySelector('#awake').textContent = awake.toFixed(1);
  document.querySelector('#verdict').textContent = `That is about ${(awake / days).toFixed(1)} awake hours a day across ${days} days, after sleep and the journeys in and out.`;
}
hForm.addEventListener('input', updateHours);
hForm.addEventListener('reset', () => setTimeout(updateHours, 0));
hForm.addEventListener('submit', e => e.preventDefault());
updateHours();
document.querySelector('#copy-comparison').addEventListener('click', async () => {
  const summary = `My Holiday Footnotes usable hours estimate\n${document.querySelector('#awake').textContent} awake hours on the ground\n${document.querySelector('#verdict').textContent}\nMy inputs, not a timetable. No bookings.\nTool: https://holiday-footnotes.pages.dev/usable-hours-test`;
  try { await navigator.clipboard.writeText(summary); document.querySelector('#copy-status').textContent = 'Estimate copied. Share it only if you choose.'; }
  catch { document.querySelector('#copy-status').textContent = 'Copy is unavailable in this browser. You can select and copy the estimate above.'; }
});
