/* iFalmouth Transportation: site behavior (nav, text size, phone/pay links, rides filter, fare calculator, forms). No libraries. */
(function () {
  var C = window.IFAL || {}, D = window.IFAL_DATA || { stops: {}, routes: [], matrix: {} }, F = window.IFAL_FARE;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + n.toFixed(2); };

  /* nav */
  var burger = $('.burger'), nav = $('#site-nav');
  function setNav(open) { if (!nav) return; nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); document.body.classList.toggle('nav-open', open); }
  if (burger) burger.addEventListener('click', function () { setNav(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav && nav.classList.contains('open')) { setNav(false); burger.focus(); } });
  if (nav) $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });

  /* larger text toggle (remembered) */
  var big = false; try { big = localStorage.getItem('ifal-big') === '1'; } catch (e) {}
  function setBig(v) { big = v; document.documentElement.classList.toggle('big', v); $$('.textsize').forEach(function (b) { b.setAttribute('aria-pressed', String(v)); }); try { localStorage.setItem('ifal-big', v ? '1' : '0'); } catch (e) {} }
  setBig(big); $$('.textsize').forEach(function (b) { b.addEventListener('click', function () { setBig(!big); }); });

  /* phone + pay links from config */
  $$('[data-tel]').forEach(function (a) { a.href = 'tel:' + C.phoneTel; if (a.hasAttribute('data-show')) a.querySelector('[data-num]') ? a.querySelector('[data-num]').textContent = C.phoneDisplay : null; });
  $$('[data-sms]').forEach(function (a) { a.href = 'sms:' + C.smsTel; });
  $$('[data-phone-text]').forEach(function (s) { s.textContent = C.phoneDisplay; });
  $$('[data-hours]').forEach(function (s) { s.textContent = C.hours; });
  $$('[data-pay]').forEach(function (a) { var k = a.getAttribute('data-pay'); a.href = (C.routePayLinks && C.routePayLinks[k]) || C.payUrl; });
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* ride category filter */
  $$('.ride-tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-cat');
      $$('.ride-tabs button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('.ride-cat').forEach(function (s) { s.hidden = !(c === 'all' || s.id === 'cat-' + c); });
    });
  });

  /* fare math for any two listed stops */
  function quote(a, b) {
    if (!a || !b || a === b || !D.matrix[a] || D.matrix[a][b] == null) return null;
    var mi = D.matrix[a][b], t = F.typical(mi), p = F.price(t);
    return { mi: mi, typical: t, price: p, save: Math.round((t - p) / t * 100) };
  }
  window.IFAL_QUOTE = quote;
  function fillStops(sel, withOther) {
    if (!sel) return;
    var groups = { medical: 'Medical', pharmacy: 'Pharmacies', grocery: 'Groceries & shopping', travel: 'Bus & ferry', community: 'Community & town' };
    Object.keys(groups).forEach(function (g) {
      var og = document.createElement('optgroup'); og.label = groups[g];
      Object.keys(D.stops).forEach(function (k) { var s = D.stops[k]; if (s.t !== g) return; var o = document.createElement('option'); o.value = k; o.textContent = s.n + ' · ' + s.a; og.appendChild(o); });
      sel.appendChild(og);
    });
    if (withOther) { var o = document.createElement('option'); o.value = 'other'; o.textContent = 'Another address (we will quote it)'; sel.appendChild(o); }
  }
  /* calculator */
  var ca = $('#calc-from'), cb = $('#calc-to'), co = $('#calc-out');
  if (ca && cb) {
    fillStops(ca); fillStops(cb); cb.selectedIndex = 1;
    var run = function () {
      var q = quote(ca.value, cb.value);
      co.innerHTML = q ? 'Typical meter fare <s>' + money(q.typical) + '</s> · <b>iFalmouth ' + money(q.price) + '</b> one way <span class="save">Save ' + q.save + '%</span> · about ' + q.mi.toFixed(1) + ' miles' : 'Pick two different stops to see the price.';
    };
    ca.addEventListener('change', run); cb.addEventListener('change', run); run();
    var cbk = $('#calc-book'); if (cbk) cbk.addEventListener('click', function () { location.href = 'book.html?from=' + ca.value + '&to=' + cb.value; });
  }

  /* fare estimate: dollar result only (rate is applied internally, never displayed) */
  var ea = $('#est-from'), eb = $('#est-to'), em = $('#est-mi'), eo = $('#est-out');
  if (ea && eb && em) {
    var blank = function (s) { var o = document.createElement('option'); o.value = ''; o.textContent = 'Choose a place (optional)'; s.insertBefore(o, s.firstChild); s.selectedIndex = 0; };
    fillStops(ea); fillStops(eb); blank(ea); blank(eb);
    var syncMi = function () { var q = ea.value && eb.value ? quote(ea.value, eb.value) : null; if (q) em.value = q.mi.toFixed(1); };
    ea.addEventListener('change', syncMi); eb.addEventListener('change', syncMi);
    $('#est-ti').addEventListener('change', function () { eo.textContent = ''; });
    $('#est-go').addEventListener('click', function () {
      var mi = parseFloat(em.value);
      if (!(mi > 0)) { eo.textContent = 'Pick two places or type the trip miles first.'; return; }
      var cents = Math.round((3 + 3.75 * mi) * 100), off = $('#est-ti').checked;
      if (off) cents = Math.round(cents * 0.75);
      eo.innerHTML = '<b>' + money(cents / 100) + '</b> est. ' + (off ? 'with 25% community discount' : '· final fare by meter');
    });
  }

  /* Supabase insert (anon, insert-only) */
  function save(table, row) {
    return fetch(C.supabaseUrl + '/rest/v1/' + table, { method: 'POST', headers: { apikey: C.supabaseKey, Authorization: 'Bearer ' + C.supabaseKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) })
      .then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error(t || r.status); }); });
  }
  function val(f, n) { var el = f.elements[n]; if (!el) return null; var v = (el.value || '').trim(); return v === '' ? null : v; }
  function status(f, ok, html) { var s = $('.form-status', f); s.className = 'form-status ' + (ok ? 'ok' : 'err'); s.innerHTML = html; s.setAttribute('tabindex', '-1'); s.focus(); }

  /* booking form */
  var bf = $('#book-form');
  if (bf) {
    var bfrom = bf.elements.from_stop, bto = bf.elements.to_stop;
    fillStops(bfrom, true); fillStops(bto, true);
    var qs = new URLSearchParams(location.search);
    var rt = qs.get('route'); if (rt) { var parts = rt.split('-'); if (parts.length === 2) { qs.set('from', parts[0]); qs.set('to', parts[1]); } }
    if (qs.get('from') && D.stops[qs.get('from')]) bfrom.value = qs.get('from');
    if (qs.get('to') && D.stops[qs.get('to')]) bto.value = qs.get('to'); else bto.selectedIndex = 1;
    var qbox = $('#book-quote'), payWrap = $('#org-code-wrap');
    var upd = function () {
      $('#from-other').hidden = bfrom.value !== 'other'; $('#to-other').hidden = bto.value !== 'other';
      var q = quote(bfrom.value, bto.value), rtp = bf.elements.round_trip.checked;
      qbox.innerHTML = q ? 'Your price: <b>' + money(rtp ? q.price * 2 : q.price) + '</b> ' + (rtp ? 'round trip' : 'one way') + ' (typical meter ' + money(rtp ? q.typical * 2 : q.typical) + ', save ' + q.save + '%). We confirm by phone or text before you pay.' :
        (bfrom.value === bto.value ? 'Pick two different places.' : 'We will text or call you with a price before the ride: up to 25% below the standard Falmouth meter.');
      payWrap.hidden = bf.elements.pay_method.value !== 'Billed to my organization';
    };
    bf.addEventListener('change', upd); upd();
    bf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (val(bf, 'website')) return; /* honeypot */
      if (!bf.reportValidity()) return;
      var pick = function (sel, other) { return sel.value === 'other' ? val(bf, other) : D.stops[sel.value].n + ', ' + D.stops[sel.value].a; };
      var needs = $$('input[name=needs]:checked', bf).map(function (c) { return c.value; }).join(', ');
      var row = {
        rider_name: val(bf, 'rider_name'), phone: val(bf, 'phone'), email: val(bf, 'email'),
        route_key: (bfrom.value !== 'other' && bto.value !== 'other') ? bfrom.value + '-' + bto.value : null,
        pickup: pick(bfrom, 'from_other_text'), dropoff: pick(bto, 'to_other_text'),
        ride_date: val(bf, 'ride_date'), ride_time: val(bf, 'ride_time'), round_trip: bf.elements.round_trip.checked,
        passengers: parseInt(val(bf, 'passengers') || '1', 10), needs: needs || null, eligibility: val(bf, 'eligibility'),
        pay_method: val(bf, 'pay_method'), org_code: val(bf, 'org_code'), notes: val(bf, 'notes'), source: 'web'
      };
      if (!row.pickup || !row.dropoff) { status(bf, false, 'Please type the pickup and drop-off address.'); return; }
      var btn = $('button[type=submit]', bf); btn.disabled = true; btn.textContent = 'Sending…';
      save('ifal_ride_requests', row).then(function () {
        status(bf, true, 'Thank you, ' + row.rider_name.split(' ')[0] + '! Your ride request was received. We will call or text <b>' + row.phone + '</b> to confirm the time and price. Need it sooner? Call <a href="tel:' + C.phoneTel + '">' + C.phoneDisplay + '</a>.');
        bf.reset(); upd();
      }).catch(function () {
        status(bf, false, 'Sorry, the request did not go through. Please call or text <a href="tel:' + C.phoneTel + '">' + C.phoneDisplay + '</a> and we will book it for you.');
      }).then(function () { btn.disabled = false; btn.textContent = 'Request my ride'; });
    });
  }

  /* organization account request */
  var of = $('#org-form');
  if (of) of.addEventListener('submit', function (e) {
    e.preventDefault();
    if (val(of, 'website')) return;
    if (!of.reportValidity()) return;
    var row = {
      org_name: val(of, 'org_name'), org_type: val(of, 'org_type'), contact_name: val(of, 'contact_name'), contact_title: val(of, 'contact_title'),
      email: val(of, 'email'), phone: val(of, 'phone'), town: val(of, 'town'), est_rides_per_month: val(of, 'est_rides'), billing: val(of, 'billing'),
      grant_funded: of.elements.grant_funded.value === 'yes' ? true : (of.elements.grant_funded.value === 'no' ? false : null),
      grant_name: val(of, 'grant_name'), reporting_needs: val(of, 'reporting_needs'), notes: val(of, 'notes')
    };
    var btn = $('button[type=submit]', of); btn.disabled = true; btn.textContent = 'Sending…';
    save('ifal_org_requests', row).then(function () {
      status(of, true, 'Thank you! We received the request for <b>' + row.org_name.replace(/</g, '&lt;') + '</b>. We will reach out within 2 business days to set up your organization account.');
      of.reset();
    }).catch(function () {
      status(of, false, 'Sorry, that did not go through. Please call <a href="tel:' + C.phoneTel + '">' + C.phoneDisplay + '</a>.');
    }).then(function () { btn.disabled = false; btn.textContent = 'Request an organization account'; });
  });
})();
