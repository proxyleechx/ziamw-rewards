/* Podstránky leaderboard + VIP transfer. Dáta: api/leaderboard.php (rovnaký JSON ako na úvodnej stránke).
 * Mená hráčov sa vždy zapisujú cez textContent. */
(function () {
  'use strict';
  var ROOT = document.documentElement.getAttribute('data-root') || '';
  var API = ROOT + 'api/leaderboard.php';
  var VISIBLE = 10; // koľko miest je vidno pred "zobraziť všetkých"
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ADJ = ['Januárové', 'Februárové', 'Marcové', 'Aprílové', 'Májové', 'Júnové', 'Júlové', 'Augustové', 'Septembrové', 'Októbrové', 'Novembrové', 'Decembrové'];
  var MONTHS = ['Január', 'Február', 'Marec', 'Apríl', 'Máj', 'Jún', 'Júl', 'August', 'September', 'Október', 'November', 'December'];
  var BOARDS = {
    roobet: {
      pool: 75000, paid: 30, link: 'https://roobet.com/?ref=ziamw',
      rules: ['Ráta sa každá stávka na Roobete pod kódom ZIAMW.', 'Rátajú sa len sloty a house games. Dice sa neráta.', 'Stávky sa rátajú s váhou podľa hry, aby sa leaderboard nedal zneužiť.', 'Hry s RTP 97 % a menej sa rátajú na 100 %.', 'Hry s RTP nad 97 % sa rátajú na 50 %.', 'Hry s RTP 98 % a viac sa rátajú na 10 %.', 'Tabuľka sa obnovuje každých 30 minút. Každý mesiac sa začína odznova.', 'Výhry vyplácam vždy 1. deň nového mesiaca.']
    },
    kingcase: {
      pool: 3000, paid: 10, link: 'https://kingcase.gg/?r=ZIAMW',
      rules: ['Ráta sa každá stávka na KingCase pod kódom ZIAMW: otváranie boxov, battles aj upgrady.', 'Výhru berie top {n}. Suma je pri každom mieste v tabuľke.', 'Tabuľka sa obnovuje každých 30 minút. Každý mesiac sa začína odznova.', 'Výhry vyplácam vždy 1. deň nového mesiaca.']
    }
  };
  var st = { data: null, failed: false, loading: true, past: null, board: 'roobet', period: 'current', open: false, view: '' };
  var m2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var m0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = String(text); } return n; }
  function setText(s, t) { $$(s).forEach(function (n) { n.textContent = t; }); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function boardOf(p, id) { return p && p.boards && p.boards[id] ? p.boards[id] : null; }

  function getJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.json(); })
      .then(function (d) { if (!d || !d.boards) { throw new Error('bad payload'); } return d; });
  }
  function load() {
    return getJson(API).then(function (d) { st.data = d; st.failed = false; }, function () { st.failed = !st.data; })
      .then(function () { st.loading = false; render(); });
  }
  function lastKey() { var d = st.data; return d && d.months && /^\d{4}-\d{2}$/.test(d.months[1]) ? d.months[1] : ''; }
  function loadPast() {
    var key = lastKey();
    if (!key || (st.past && !st.past.failed)) { return; }
    st.past = { loading: true };
    getJson(API + '?month=' + encodeURIComponent(key)).then(function (d) { st.past = d; }, function () { st.past = { failed: true }; }).then(render);
  }
  function ago(iso) {
    var mins = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
    if (isNaN(mins)) { return ''; }
    return mins < 1 ? 'práve teraz' : mins < 60 ? 'pred ' + mins + ' min' : 'pred ' + Math.round(mins / 60) + ' h';
  }

  /* Jeden riadok tabule: miesto, hráč (+ posun), pretočené s pruhom oproti prvému miestu, výhra. */
  function rowEl(r, paid, top, moves, i) {
    var n = r.rank;
    var li = el('li', 'row' + (n === 1 && !r.vacant ? ' first' : '') + (n > paid ? ' unpaid' : '') + (n > VISIBLE ? ' extra' : '') + (r.vacant ? ' vacant' : ''));
    li.style.setProperty('--i', Math.min(i, 12));
    li.appendChild(el('span', 'rk', n));
    var nm = el('span', 'nm'); nm.appendChild(el('span', '', r.user));
    var mv = moves ? Math.round(num(r.move)) : 0;
    if (mv) {
      var m = el('span', 'mv ' + (mv > 0 ? 'up' : 'dn'), Math.abs(mv));
      m.title = 'O ' + Math.abs(mv) + (mv > 0 ? ' vyššie' : ' nižšie');
      nm.appendChild(m);
    }
    li.appendChild(nm);
    var wgc = el('span', 'wgc'), bar = el('span', 'bar'), fill = el('i');
    wgc.appendChild(el('span', 'wg', r.vacant ? '' : m2.format(num(r.wagered))));
    fill.style.setProperty('--w', top > 0 && !r.vacant ? Math.max(1.5, num(r.wagered) / top * 100) : 0);
    bar.appendChild(fill); wgc.appendChild(bar); li.appendChild(wgc);
    li.appendChild(el('span', 'pz', r.prize != null ? m0.format(num(r.prize)) : '–'));
    return li;
  }

  function renderBoard() {
    var box = $('#rows');
    if (!box) { return; }
    var more = $('[data-more]'), id = st.board, meta = BOARDS[id], key = lastKey();
    if (st.period === 'last' && !key && !st.loading) { st.period = 'current'; }
    var past = st.period === 'last';
    var src = past ? st.past : st.data;
    var pending = past ? (!src || src.loading) : st.loading;
    var broken = past ? !!(src && src.failed) : st.failed;
    var board = boardOf(src, id);
    var paid = board && num(board.paidPlaces) > 0 ? num(board.paidPlaces) : meta.paid;
    var prizes = board && Array.isArray(board.prizes) ? board.prizes : [];
    var rows = board && Array.isArray(board.rows) ? board.rows : [];
    var healthy = !pending && !broken && board && !board.unavailable;

    $$('[data-board]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-board') === id)); });
    $$('[data-period]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-period') === st.period)); });
    $$('[data-period-wrap]').forEach(function (n) { n.hidden = !key; });
    $$('[data-ends]').forEach(function (n) { n.hidden = past; });
    $$('[data-play]').forEach(function (a) { a.href = meta.link; });

    var list = $('#rules');
    list.textContent = '';
    meta.rules.forEach(function (t) { list.appendChild(el('li', '', t.replace('{n}', paid))); });

    var line = '';
    if (past && key && !pending) { line = 'Konečné poradie · ' + MONTHS[Number(key.slice(5, 7)) - 1] + ' ' + key.slice(0, 4); }
    else if (!past && board && rows.length) { line = board.stale ? 'Ukazujem posledný známy stav. Nové čísla sú na ceste.' : 'Aktualizované ' + ago(st.data.updatedAt); }
    setText('[data-board-meta]', line || ' ');

    var cut = rows.length >= paid && paid > 0 ? rows[paid - 1] : null, cutText = '';
    if (past) { cutText = cut ? 'Posledné platené miesto malo pretočených ' + m2.format(num(cut.wagered)) + '.' : ''; }
    else { cutText = cut ? 'Na platené miesto teraz stačí pretočiť ' + m2.format(num(cut.wagered)) + '.' : (healthy ? 'Platené miesta sú ešte voľné. Stačí akákoľvek stávka.' : ''); }
    setText('[data-cut-text]', cutText || ' ');

    /* riadky a pruhy sa rozbehnú len pri novom obsahu, nie pri každej obnove po 5 minútach */
    var view = id + st.period + (rows.length ? 1 : 0);
    var fresh = view !== st.view && !calm;
    box.textContent = '';
    box.className = 'rows lb' + (st.open ? ' open' : '');
    box.setAttribute('aria-busy', String(!!pending));

    if (!rows.length) {
      more.hidden = true;
      if (pending) {
        for (var i = 0; i < 6; i++) { var sk = el('li', 'row sk'); sk.setAttribute('aria-hidden', 'true'); sk.appendChild(el('span', 'skel')); box.appendChild(sk); }
        return;
      }
      st.view = view;
      box.appendChild(el('li', 'notice', past ? 'Výsledky za minulý mesiac zatiaľ nie sú.' : healthy ? 'Tento mesiac ešte nikto nestavil. Buď prvý.' : 'Leaderboard sa práve aktualizuje. Skús to o pár minút.'));
      if (!healthy || past) { return; }
      /* prázdny mesiac: tabuľa ukáže, o čo sa hrá */
      rows = prizes.slice(0, VISIBLE).map(function (p, n) { return { rank: n + 1, user: 'Voľné miesto', wagered: 0, prize: p, vacant: true }; });
    }
    st.view = view;
    var top = rows.length ? num(rows[0].wagered) : 0, cutShown = false;
    rows.forEach(function (r, i) {
      if (r.rank > paid && !cutShown) { cutShown = true; box.appendChild(el('li', 'cutline' + (r.rank > VISIBLE ? ' extra' : ''), 'Tu končia platené miesta')); }
      box.appendChild(rowEl(r, paid, top, !past, i));
    });
    more.hidden = rows.length <= VISIBLE;
    more.textContent = st.open ? 'Zobraziť menej' : 'Zobraziť všetkých ' + rows.length + ' miest';
    more.setAttribute('aria-expanded', String(st.open));
    if (fresh) { requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('run'); }); }); }
  }

  /* VIP kalkulačka: bonus z tlačidla + odmeny (rate) + výhra, akú by tento wager mal minulý mesiac v leaderboarde */
  var vip = { amount: 0, bonus: 0 };
  function vipBoard(amount) {
    var b = st.past && !st.past.loading && !st.past.failed ? boardOf(st.past, 'roobet') : null;
    if (!b || !Array.isArray(b.rows) || !b.rows.length || b.unavailable) { return null; }
    var rank = 1;
    b.rows.forEach(function (r) { if (num(r.wagered) > amount) { rank += 1; } });
    return { rank: rank, prize: num((b.prizes || [])[rank - 1]) || 0 };
  }
  function renderVip() {
    var box = $('[data-vip-calc]');
    if (!box) { return; }
    if (!vip.amount) {
      var on = $('[data-amount][aria-pressed="true"]', box);
      vip.amount = num(on.getAttribute('data-amount')); vip.bonus = num(on.getAttribute('data-bonus'));
    }
    if (st.data && !st.past) { loadPast(); }
    var rewards = Math.round(vip.amount * 0.005);
    var lb = vipBoard(vip.amount), lbPrize = lb ? lb.prize : 0;
    var pending = !lb && !(st.past && st.past.failed) && !st.failed;
    setText('[data-vip-bonus]', m0.format(vip.bonus));
    setText('[data-vip-rewards]', m0.format(rewards));
    setText('[data-vip-lb]', lb ? m0.format(lbPrize) : (pending ? '…' : '–'));
    if (lb) { setText('[data-vip-lb-label]', lb.prize > 0 ? 'ZIAMW leaderboard (' + lb.rank + '. miesto minulý mesiac)' : 'ZIAMW leaderboard (minulý mesiac mimo výhier)'); }
    setText('[data-vip-total]', m0.format(vip.bonus + rewards + lbPrize));
  }

  function render() {
    var d = st.data, mi = d && d.month ? Number(d.month.slice(5, 7)) - 1 : new Date().getUTCMonth();
    setText('[data-race-live]', ADJ[mi] + ' preteky bežia');
    renderBoard();
    renderVip();
  }

  function start() {
    if (location.hash === '#kingcase') { st.board = 'kingcase'; }
    $$('[data-board]').forEach(function (b) { b.addEventListener('click', function () { st.board = b.getAttribute('data-board'); st.open = false; renderBoard(); }); });
    $$('[data-period]').forEach(function (b) { b.addEventListener('click', function () { st.period = b.getAttribute('data-period'); st.open = false; if (st.period === 'last') { loadPast(); } renderBoard(); }); });
    $$('[data-more]').forEach(function (b) { b.addEventListener('click', function () { st.open = !st.open; renderBoard(); }); });
    $$('[data-amount]').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-amount]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        vip.amount = num(b.getAttribute('data-amount')); vip.bonus = num(b.getAttribute('data-bonus'));
        setText('[data-vip-wager]', b.textContent);
        renderVip();
      });
    });
    render();
    load();
    setInterval(load, 5 * 60 * 1000);
  }
  start();
})();
