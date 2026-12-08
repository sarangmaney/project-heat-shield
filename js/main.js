// Main: loading, navigation, render loop and presenter controls.
(function () {
  const HS = window.HS, $ = HS.$;
  const fx = $('#fx'), fc = fx.getContext('2d');

  function resetLayers() {
    HS.photo.s = Object.assign(HS.photo.s, HS.photo.fresh());
    HS.globe.s = Object.assign(HS.globe.s, HS.globe.fresh());
    HS.map.s = Object.assign(HS.map.s, HS.map.fresh());
    HS.leaf.s = Object.assign(HS.leaf.s, HS.leaf.fresh());
  }
  function scene() { return HS.scenes[HS.si]; }
  function showInfo() {
    const sc = scene(), st = sc.steps[HS.ki];
    const inf = typeof st.info === 'function' ? st.info() : st.info;
    HS.info(inf, '<b>' + sc.q + '</b>');
    $('#hud-step').textContent = sc.id + '.' + (HS.ki + 1);
    $('#hud-flag').textContent = [HS.frozen ? 'still' : '', HSD.evidence === 'measured' ? 'notebook' : ''].filter(Boolean).join(' · ');
    $('#ctl').classList.toggle('still', HS.frozen);
  }
  function enter(sc) { sc.dom.style.display = 'block'; sc.L = sc.local ? sc.local() : {}; if (sc.enter) sc.enter(); }
  function leave(sc) { if (sc.leave) sc.leave(); sc.dom.style.display = 'none'; sc.dom.querySelectorAll('.on:not(.keep)').forEach(n => n.classList.remove('on')); }

  // Jump anywhere: replay the whole story up to that step, instantly, so the screen is exactly right.
  HS.jump = function (si, ki) {
    HS.flush();
    HS.tweens = []; HS.timers = [];
    document.body.classList.add('noanim'); $('#stage').classList.add('noanim');
    HS.instant = true;
    HS.scenes.forEach(leave);
    resetLayers(); HS.prevScene = null; HS.prevA.v = 0;
    for (let s = 0; s <= si; s++) {
      const sc = HS.scenes[s]; enter(sc);
      const last = s === si ? ki : sc.steps.length - 1;
      for (let k = 0; k <= last; k++) sc.steps[k].run(sc.L, sc);
      if (s < si) leave(sc);
    }
    HS.instant = false;
    HS.si = si; HS.ki = ki;
    HS.jumping = true; HS.lastInfoReset(); showInfo(); HS.jumping = false;
    requestAnimationFrame(() => requestAnimationFrame(() => { document.body.classList.remove('noanim'); $('#stage').classList.remove('noanim'); }));
    try { history.replaceState(null, '', '#' + scene().id + '.' + (ki + 1)); } catch (e) { }
  };
  HS.next = function () {
    HS.flush();
    const sc = scene();
    if (HS.ki + 1 < sc.steps.length) { HS.ki++; sc.steps[HS.ki].run(sc.L, sc); }
    else if (HS.si + 1 < HS.scenes.length) {
      // keep the old scene's overlay for a moment so the join is a camera move, not a cut
      HS.prevScene = sc; HS.prevA.v = 1; HS.tw(HS.prevA, { v: 0 }, 0.9, 'io2');
      HS.after(0.95, () => { if (HS.prevScene === sc) HS.prevScene = null; });
      sc.dom.querySelectorAll('.on:not(.keep)').forEach(n => n.classList.remove('on'));
      const old = sc; setTimeout(() => { if (scene() !== old) old.dom.style.display = 'none'; }, 900);
      if (sc.leave) sc.leave();
      HS.si++; HS.ki = 0;
      const n = scene(); enter(n); n.steps[0].run(n.L, n);
    } else return;
    showInfo();
    try { history.replaceState(null, '', '#' + scene().id + '.' + (HS.ki + 1)); } catch (e) { }
  };
  HS.prev = function () {
    if (HS.ki > 0) HS.jump(HS.si, HS.ki - 1);
    else if (HS.si > 0) HS.jump(HS.si - 1, HS.scenes[HS.si - 1].steps.length - 1);
  };
  HS.replay = function () {
    const si = HS.si, ki = HS.ki;
    if (ki > 0) HS.jump(si, ki - 1); else if (si > 0) HS.jump(si - 1, HS.scenes[si - 1].steps.length - 1); else { HS.jump(0, 0); return; }
    setTimeout(() => HS.next(), 60);
  };

  HS.render = function () {
    HS.globe.draw(); HS.map.draw(); HS.photo.draw(); HS.leaf.draw();
    fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, 1920, 1080);
    if (HS.prevScene && HS.prevA.v > 0.01 && HS.prevScene.draw) {
      fc.save(); fc.globalAlpha = HS.prevA.v; HS.prevScene.draw(fc, HS.prevScene.L, HS.t); fc.restore();
    }
    const sc = scene();
    if (sc && sc.draw && HS.ki >= 0) { fc.save(); sc.draw(fc, sc.L, HS.t); fc.restore(); }
  };

  // ---- controls -----------------------------------------------------------
  function buildMenu() {
    const m = $('#menu'); m.innerHTML = '<h2>Scenes — press the number, or click</h2>';
    HS.scenes.forEach((sc, i) => {
      const r = HS.el(m, 'row' + (i === HS.si ? ' cur' : ''), '<span class="k">' + sc.id + '</span><span>' + sc.title + '</span><span class="q">' + sc.q + '</span>');
      r.onclick = () => { m.classList.remove('on'); HS.jump(i, 0); };
    });
  }
  $('#help').innerHTML = '<h2>Presenter controls</h2><table>' + [
    ['→  Space  PageDown  click', 'Next step'], ['←  PageUp', 'Previous step'], ['R', 'Replay this step'],
    ['P', 'Hold everything still / move again'], ['G', 'Scene list (then a number, or click)'], ['B', 'Black screen'],
    ['E', 'Evidence wording: report / field notebook only'], ['F', 'Full screen'], ['H', 'This help']
  ].map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') + '</table>';

  let numBuf = '', numT = 0;
  addEventListener('keydown', e => {
    const k = e.key;
    if ($('#menu').classList.contains('on')) {
      if (/^[0-9]$/.test(k)) {
        numBuf += k; clearTimeout(numT);
        numT = setTimeout(() => { const i = HS.scenes.findIndex(s => String(s.id) === numBuf); numBuf = ''; if (i >= 0) { $('#menu').classList.remove('on'); HS.jump(i, 0); } }, 450);
      } else if (k === 'Escape' || k === 'g' || k === 'G') $('#menu').classList.remove('on');
      return;
    }
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); HS.next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); HS.prev(); }
    else if (k === 'r' || k === 'R') HS.replay();
    else if (k === 'p' || k === 'P') { HS.frozen = !HS.frozen; showInfo(); }
    else if (k === 'b' || k === 'B' || k === '.') $('#black').classList.toggle('on');
    else if (k === 'g' || k === 'G') { buildMenu(); $('#menu').classList.add('on'); $('#help').classList.remove('on'); }
    else if (k === 'h' || k === 'H' || k === '?') $('#help').classList.toggle('on');
    else if (k === 'Escape') { $('#help').classList.remove('on'); }
    else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { }); }
    else if (k === 'e' || k === 'E') { HSD.evidence = HSD.evidence === 'report' ? 'measured' : 'report'; HS.jump(HS.si, HS.ki); }
    else if (k === 'Home') HS.jump(0, 0);
  });
  $('#stage').addEventListener('click', e => { if (!$('#menu').classList.contains('on') && !$('#help').classList.contains('on')) HS.next(); });
  // the three small buttons: back, pause (hold everything still), next
  [['#ctl-back', () => HS.prev()], ['#ctl-pause', () => { HS.frozen = !HS.frozen; showInfo(); }], ['#ctl-next', () => HS.next()]].forEach(b => {
    $(b[0]).addEventListener('click', e => { e.stopPropagation(); e.currentTarget.blur(); b[1](); });
  });
  let hideT = 0;
  addEventListener('mousemove', () => { document.body.classList.remove('nocursor'); clearTimeout(hideT); hideT = setTimeout(() => document.body.classList.add('nocursor'), 2200); });

  ['globe', 'photo', 'leaf'].forEach(id => $('#' + id).addEventListener('webglcontextlost', e => {
    e.preventDefault();
    let n = []; try { n = JSON.parse(sessionStorage.getItem('hsReload') || '[]').filter(x => Date.now() - x < 60000); } catch (_) { }
    if (n.length >= 2) return;
    n.push(Date.now()); try { sessionStorage.setItem('hsReload', JSON.stringify(n)); } catch (_) { }
    setTimeout(() => location.reload(), 400);
  }));

  // ---- boot ---------------------------------------------------------------
  // Every photograph is used once in the deck. The downloads were started by the small script at the top of index.html.
  const PRE = window.HSPRE;
  const BOOT = HS.boot = [], mark = n => BOOT.push([n, Math.round(performance.now())]);
  HS.fit();
  Promise.all([
    ...Object.keys(PRE.img).map(n => PRE.img[n].then(im => { if (im) HS.img[n] = im; })),
    ...Object.keys(PRE.geo).map(n => PRE.geo[n].then(j => { if (j) HS.geo[n] = j; }))
  ]).then(() => {
    // a file is missing: do not start with holes in the deck
    if (PRE.failed.length) {
      $('#loading').innerHTML = '<div style="max-width:1100px;text-align:center;text-transform:none;letter-spacing:0;line-height:1.4"><div style="font-size:44px;font-weight:600;color:#f3efe6">' + PRE.failed.length + ' file' + (PRE.failed.length > 1 ? 's' : '') + ' did not arrive</div><div style="font-size:30px;margin-top:22px">Check the internet connection. Trying again in a few seconds.</div></div>';
      setTimeout(() => location.reload(), 6000);
      return;
    }
    // no graphics in this browser: say so plainly instead of a blank screen
    if (!document.createElement('canvas').getContext('webgl')) {
      $('#loading').innerHTML = '<div style="max-width:1100px;text-align:center;text-transform:none;letter-spacing:0;line-height:1.4"><div style="font-size:44px;font-weight:600;color:#f3efe6">This window cannot draw the presentation</div><div style="font-size:30px;margin-top:22px">Its graphics are switched off. Open the same link in Chrome or Safari, or restart this app.</div></div>';
      return;
    }
    mark('files'); HS.photo.init(); mark('photo'); HS.globe.init(); mark('globe'); HS.map.init(); mark('map'); HS.leaf.init(); mark('leaf');
    Object.keys(HS.img).forEach(n => { if (n !== 'earth' && !PRE.dom.includes(n)) HS.photo.addTexture(n, HS.img[n]); }); mark('textures');
    HS.scenes.forEach(sc => { sc.dom = HS.sceneDom(sc.id); if (sc.build) sc.build(sc.dom); }); mark('scenes');
    HS.fit();
    let si = 0, ki = 0;
    const m = /^#(\d+)\.(\d+)$/.exec(location.hash);
    if (m) { const i = HS.scenes.findIndex(s => String(s.id) === m[1]); if (i >= 0) { si = i; ki = Math.min(HS.scenes[i].steps.length - 1, Math.max(0, +m[2] - 1)); } }
    HS.jump(si, ki); mark('jump');
    // every picture on every card is decoded, and one full frame is drawn, before the curtain lifts
    const pics = [...document.images].map(im => (im.complete ? Promise.resolve() : new Promise(r => { im.onload = im.onerror = r; })).then(() => Promise.race([im.decode ? im.decode().catch(() => { }) : 0, new Promise(r => setTimeout(r, 3000))])));
    Promise.all(pics).then(() => {
      HS.render(); mark('ready');
      requestAnimationFrame(() => { $('#loading').style.display = 'none'; requestAnimationFrame(HS.frame); });
    });
  });
})();
