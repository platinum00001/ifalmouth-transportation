/* Cape Island Transport: rule-based ride helper. No API key, nothing leaves the browser. */
(function () {
  var C = window.IFAL || {}, D = window.IFAL_DATA || { stops: {}, routes: [] };
  var money = function (n) { return '$' + n.toFixed(2); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var handoff = function () { return '<div class="handoff"><a href="tel:' + C.phoneTel + '">Call ' + esc(C.phoneDisplay) + '</a><a href="sms:' + C.smsTel + '">Text us</a><a href="book.html">Booking form</a></div>'; };
  var ALIAS = {
    coa: ['senior center', 'council on aging', 'coa', 'dillingham', 'elder', 'seniors center'],
    fhosp: ['falmouth hospital', 'ter heun', 'hospital in falmouth', 'emergency', 'hospital'],
    chc: ['community health', 'health center', 'jones rd', 'jones road', 'clinic'],
    dialysis: ['dialysis', 'fresenius', 'kidney', 'bates'],
    cch: ['cape cod hospital', 'hyannis hospital', 'hyannis'],
    cvs: ['cvs', 'davis straits'], walgreens: ['walgreens'],
    stopshop: ['stop & shop', 'stop and shop', 'stop n shop', 'stopshop', 'grocery', 'groceries', 'supermarket'],
    walmart: ['walmart', 'wal-mart', 'falmouth crossing'], mcommons: ['mashpee commons', 'mashpee'],
    ferry: ['ferry', 'woods hole', 'steamship', 'vineyard', 'boat'], bus: ['bus station', 'peter pan', 'depot', 'bus terminal', 'bus'],
    library: ['library'], canty: ['gus canty', 'canty', 'community center', 'rec center'], humsvc: ['human services'], police: ['police', 'safe meeting']
  };
  function findStops(t) {
    var hits = [];
    Object.keys(ALIAS).forEach(function (k) { ALIAS[k].forEach(function (a) { var i = t.indexOf(a); if (i > -1 && !hits.some(function (h) { return h.k === k; })) hits.push({ k: k, i: i }); }); });
    if (hits.some(function (h) { return h.k === 'cch'; }) && t.indexOf('falmouth hospital') < 0) hits = hits.filter(function (h) { return h.k !== 'fhosp'; });
    if (hits.some(function (h) { return h.k === 'bus'; }) && t.indexOf('bus') < 0) hits = hits.filter(function (h) { return h.k !== 'bus'; });
    hits.sort(function (a, b) { return a.i - b.i; });
    /* "bus" also matches inside "bus station" etc.; prefer specific stops */
    return hits.map(function (h) { return h.k; });
  }
  function routesFor(k) { return D.routes.filter(function (r) { return r.from === k || r.to === k; }); }
  function rline(r) { return '<li>' + esc(D.stops[r.from].s) + ' ↔ ' + esc(D.stops[r.to].s) + ': <b>' + money(r.price) + '</b>' + (r.typical > r.price ? ' <s>' + money(r.typical) + '</s>' : '') + '</li>'; }
  var PER_RIDE_ANSWER = 'It is $10 per ride, not per person, and we can take up to two people.';
  function asksPerRideOrRiders(t) {
    var hasPhrase = function () { for (var i = 0; i < arguments.length; i++) if (t.indexOf(arguments[i]) > -1) return true; return false; };
    if (hasPhrase(
      'per person', 'each person', 'every person', 'per rider', 'each rider', 'per passenger', 'each passenger',
      'apiece', 'per head',
      '$10 each', '$10 a person', '10 dollars each', 'ten dollars each', '10 a person', 'dollars each',
      'how many people', 'how many passengers', 'how many riders', 'how many persons',
      'how many can ride', 'how many of us', 'how many can go', 'how many can come',
      'two people', '2 people', 'two passengers', '2 passengers', 'two riders', '2 riders',
      'two persons', '2 persons', 'two of us', '2 of us', 'both of us',
      'second person', 'another person', 'extra person', 'additional person',
      'second passenger', 'another passenger', 'extra passenger', 'additional passenger',
      'is it per ride', 'is that per ride', 'per ride or per', 'per person or per ride',
      'for two people', 'for 2 people', 'ride for two', 'ride for 2',
      'do we each', 'does each', 'each pay', 'everyone pay', 'everybody pay'
    )) return true;
    if (/\b(?:can|could|take|fit|seat)\s+(?:up to\s+)?(?:2|two)\b/.test(t)) return true;
    if (/\b(?:2|two)\s+(?:people|passengers|riders|persons|adults|of us)\b/.test(t)) return true;
    if (/\b(?:people|passengers|riders|persons)\b/.test(t) && /\b(?:\$ ?10|10 dollars|ten dollars|fare|rate)\b/.test(t) && /\b(?:how many|per|each|both|two|2|every)\b/.test(t)) return true;
    return false;
  }
  function quoteLine(stops) {
    if (stops.length < 2) return '';
    var q2 = window.IFAL_QUOTE && window.IFAL_QUOTE(stops[0], stops[1]);
    if (!q2) return '';
    return ' ' + esc(D.stops[stops[0]].n) + ' → ' + esc(D.stops[stops[1]].n) + ': <b>' + money(q2.price) + '</b> one way ' + (q2.typical > q2.price ? '(other transportation services ' + money(q2.typical) + ', save ' + q2.save + '%)' : '($10 minimum fare)') + '. Round trip is ' + money(q2.price * 2) + '. <a href="book.html?from=' + stops[0] + '&to=' + stops[1] + '">Book this ride →</a>';
  }
  function answer(q) {
    var t = ' ' + q.toLowerCase().replace(/[’']/g, '') + ' ';
    var has = function () { for (var i = 0; i < arguments.length; i++) if (t.indexOf(arguments[i]) > -1) return true; return false; };
    var stops = findStops(t);
    if (asksPerRideOrRiders(t.replace(/-/g, ' '))) return PER_RIDE_ANSWER + quoteLine(stops);
    if (has('human', 'person', 'agent', 'someone', 'call you', 'phone number', 'talk to') && !has('qualify')) return 'You can reach a real person here:' + handoff();
    if (has('nonprofit', 'organization', 'organisation', 'agency', 'sober', 'recovery', 'treatment', 'grant', 'case manager', 'invoice', 'partner', 'program'))
      return 'We work with nonprofits, sober homes, recovery and treatment programs and agencies. Your organization opens an account, approves its clients (first name or an ID number is enough), and books rides. We bill the organization or its grant monthly and send a usage report for grant reporting. <a href="organizations.html">Set up an organization account →</a>';
    if (stops.length >= 2) {
      var quoted = quoteLine(stops);
      if (quoted) return quoted.replace(/^ /, '');
    }
    if (has('help with bags', 'bags', 'luggage', 'carry', 'service animal', 'assist', 'special needs', 'accommodat'))
      return 'Drivers can help with bags if needed, but do not provide personal assistance. Service animals are welcome.' + handoff();
    if (has('qualify', 'qualifies', 'eligib', 'who can', 'discount', 'low income', 'masshealth', 'insecur', 'no car', 'senior', 'veteran'))
      return 'Our listed prices are open to everyone, and they are built for people who struggle to get around: seniors, people without a car, low-income riders and anyone going to medical appointments. You do not have to show papers to book a listed ride. <a href="eligibility.html">See who qualifies →</a>';
    if (stops.length === 1) {
      var rs = routesFor(stops[0]);
      if (rs.length) return 'Rides with ' + esc(D.stops[stops[0]].n) + ' (' + esc(D.stops[stops[0]].a) + '):<ul>' + rs.map(rline).join('') + '</ul>Need a different stop? Try the fare calculator on the <a href="index.html#rides">Rides</a> section.';
      return esc(D.stops[stops[0]].n) + ' is one of our known stops. Use the <a href="index.html#calculator">fare calculator</a> to price it from any other listed stop.';
    }
    if (has('price', 'cost', 'fare', 'how much', 'cheap', 'rate', '25', 'percent'))
      return 'Up to 25% off other transportation services when booked 24 hours in advance. The minimum fare is $10 per ride, so short rides are $10. ' + PER_RIDE_ANSWER + ' For example:<ul>' + D.routes.slice(0, 1).concat(D.routes.filter(function (r) { return r.id === 'coa-stopshop' || r.id === 'bus-ferry' || r.id === 'coa-dialysis'; })).map(rline).join('') + '</ul>Name two places (like "senior center to Falmouth Hospital") and I will price it.';
    if (has('route', 'where', 'destination', 'places', 'go to', 'stops', 'list'))
      return 'We run fixed-price rides between known places in and around Falmouth: Falmouth Hospital, Cape Cod Hospital, dialysis, the Community Health Center, CVS and Walgreens, Stop & Shop, Walmart, Mashpee Commons, the Woods Hole ferry, the Falmouth bus station, the Senior Center, the library, Gus Canty Center, Human Services and the Police Station. <a href="index.html#rides">See all rides →</a>';
    if (has('minimum', 'min fare')) return 'The minimum fare is $10 per ride, including short trips. ' + PER_RIDE_ANSWER + handoff();
    if (has('hour', 'open', 'when', 'time', 'early', 'late', 'sunday', 'weekend', 'reserv', 'advance', 'ahead', 'same day', 'same-day')) return esc(C.bookAhead) + handoff();
    if (has('pay', 'square', 'card', 'cash', 'credit', 'debit'))
      return 'We confirm your ride first. Then you can pay by card with our secure Square payment link (you enter the confirmed fare), pay the driver with cash, or have it billed to your organization if you are referred by a partner program. <a href="pay.html">Payment options →</a>';
    if (has('book', 'reserve', 'schedule', 'appointment', 'ride', 'pick me', 'pickup', 'pick up'))
      return 'Three ways to book: fill out the <a href="book.html">booking form</a> (about 2 minutes), call, or text us. Rides are by reservation only, booked at least 24 hours in advance.' + handoff();
    if (has('cancel', 'change', 'late')) return 'Plans change. Call or text us as soon as you can and we will move or cancel your ride. There is no fee for cancelling ahead of time.' + handoff();
    if (has('privacy', 'private', 'information', 'data', 'hipaa')) return 'We only ask for what we need to get you there: a name, a phone number and the trip. We never post rider details, and partner organizations can refer clients by first name or an ID. <a href="privacy.html">Privacy →</a>';
    if (has('free', 'ccrta', 'sealine', 'wave', 'public transit'))
      return 'Good tip: CCRTA fixed-route buses on Cape Cod, including the Sealine between Woods Hole, Falmouth, Mashpee and Hyannis, are free to ride (capecodrta.org, 800-352-7155). We are here for the trips the bus does not cover.';
    if (has('hello', 'hi ', 'hey', 'good morning', 'good afternoon')) return 'Hi! I can tell you prices, places we go, reservations, who qualifies and how to book. Try "senior center to Stop & Shop".';
    if (has('thank')) return 'You are welcome! Have a good trip.';
    return 'I did not catch that. I can help with prices, places we go, reservations, who qualifies, paying and booking. Or you can talk to a person:' + handoff();
  }
  var launch = document.createElement('button');
  launch.className = 'chat-launch'; launch.type = 'button'; launch.setAttribute('aria-controls', 'ifal-chat'); launch.setAttribute('aria-expanded', 'false');
  launch.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg><span>Ask about a ride</span>';
  var box = document.createElement('section');
  box.className = 'chat'; box.id = 'ifal-chat'; box.setAttribute('aria-label', 'Ride helper chat'); box.setAttribute('role', 'dialog');
  box.innerHTML = '<header><img data-logo src="' + ((window.IFAL && window.IFAL.logoSrc) || 'img/logo.svg') + '" alt=""><div><b>Cape Island Transport ride helper</b><small>Instant answers · a person is a call away</small></div><button type="button" aria-label="Close chat">×</button></header>' +
    '<div class="log" aria-live="polite"></div>' +
    '<div class="chips"></div>' +
    '<form><label class="sr-only" for="ifal-chat-in">Type your question</label><input id="ifal-chat-in" autocomplete="off" placeholder="e.g. Senior center to the hospital"><button type="submit">Send</button></form>';
  document.body.appendChild(launch); document.body.appendChild(box);
  var log = box.querySelector('.log'), input = box.querySelector('input'), chips = box.querySelector('.chips');
  function add(html, who) { var m = document.createElement('div'); m.className = 'msg ' + who; m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; }
  function ask(q) { add(esc(q), 'me'); setTimeout(function () { add(answer(q), 'bot'); }, 250); }
  ['How much is a ride?', 'Senior Center to Falmouth Hospital', 'Who qualifies?', 'How do I book?', 'For organizations', 'Help with bags', 'Reservations'].forEach(function (c) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', function () { ask(c); }); chips.appendChild(b);
  });
  var greeted = false;
  function open(v) { box.classList.toggle('open', v); launch.hidden = v; launch.setAttribute('aria-expanded', String(v)); if (v) { if (!greeted) { greeted = true; add('Hi! I am the Cape Island Transport ride helper. Ask me about prices, places we go, reservations, who qualifies or how to book.', 'bot'); } input.focus(); } else launch.focus(); }
  launch.addEventListener('click', function () { open(true); });
  box.querySelector('header button').addEventListener('click', function () { open(false); });
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ''; ask(v); });
  document.querySelectorAll('[data-open-chat]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); open(true); }); });
  window.IFAL_CHAT_ANSWER = answer;
})();
