/* Spoločné pre všetky stránky: téma, menu, kód, odpočet, živé čísla z Discordu,
 * živá tabuľa na úvodnej stránke, Kick a YouTube. Mená hráčov vždy cez textContent. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var ROOT = root.getAttribute('data-root') || '';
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

  /* ---------- téma: deň (žltý list) / noc (tmavá tabuľa), voľba sa pamätá ---------- */
  var themeBtn = $('#theme'), themeMeta = $('meta[name="theme-color"]');
  function paintMeta() { if (themeMeta) { themeMeta.content = root.dataset.theme === 'light' ? '#ffc21a' : '#100f0c'; } }
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) { /* súkromný režim */ }
    if (themeBtn) { themeBtn.setAttribute('aria-checked', String(t === 'light')); }
    paintMeta();
  }
  paintMeta();
  if (themeBtn) {
    themeBtn.setAttribute('aria-checked', String(root.dataset.theme === 'light'));
    themeBtn.addEventListener('click', function () {
      var next = root.dataset.theme === 'light' ? 'dark' : 'light';
      if (!d.startViewTransition || calm) { setTheme(next); return; }
      d.startViewTransition(function () { setTheme(next); });
    });
  }

  /* ---------- menu na mobile: zavrie sa po kliknutí na odkaz, mimo neho aj cez Esc ---------- */
  var menu = $('.menu');
  if (menu) {
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
    d.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) { menu.open = false; } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
  }

  /* ---------- logo, ktoré sa nenačíta, sa skryje ---------- */
  $$('img.lg,.blogo img').forEach(function (img) {
    var hide = function () { (img.closest('.blogo') || img).hidden = true; };
    if (img.complete && !img.naturalWidth) { hide(); } else { img.addEventListener('error', hide); }
  });

  /* ---------- video návody: ukážu sa, až keď sa súbor naozaj načíta ---------- */
  $$('[data-vids] video').forEach(function (v) {
    var show = function () { v.closest('figure').hidden = false; v.closest('[data-vids]').hidden = false; };
    if (v.readyState >= 1) { show(); } else { v.addEventListener('loadedmetadata', show); }
  });

  /* ---------- aktívna položka v menu ---------- */
  var here = location.pathname.replace(/index\.html$/, '');
  $$('.links a,.menu-list a').forEach(function (a) {
    if (a.getAttribute('href').indexOf('#') === -1 && a.host === location.host && a.pathname === here) { a.setAttribute('aria-current', 'page'); }
  });

  /* ---------- ako začať: trasa od 1 po 3; zastávka sa rozbehne, keď príde do okna ---------- */
  $$('.tl').forEach(function (tl) {
    if (calm || !('IntersectionObserver' in window)) { return; }
    tl.classList.add('wait');
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add('run'); io.unobserve(it.target); } });
    }, { threshold: 0.45 });
    $$('.stop', tl).forEach(function (stop) { io.observe(stop); });
  });

  /* ---------- otázky: plynulé otvorenie a zatvorenie ---------- */
  $$('.qa details').forEach(function (box) {
    var head = $('summary', box), body = head && head.nextElementSibling, anim = null;
    if (!body || calm || !body.animate) { return; }
    head.addEventListener('click', function (e) {
      e.preventDefault();
      if (anim) { anim.onfinish = null; anim.cancel(); }
      var opening = !box.open || box.classList.contains('closing');
      box.open = true;
      box.classList.toggle('closing', !opening);
      var cs = getComputedStyle(body);
      var shut = { height: '0px', paddingBottom: '0px', opacity: 0 };
      var full = { height: body.offsetHeight + 'px', paddingBottom: cs.paddingBottom, opacity: 1 };
      body.style.overflow = 'hidden';
      anim = body.animate(opening ? [shut, full] : [full, shut], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
      anim.onfinish = function () {
        anim = null;
        body.style.overflow = '';
        if (!opening) { box.open = false; box.classList.remove('closing'); }
      };
    });
  });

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

  /* ---------- odpočet do konca mesiaca (UTC, rovnako ako leaderboard); zmenená číslica sa preklopí ---------- */
  var raceEnd = null;
  function tick() {
    var now = new Date();
    var end = raceEnd || Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
    var left = Math.max(0, Math.floor((end - now) / 1000));
    var parts = { d: Math.floor(left / 86400), h: Math.floor((left % 86400) / 3600), m: Math.floor((left % 3600) / 60), s: left % 60 };
    $$('[data-countdown]').forEach(function (box) {
      Object.keys(parts).forEach(function (k) {
        var n = $('[data-' + k + ']', box), v = pad(parts[k]);
        if (!n || n.textContent === v) { return; }
        n.textContent = v;
        if (!calm && box.dataset.ready) { n.classList.remove('flip'); void n.offsetWidth; n.classList.add('flip'); }
      });
      box.dataset.ready = '1';
    });
  }
  setText('[data-year]', new Date().getUTCFullYear());
  setText('[data-race-name]', ADJ[new Date().getUTCMonth()] + ' preteky');
  if ($('[data-countdown]')) { tick(); setInterval(tick, 1000); }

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

  /* ---------- živá tabuľa na úvode: top 5 z Roobetu, pruh = pretočené oproti prvému ---------- */
  var rows = $('#race-rows');
  var FALLBACK_PRIZES = [35000, 10000, 7000, 5000, 3000];
  var drawn = '';
  function drawRace(data) {
    var b = data && data.boards && data.boards.roobet;
    var list = b && Array.isArray(b.rows) && b.rows.length ? b.rows : null;
    var prizes = b && Array.isArray(b.prizes) && b.prizes.length ? b.prizes : FALLBACK_PRIZES;
    var top = list ? num(list[0].wagered) : 0;
    /* riadky sa rozbehnú len pri novom poradí, nie pri každej obnove po 5 minútach */
    var sig = list ? list.slice(0, 5).map(function (r) { return r.user + ':' + Math.round(num(r.wagered)); }).join('|') : 'none';
    var fresh = sig !== drawn;
    drawn = sig;
    rows.textContent = '';
    rows.classList.remove('run');
    for (var i = 0; i < 5; i++) {
      var r = list && list[i];
      var li = el('li', 'row' + (i === 0 && r ? ' first' : '') + (r ? '' : ' vacant'));
      li.style.setProperty('--i', i);
      li.appendChild(el('span', 'rk', i + 1));
      var nm = el('span', 'nm'); nm.appendChild(el('span', '', r ? r.user : 'Voľné miesto')); li.appendChild(nm);
      var wgc = el('span', 'wgc'), bar = el('span', 'bar'), fill = el('i');
      wgc.appendChild(el('span', 'wg', r ? m0.format(num(r.wagered)) : ''));
      fill.style.setProperty('--w', r && top ? Math.max(3, Math.round(num(r.wagered) / top * 100)) : 0);
      bar.appendChild(fill); wgc.appendChild(bar); li.appendChild(wgc);
      li.appendChild(el('span', 'pz', m0.format(num(r && r.prize != null ? r.prize : prizes[i]))));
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
    if (fresh && !calm) { requestAnimationFrame(function () { requestAnimationFrame(function () { rows.classList.add('run'); }); }); }
  }
  function loadRace() {
    fetch(ROOT + 'api/leaderboard.php', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.json(); })
      .then(drawRace, function () { drawRace(null); });
  }
  if (rows) { loadRace(); setInterval(loadRace, 5 * 60 * 1000); }

  /* ---------- Kick: vysiela práve teraz? (api/kick.json je na Verceli presmerované na Kick) ---------- */
  function loadKick() {
    fetch(ROOT + 'api/kick.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (c) {
      if (!c) { return; }
      var ls = c.livestream, live = !!ls;
      $$('.kick-poster,.who').forEach(function (n) { n.classList.toggle('on', live); });
      $$('[data-kick-state]').forEach(function (n) {
        n.hidden = false;
        n.textContent = live ? 'Naživo, ' + sk.format(num(ls.viewer_count != null ? ls.viewer_count : ls.viewers)) + ' divákov' : 'Teraz offline';
      });
      if (live) {
        if (ls.session_title) { setText('[data-kick-title]', ls.session_title); }
        setText('[data-kick-sub]', 'Práve vysielam. Pusti si stream priamo tu.');
        setText('[data-who]', 'Práve streamujem na Kicku');
      }
    }).catch(function () { /* bez stavu, tlačidlo funguje ďalej */ });
  }
  if ($('[data-kick-state]')) { loadKick(); setInterval(loadKick, 2 * 60 * 1000); }

  /* ---------- YouTube: tri najnovšie videá z RSS kanála (api/yt.xml) ---------- */
  var yt = $('#yt');
  function agoDays(iso) {
    var days = Math.floor((Date.now() - Date.parse(iso)) / 86400000);
    return isNaN(days) ? '' : days < 1 ? 'dnes' : days === 1 ? 'včera' : 'pred ' + days + ' dňami';
  }
  if (yt) {
    fetch(ROOT + 'api/yt.xml').then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.text(); }).then(function (xml) {
      var entries = $$('entry', new DOMParser().parseFromString(xml, 'text/xml')).slice(0, 3);
      if (!entries.length) { throw new Error('empty feed'); }
      yt.textContent = '';
      entries.forEach(function (e) {
        var id = (e.getElementsByTagName('yt:videoId')[0] || {}).textContent || '';
        if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) { return; }
        var a = el('a'); a.href = 'https://www.youtube.com/watch?v=' + id; a.target = '_blank'; a.rel = 'noopener';
        var img = el('img'); img.src = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg'; img.alt = ''; img.loading = 'lazy'; img.width = 320; img.height = 180;
        var txt = el('span');
        txt.appendChild(el('b', '', (e.getElementsByTagName('title')[0] || {}).textContent || 'Video'));
        txt.appendChild(el('small', '', agoDays((e.getElementsByTagName('published')[0] || {}).textContent)));
        a.appendChild(img); a.appendChild(txt);
        var li = el('li'); li.appendChild(a); yt.appendChild(li);
      });
    }).catch(function () { yt.hidden = true; });
  }

  /* ---------- Kick: prehrávač sa načíta až po kliknutí ---------- */
  $$('[data-kick]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var frame = btn.closest('.frame');
      var f = d.createElement('iframe');
      f.src = 'https://player.kick.com/gambaziamw?autoplay=true';
      f.title = 'ZIAMW na Kicku';
      f.allow = 'autoplay; fullscreen';
      f.allowFullscreen = true;
      frame.textContent = '';
      frame.appendChild(f);
    });
  });
})();
