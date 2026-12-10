// Put the steps in story order. A step not rebuilt live would show its approved picture, so the story is always whole.
(function () {
  'use strict';
  const G = window.G, all = G.steps.slice();
  for (let n = 1; n <= 56; n++) if (!all.find(s => s.n === n) && (G.removed || []).indexOf(n) < 0) all.push({ id: '', n, pic: true });
  all.sort((a, b) => a.n - b.n);
  G.steps.length = 0; all.forEach(s => G.add(s));
})();
