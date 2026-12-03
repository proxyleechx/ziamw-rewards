/* Spoločné pre všetky stránky: prepínač témy, animácie, odpočet, kód, živé čísla z Discordu,
 * živá tabuľa na úvodnej stránke a videá z YouTube. Mená hráčov vždy cez textContent. */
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

  /* ---------- obnovenie stránky (F5): prehliadač by sa vrátil na miesto, kde stránka bola, alebo na kotvu z adresy,
     a pri plynulom posúvaní by tam počas úvodnej animácie „odišiel". Po obnovení sa preto začína hore.
     Návrat na staré miesto vypína už skript v hlavičke; tu sa zahodí kotva a stránka sa podrží hore. ---------- */
  (function () {
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (!nav || nav.type !== 'reload') { return; }
    var moved = false, top = function () { if (!moved) { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } };
    /* kotva na časť stránky (#videa, #bonus…) sa z adresy odstráni; iné značky (#kingcase na leaderboarde) ostávajú */
    try {
      if (location.hash.length > 1 && d.getElementById(decodeURIComponent(location.hash.slice(1)))) {
        history.replaceState(history.state, '', location.pathname + location.search);
      }
    } catch (e) { /* neplatná kotva alebo staršie prehliadače */ }
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) {
      window.addEventListener(t, function () { moved = true; }, { once: true, passive: true });
    });
    top();
    /* prehliadač posúva aj tesne po načítaní; kým návštevník sám neposunul stránku, ostáva hore */
    window.addEventListener('load', function () { top(); setTimeout(top, 120); setTimeout(top, 500); });
    /* pri odchode sa návrat na miesto zapne späť, aby fungoval pri tlačidle Späť */
    window.addEventListener('pagehide', function () { try { history.scrollRestoration = 'auto'; } catch (e) { /* nič */ } });
  })();

  /* ---------- téma (tmavá je predvolená, voľba sa pamätá) ---------- */
  var themeBtn = $('#theme'), replay = []; /* replay: animácie, ktoré sa po prepnutí témy prehrajú znova */
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) { /* súkromný režim */ }
    if (themeBtn) { themeBtn.setAttribute('aria-checked', String(t === 'light')); }
  }
  if (themeBtn) {
    themeBtn.setAttribute('aria-checked', String(root.dataset.theme === 'light'));
    themeBtn.addEventListener('click', function () {
      var next = root.dataset.theme === 'light' ? 'dark' : 'light';
      var go = function () { setTheme(next); replay.forEach(function (fn) { fn(); }); };
      if (!d.startViewTransition || calm) { go(); return; }
      var r = themeBtn.getBoundingClientRect();
      root.style.setProperty('--tx', (r.left + r.width / 2) + 'px');
      root.style.setProperty('--ty', (r.top + r.height / 2) + 'px');
      d.startViewTransition(go);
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
    var head = $('summary', box), body = head && head.nextElementSibling, anim = null;
    if (!body || calm || !body.animate) { return; }
    head.addEventListener('click', function (e) {
      e.preventDefault();
      // klik počas animácie ju preruší a otočí smer
      if (anim) { anim.onfinish = null; anim.cancel(); }
      var opening = !box.open || box.classList.contains('closing');
      box.open = true;
      box.classList.toggle('closing', !opening);
      var cs = getComputedStyle(body);
      var shut = { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 };
      var full = { height: body.offsetHeight + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1 };
      body.style.overflow = 'hidden';
      anim = body.animate(opening ? [shut, full] : [full, shut], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' });
      anim.onfinish = function () {
        anim = null;
        body.style.overflow = '';
        if (!opening) { box.open = false; box.classList.remove('closing'); }
      };
    });
  });

  /* ---------- objavenie pri skrolovaní ---------- */
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.sec-t,.card,.deal,.step,.vcard,.lv > *,.dc,.tiles li,.cmp-scroll,.risk,.vsteps li,.faq details').forEach(function (n) {
      if (n.closest('.tl')) { return; } /* kroky časovej osi majú vlastný nástup */
      n.style.setProperty('--i', Math.min(Array.prototype.indexOf.call(n.parentNode.children, n), 5));
      n.classList.add('rv');
      io.observe(n);
    });
  }

  /* ---------- ako začať: časová os od 1 po 3; krok sa rozbehne, keď príde do okna (a znova po prepnutí témy) ---------- */
  $$('.tl').forEach(function (tl) {
    if (calm || !('IntersectionObserver' in window)) { return; }
    var steps = $$('.step', tl), left = 0, timers = [], seen = null;
    var arm = function () {
      timers.forEach(clearTimeout);
      timers = [];
      if (seen) { seen.disconnect(); }
      left = steps.length;
      steps.forEach(function (step) { step.classList.remove('run', 'done'); });
      tl.classList.add('wait');
      seen = new IntersectionObserver(function (items) {
        items.forEach(function (it) {
          if (!it.isIntersecting) { return; }
          var step = it.target, order = num(step.style.getPropertyValue('--s'));
          var gap = parseFloat(getComputedStyle(tl).getPropertyValue('--step')) || 0;
          seen.unobserve(step);
          step.classList.add('run');
          /* po dobehnutí sa krok vráti do bežného stavu, aby ďalej fungoval pohyb pri prejdení myšou */
          timers.push(setTimeout(function () {
            step.classList.add('done'); step.classList.remove('run');
            left -= 1;
            if (!left) { tl.classList.remove('wait'); }
          }, (order * gap + 2.4) * 1000));
        });
      }, { threshold: 0.4 });
      steps.forEach(function (step) { seen.observe(step); });
    };
    arm();
    replay.push(arm);
  });

  /* ---------- video návody: video, ktoré neexistuje alebo sa nedá prehrať, sa skryje (výpadok siete nie); keď nezostane žiadne, zmizne celý blok ---------- */
  $$('.vids').forEach(function (box) {
    var vids = $$('video', box), left = vids.length;
    vids.forEach(function (v) {
      var done = false;
      var hide = function () {
        if (done) { return; }
        done = true;
        (v.closest('.vcard') || v).hidden = true;
        left -= 1;
        if (!left) { box.hidden = true; }
      };
      if (v.error || v.networkState === 3) { hide(); } else { v.addEventListener('error', function () { if (!v.error || v.error.code === 4) { hide(); } }); }
    });
  });

  /* ---------- súhrn bonusov: suma sa dopočíta, keď príde do okna ---------- */
  if (!calm && 'IntersectionObserver' in window) {
    var sums = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (!it.isIntersecting) { return; }
        var n = it.target, target = num(n.getAttribute('data-up')), t0 = performance.now(), done = false;
        sums.unobserve(n);
        (function step(t) {
          if (done) { return; }
          var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3);
          n.textContent = '$' + Math.round(target * e);
          if (p < 1) { requestAnimationFrame(step); }
        })(t0);
        /* poistka: suma musí vždy skončiť na správnej hodnote, aj keď prehliadač počítanie pribrzdí */
        setTimeout(function () { done = true; n.textContent = '$' + target; }, 1100);
      });
    }, { threshold: 0.6 });
    $$('[data-up]').forEach(function (n) { sums.observe(n); });
  }

  /* ---------- video návody: náhľad s tlačidlom prehrať; po ťuknutí zmizne a ostane bežný prehrávač ---------- */
  $$('.vcard').forEach(function (card) {
    var v = $('video', card), cap = $('figcaption', card), name = cap && $('b', cap);
    if (!v || !cap) { return; }
    var btn = el('button', 'vcover');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Prehrať video' + (name ? ': ' + name.textContent : ''));
    btn.innerHTML = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.500 3.640A1 1 0 0 0 7 4.500z"/></svg></i>';
    card.insertBefore(btn, cap);
    card.classList.add('ready');
    v.controls = false;
    var start = function () {
      if (card.classList.contains('on')) { return; }
      card.classList.add('on');
      v.controls = true;
    };
    btn.addEventListener('click', function () {
      start();
      var p = v.play();
      if (p && p.catch) { p.catch(function () {}); }
      v.focus();
    });
    v.addEventListener('play', start);
  });

  /* ---------- otázky: otáznik vyplní výšku pod nadpisom a poskočí, keď sa otvorí odpoveď ---------- */
  $$('.faq').forEach(function (faq) {
    var head = $('.faq-h', faq), qm = $('.qm', faq), title = head && $('.sec-t', head), list = head && head.nextElementSibling;
    if (!qm || !title || !list) { return; }
    /* meria sa len pri zatvorených otázkach, aby otáznik pri otváraní nemenil veľkosť */
    var fit = function () {
      if ($('details[open]', list)) { return; }
      var free = list.offsetHeight - title.offsetHeight - (parseFloat(getComputedStyle(title).marginBottom) || 0);
      head.style.setProperty('--qh', Math.max(120, Math.min(free, 380)) + 'px');
      head.classList.add('fix');
    };
    fit();
    window.addEventListener('resize', fit);
    if (d.fonts && d.fonts.ready) { d.fonts.ready.then(fit); }
    if (calm) { return; }
    faq.addEventListener('toggle', function (e) {
      if (!e.target.open) { return; }
      qm.classList.remove('nod');
      void qm.getBoundingClientRect();
      qm.classList.add('nod');
    }, true);
    qm.addEventListener('animationend', function (e) { if (e.animationName === 'qm-nod') { qm.classList.remove('nod'); } });
  });

  /* ---------- kopírovanie kódu ---------- */
  $$('[data-copy]').forEach(function (btn) {
    var label = btn.textContent, timer = 0;
    btn.addEventListener('click', function () {
      /* šírka tlačidla sa počas hlášky nemení, aby text vedľa neskočil na ďalší riadok */
      var done = function (text, ok) {
        clearTimeout(timer);
        if (!btn.style.width) { btn.style.width = btn.getBoundingClientRect().width + 'px'; }
        btn.textContent = text; btn.classList.add('busy'); btn.classList.toggle('ok', ok);
        timer = setTimeout(function () { btn.textContent = label; btn.classList.remove('ok', 'busy'); btn.style.width = ''; }, 1600);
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

  /* ---------- veľká suma: číslice sa pri načítaní dotočia ako valce automatu, zľava doprava ---------- */
  $$('[data-count]').forEach(function (n) {
    var text = n.textContent.trim(), box = n.closest('.amount');
    if (calm || !n.animate || !/\d/.test(text)) { return; }
    var reel = el('span', 'reel'), k = 0, end = 0;
    reel.setAttribute('aria-hidden', 'true');
    text.split('').forEach(function (c) {
      if (!/\d/.test(c)) { reel.appendChild(el('span', c === '$' ? 'cur' : '', c)); return; }
      var col = el('span', 'rl'), strip = el('i'), rows = 12 + k * 5, seq = [], i;
      for (i = rows - 1; i >= 0; i--) { seq.push(((Number(c) - i) % 10 + 10) % 10); }
      strip.textContent = seq.join('\n');
      strip.style.setProperty('--rows', rows);
      col.appendChild(el('span', 'rl-v', c)); /* neviditeľná číslica drží šírku a účiarie stĺpca */
      col.appendChild(strip);
      reel.appendChild(col);
      var dur = 950 + k * 200;
      /* počas točenia je číslica žltá a rozmazaná, po dosadnutí sa vráti do farby textu */
      strip.animate([
        { transform: 'translateY(0)', color: '#ffc21a', filter: 'blur(3px)' },
        { color: '#ffc21a', filter: 'blur(1.5px)', offset: 0.7 },
        { transform: 'translateY(' + (1 - rows) + 'em)', color: getComputedStyle(n).color, filter: 'blur(0)' }
      ], { duration: dur, delay: 180, easing: 'cubic-bezier(.18,.9,.25,1.05)', fill: 'backwards' });
      end = 180 + dur;
      k += 1;
    });
    n.textContent = '';
    n.appendChild(el('span', 'vh', text));
    n.appendChild(reel);
    if (box) { box.classList.add('spin'); }
    /* keď dosadne posledná číslica, celá suma jemne poskočí */
    n.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.045)', offset: 0.4 }, { transform: 'scale(1)' }],
      { duration: 420, delay: end - 80, easing: 'cubic-bezier(.3,1.4,.5,1)' });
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

  /* ---------- živá tabuľa v hero: top 5 z Roobetu, pruh = wager oproti prvému ---------- */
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
      li.appendChild(el('span', 'wg', r ? m0.format(num(r.wagered)) : ''));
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

  /* ---------- YouTube: najnovšie video kanála je veľký plagát, ďalšie tri sú v zozname.
     Po kliknutí na plagát aj na video v zozname vyskočí okno, že odchádzaš na YouTube (náhľad, Zrušiť, Odísť).
     Zdroj je RSS kanála (api/yt.xml); keď sa nenačíta, plagát ostane odkazom na kanál. ---------- */
  var yt = $('#yt'), ytPlay = $('[data-yt-play]');
  var YT_ICO = '<svg class="ico br" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-youtube"/></svg>';
  function agoDays(iso) {
    var days = Math.floor((Date.now() - Date.parse(iso)) / 86400000);
    return isNaN(days) ? '' : days < 1 ? 'dnes' : days === 1 ? 'včera' : 'pred ' + days + ' dňami';
  }
  function ytField(e, tag) { return (e.getElementsByTagName(tag)[0] || {}).textContent || ''; }
  function ytLeave(v, url, thumb, from) {
    var dlg = el('dialog', 'leave'), pic = el('div', 'leave-img'), img = el('img'), head = el('b', 'leave-t', 'Odchádzaš na YouTube');
    var row = el('div', 'leave-row'), no = el('button', 'btn leave-no', 'Zrušiť'), go = el('a', 'btn btn-yt');
    var shut = function () { if (dlg.open) { dlg.close(); } };
    head.id = 'leave-t';
    dlg.setAttribute('aria-labelledby', 'leave-t');
    img.src = thumb; img.alt = '';
    pic.appendChild(img);
    no.type = 'button';
    go.href = url; go.target = '_blank'; go.rel = 'noopener';
    go.innerHTML = YT_ICO;
    go.appendChild(el('span', '', 'Odísť na YouTube'));
    row.appendChild(no); row.appendChild(go);
    dlg.appendChild(pic); dlg.appendChild(head);
    dlg.appendChild(el('p', 'leave-v', v.title));
    dlg.appendChild(el('p', 'leave-n', 'Video sa otvorí v novej karte.'));
    dlg.appendChild(row);
    no.addEventListener('click', shut);
    go.addEventListener('click', shut);
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) { shut(); } }); /* klik mimo okna */
    dlg.addEventListener('close', function () { dlg.remove(); if (from) { from.focus(); } });
    d.body.appendChild(dlg);
    dlg.showModal();
    go.focus();
  }
  /* bez podpory <dialog> alebo pri otváraní do novej karty ostáva obyčajný odkaz */
  function ytAsk(link, v, url, thumb) {
    link.addEventListener('click', function (ev) {
      if (!window.HTMLDialogElement || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) { return; }
      ev.preventDefault();
      ytLeave(v, url, thumb(), link);
    });
  }
  function ytFeature(v) {
    var poster = ytPlay.closest('.yt-poster'), bg = $('[data-yt-bg]'), state = $('[data-yt-state]');
    var url = 'https://www.youtube.com/watch?v=' + v.id, small = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg', label = $('span', ytPlay);
    setText('[data-yt-title]', v.title);
    $$('[data-yt-sub]').forEach(function (n) { n.hidden = true; });
    if (state) { state.textContent = 'Najnovšie na kanáli' + (v.ago ? ', ' + v.ago : ''); state.hidden = false; }
    if (label) { label.textContent = 'Pozrieť video'; }
    ytPlay.href = url;
    if (bg) {
      /* veľký náhľad nemá každé video; namiesto neho príde sivá zástupka 120 px, vtedy sa vezme menší */
      bg.onload = function () {
        if (bg.naturalWidth > 120) { bg.hidden = false; poster.classList.add('has-bg'); return; }
        if (bg.src !== small) { bg.src = small; }
      };
      bg.onerror = function () { if (bg.src !== small) { bg.src = small; } };
      bg.src = 'https://i.ytimg.com/vi/' + v.id + '/maxresdefault.jpg';
    }
    ytAsk(ytPlay, v, url, function () { return bg && poster.classList.contains('has-bg') ? bg.src : small; });
  }
  if (yt || ytPlay) {
    fetch('api/yt.xml').then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.text(); }).then(function (xml) {
      var vids = $$('entry', new DOMParser().parseFromString(xml, 'text/xml')).map(function (e) {
        var link = e.querySelector('link[rel="alternate"]');
        return { id: ytField(e, 'yt:videoId'), title: ytField(e, 'title') || 'Video', ago: agoDays(ytField(e, 'published')), short: !!link && /\/shorts\//.test(link.getAttribute('href') || '') };
      }).filter(function (v) { return !v.short && /^[A-Za-z0-9_-]{6,20}$/.test(v.id); }); /* Shorts sa vynechávajú, kanál ich v RSS značí odkazom /shorts/ */
      if (!vids.length) { throw new Error('empty feed'); }
      if (ytPlay) { ytFeature(vids.shift()); }
      if (!yt) { return; }
      if (!vids.length) { yt.hidden = true; return; }
      yt.textContent = '';
      vids.slice(0, 3).forEach(function (v) {
        var a = el('a'); a.href = 'https://www.youtube.com/watch?v=' + v.id; a.target = '_blank'; a.rel = 'noopener';
        var img = el('img'); img.src = 'https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg'; img.alt = ''; img.loading = 'lazy';
        var txt = el('span');
        txt.appendChild(el('b', '', v.title));
        txt.appendChild(el('small', '', v.ago));
        a.appendChild(img); a.appendChild(txt);
        ytAsk(a, v, a.href, function () { return 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; });
        var li = el('li'); li.appendChild(a); yt.appendChild(li);
      });
    }).catch(function () { if (yt) { yt.hidden = true; } });
  }
})();
