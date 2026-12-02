/* Spoločné pre všetky stránky: prepínač témy, animácie, odpočet, kód, živé čísla z Discordu,
 * poradie na úvodnej stránke, stav Kicku a najnovšie video. Mená hráčov vždy cez textContent. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var m0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  var sk = new Intl.NumberFormat('sk-SK');
  var ADJ = ['Januárové', 'Februárové', 'Marcové', 'Aprílové', 'Májové', 'Júnové', 'Júlové', 'Augustové', 'Septembrové', 'Októbrové', 'Novembrové', 'Decembrové'];

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function el(tag, cls, text) { var n = d.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = String(text); } return n; }
  function setText(s, t) { $$(s).forEach(function (n) { n.textContent = t; }); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* ---------- téma: posuvný prepínač (tmavá je predvolená, voľba sa pamätá) ---------- */
  var sw = $('#theme');
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) { /* súkromný režim */ }
    if (sw) { sw.setAttribute('aria-checked', String(t === 'light')); }
  }
  if (sw) {
    sw.setAttribute('aria-checked', String(root.dataset.theme === 'light'));
    sw.addEventListener('click', function () {
      var next = root.dataset.theme === 'light' ? 'dark' : 'light';
      if (!d.startViewTransition || calm) { setTheme(next); return; }
      var r = sw.getBoundingClientRect();
      root.style.setProperty('--tx', (r.left + r.width / 2) + 'px');
      root.style.setProperty('--ty', (r.top + r.height / 2) + 'px');
      d.startViewTransition(function () { setTheme(next); });
    });
  }

  /* ---------- logo, ktoré sa nenačíta, sa skryje aj s rámčekom ---------- */
  $$('img.lg,.blogo img').forEach(function (img) {
    var hide = function () { (img.closest('.blogo') || img).hidden = true; };
    if (img.complete && !img.naturalWidth) { hide(); } else { img.addEventListener('error', hide); }
  });

  /* ---------- aktívna položka v menu ---------- */
  var here = location.pathname.replace(/index\.html$/, '');
  $$('.links a').forEach(function (a) {
    if (a.getAttribute('href').indexOf('#') === -1 && a.pathname === here) { a.setAttribute('aria-current', 'page'); }
  });

  /* ---------- otázky: plynulé otvorenie a zatvorenie v každom prehliadači ---------- */
  $$('details').forEach(function (box) {
    var head = $('summary', box), body = head && head.nextElementSibling;
    if (!body || calm || !body.animate) { return; }
    head.addEventListener('click', function (e) {
      e.preventDefault();
      if (box.dataset.busy) { return; }
      var opening = !box.open;
      if (opening) { box.open = true; }
      box.classList.toggle('closing', !opening);
      var cs = getComputedStyle(body);
      var shut = { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 };
      var full = { height: body.offsetHeight + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1 };
      box.dataset.busy = '1';
      body.style.overflow = 'hidden';
      var anim = body.animate(opening ? [shut, full] : [full, shut], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' });
      anim.onfinish = anim.oncancel = function () {
        body.style.overflow = '';
        if (!opening) { box.open = false; box.classList.remove('closing'); }
        delete box.dataset.busy;
      };
    });
  });

  /* ---------- objavenie pri skrolovaní ---------- */
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.sec-t,.card,.step,.tiles li,.cmp-scroll,.risk,.vsteps li,.faq details').forEach(function (n) {
      n.style.setProperty('--i', Math.min(Array.prototype.indexOf.call(n.parentNode.children, n), 5));
      n.classList.add('rv');
      io.observe(n);
    });
  }

  /* ---------- kopírovanie kódu ---------- */
  $$('[data-copy]').forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      var done = function (text, ok) {
        btn.textContent = text; btn.classList.toggle('ok', ok);
        setTimeout(function () { btn.textContent = label; btn.classList.remove('ok'); }, 1600);
      };
      if (!navigator.clipboard) { done('Stlač Ctrl+C', false); return; }
      navigator.clipboard.writeText(btn.getAttribute('data-copy')).then(function () { done('Skopírované', true); }, function () { done('Stlač Ctrl+C', false); });
    });
  });

  /* ---------- odpočet do konca mesiaca (UTC, rovnako ako leaderboard) ---------- */
  var raceEnd = null;
  function tick() {
    var now = new Date();
    var end = raceEnd || Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
    var left = Math.max(0, Math.floor((end - now) / 1000));
    var parts = { d: Math.floor(left / 86400), h: Math.floor((left % 86400) / 3600), m: Math.floor((left % 3600) / 60), s: left % 60 };
    $$('[data-countdown]').forEach(function (box) {
      Object.keys(parts).forEach(function (k) { var n = $('[data-' + k + ']', box); if (n) { n.textContent = pad(parts[k]); } });
    });
  }
  setText('[data-year]', new Date().getUTCFullYear());
  setText('[data-race-name]', ADJ[new Date().getUTCMonth()] + ' preteky');
  if ($('[data-countdown]')) { tick(); setInterval(tick, 1000); }

  /* ---------- veľká suma sa pri načítaní dopočíta ---------- */
  $$('[data-count]').forEach(function (n) {
    var target = num(n.textContent.replace(/[^\d]/g, ''));
    if (calm || !target) { return; }
    var t0 = performance.now(), dur = 1300;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      n.textContent = m0.format(Math.round(target * e / 100) * 100);
      if (p < 1) { requestAnimationFrame(step); } else { n.textContent = m0.format(target); }
    })(t0);
  });

  /* ---------- Discord: živý počet členov a online (verejné API pozvánky) ---------- */
  if ($('[data-members],[data-online]')) {
    fetch('https://discord.com/api/v10/invites/otocky?with_counts=true')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j) { return; }
        if (num(j.approximate_member_count) > 0) { setText('[data-members]', sk.format(j.approximate_member_count)); }
        if (num(j.approximate_presence_count) > 0) { setText('[data-online]', sk.format(j.approximate_presence_count)); }
      }).catch(function () { /* ostanú čísla z HTML */ });
  }

  /* ---------- poradie v hero: top 5 z Roobetu, pruh = wager oproti prvému ---------- */
  var rows = $('#race-rows');
  var FALLBACK_PRIZES = [35000, 10000, 7000, 5000, 3000];
  function drawRace(data) {
    var b = data && data.boards && data.boards.roobet;
    var list = b && Array.isArray(b.rows) && b.rows.length ? b.rows : null;
    var prizes = b && Array.isArray(b.prizes) && b.prizes.length ? b.prizes : FALLBACK_PRIZES;
    var top = list ? num(list[0].wagered) : 0;
    rows.textContent = '';
    rows.classList.remove('go');
    for (var i = 0; i < 5; i++) {
      var r = list && list[i];
      var li = el('li', 'rr' + (i === 0 ? ' first' : ''));
      li.style.setProperty('--i', i);
      li.appendChild(el('span', 'rk', i + 1));
      li.appendChild(el('span', 'nm', r ? r.user : 'Voľné miesto'));
      li.appendChild(el('span', 'pz', m0.format(num(r && r.prize != null ? r.prize : prizes[i]))));
      var bar = el('span', 'bar'), fill = el('i');
      fill.style.setProperty('--w', r && top ? Math.max(4, Math.round(num(r.wagered) / top * 100)) : 0);
      bar.appendChild(fill); li.appendChild(bar);
      rows.appendChild(li);
    }
    var paid = b ? num(b.paidPlaces) : 0;
    var cut = list && paid && list.length >= paid ? list[paid - 1] : null;
    setText('[data-race-cut]', !data ? 'Živé poradie sa teraz nepodarilo načítať. Výhry za prvých päť miest platia.'
      : cut ? 'Na platené miesto teraz stačí pretočiť ' + m0.format(num(cut.wagered)) + '.'
      : 'Platené miesta sú ešte voľné. Stačí akákoľvek stávka.');
    if (data && data.endsAt && !isNaN(Date.parse(data.endsAt))) { raceEnd = Date.parse(data.endsAt); }
    var mi = data && data.month ? Number(data.month.slice(5, 7)) - 1 : new Date().getUTCMonth();
    setText('[data-race-name]', ADJ[mi] + ' preteky');
    // dva snímky, aby prehliadač stihol vykresliť nulovú šírku a pruhy sa rozbehli
    requestAnimationFrame(function () { requestAnimationFrame(function () { rows.classList.add('go'); }); });
  }
  function loadRace() {
    fetch('api/leaderboard.php', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.json(); })
      .then(drawRace, function () { drawRace(null); });
  }
  if (rows) { loadRace(); setInterval(loadRace, 5 * 60 * 1000); }

  /* ---------- Kick: vysiela práve teraz? (api/kick.json je na Verceli presmerované na Kick) ---------- */
  var kick = $('[data-kick]');
  function loadKick() {
    fetch('api/kick.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (c) {
      if (!c) { return; }
      var ls = c.livestream, live = !!ls;
      kick.classList.toggle('on', live);
      $$('[data-kick-state]').forEach(function (n) {
        n.hidden = false;
        n.textContent = live ? 'Naživo, ' + sk.format(num(ls.viewer_count != null ? ls.viewer_count : ls.viewers)) + ' divákov' : 'Teraz offline';
      });
      if (live) {
        if (ls.session_title) { setText('[data-kick-title]', ls.session_title); }
        setText('[data-kick-sub]', 'Práve streamujem. Príď sa pozrieť.');
      }
    }).catch(function () { /* karta ostane bez stavu */ });
  }
  if (kick) { loadKick(); setInterval(loadKick, 2 * 60 * 1000); }

  /* ---------- YouTube: najnovšie video z RSS kanála (api/yt.xml) ---------- */
  var yt = $('[data-yt]');
  if (yt) {
    fetch('api/yt.xml').then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.text(); }).then(function (xml) {
      var e = $('entry', new DOMParser().parseFromString(xml, 'text/xml'));
      var id = e ? (e.getElementsByTagName('yt:videoId')[0] || {}).textContent || '' : '';
      if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) { return; }
      var days = Math.floor((Date.now() - Date.parse((e.getElementsByTagName('published')[0] || {}).textContent)) / 86400000);
      var img = $('img', yt);
      yt.href = 'https://www.youtube.com/watch?v=' + id;
      img.src = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
      img.hidden = false;
      setText('[data-yt-title]', (e.getElementsByTagName('title')[0] || {}).textContent || 'Najnovšie video');
      $$('[data-yt-ago]').forEach(function (n) {
        n.hidden = isNaN(days);
        n.textContent = days < 1 ? 'Nové dnes' : days === 1 ? 'Nové včera' : 'Pred ' + days + ' dňami';
      });
    }).catch(function () { /* karta ostane ako odkaz na kanál */ });
  }
})();
