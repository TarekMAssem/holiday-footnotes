'use strict';
const passForm = document.querySelector('#pass-form');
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
  document.querySelector('.we-total').hidden = !safe;
  document.querySelector('#pass-error').hidden = safe;
  document.querySelector('.hf-breakdown').hidden = !safe;
  document.querySelector('#copy-status').textContent = '';
  document.querySelector('#copy-comparison').disabled = !safe;
  if (!safe) return;

  document.querySelector('#cost-door').textContent = passMoney(door);
  document.querySelector('#cost-fees').textContent = fees > 0 ? passMoney(fees) : 'None entered';
  document.querySelector('#cost-pass').textContent = passMoney(n.passPrice);
  document.querySelector('#cost-per-place').textContent = perPlace === null ? 'No places entered' : passMoney(perPlace);

  document.querySelector('#diff').textContent = passMoney(Math.abs(diff));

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
  document.querySelector('#verdict').textContent = verdict;
}

passForm.addEventListener('input', updatePass);
passForm.addEventListener('reset', () => setTimeout(updatePass, 0));
passForm.addEventListener('submit', e => e.preventDefault());
updatePass();

document.querySelector('#copy-comparison').addEventListener('click', async () => {
  const summary = `My Holiday Footnotes city pass comparison\n${document.querySelector('#diff').textContent} difference between the pass and the door\n${document.querySelector('#verdict').textContent}\n${Array.from(document.querySelectorAll('#pass-breakdown div')).map(x => x.innerText.replace(/\n/g, ': ')).join('\n')}\nMy inputs, not live prices. No bookings.\nTool: https://holiday-footnotes.pages.dev/city-pass-break-even.html`;
  try {
    await navigator.clipboard.writeText(summary);
    document.querySelector('#copy-status').textContent = 'Comparison copied. Share it only if you choose.';
  } catch {
    document.querySelector('#copy-status').textContent = 'Copy is unavailable in this browser. You can select and copy the comparison above.';
  }
});
