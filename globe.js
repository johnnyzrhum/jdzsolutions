// Home page globe: real coastlines (Natural Earth 110m, public domain), Florida just left of centre,
// lines out to our markets. Drag to turn it (mouse can also tilt); it drifts back to Florida.
// Replaces the static fallback image in .globe-wrap. Data comes from globe-data.js.
(function () {
  var D = window.GLOBE_DATA; if (!D) return;
  // Phones: a lighter globe. No glow filters, no moving dashes, fewer points per frame, bigger tap targets,
  // and one extra zoom level so single cities are easy to tap.
  var LITE = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth < 768;
  var STEP = LITE ? 2 : 1, ARC_N = LITE ? 24 : 60;
  var BASE_R = 250, ZOOM_IN = 2.6, zoom = 1, R = BASE_R, CX = 400, CY = 288, NS = 'http://www.w3.org/2000/svg';
  var REST_LON = D.places.fl[0] + 13, REST_LAT = 26, LAT0 = REST_LAT * Math.PI / 180, TILT = 25;
  var rad = Math.PI / 180;
  function proj(lon, lat, L0, h) {
    h = h || 1; var l = lon * rad, p = lat * rad;
    var c = Math.sin(LAT0) * Math.sin(p) + Math.cos(LAT0) * Math.cos(p) * Math.cos(l - L0);
    var x = R * h * Math.cos(p) * Math.sin(l - L0);
    var y = R * h * (Math.cos(LAT0) * Math.sin(p) - Math.sin(LAT0) * Math.cos(p) * Math.cos(l - L0));
    return [CX + x, CY - y, c];
  }
  function limb(x, y) { var dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy) || 1; return [CX + dx / d * R, CY + dy / d * R]; }
  function f(n) { return n.toFixed(1); }
  function landFill(L0) {
    var out = [];
    D.land.forEach(function (ring) {
      var any = false, s = '';
      for (var i = 0; i < ring.length; i += STEP) {
        var p = proj(ring[i][0], ring[i][1], L0);
        if (p[2] > 0) any = true; else { var q = limb(p[0], p[1]); p[0] = q[0]; p[1] = q[1]; }
        s += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]);
      }
      if (any) out.push(s + 'Z');
    });
    return out.join('');
  }
  function coast(L0) {
    var s = '';
    D.land.forEach(function (ring) {
      var pen = false;
      for (var i = 0; i <= ring.length; i += STEP) {
        var pt = ring[i % ring.length], p = proj(pt[0], pt[1], L0);
        if (p[2] > 0.02) { s += (pen ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); pen = true; } else pen = false;
      }
    });
    return s;
  }
  function grat(L0) {
    var s = '';
    for (var lon = -180; lon < 180; lon += 30) { var pen = false; for (var lat = -90; lat <= 90; lat += 3) { var p = proj(lon, lat, L0); if (p[2] > 0) { s += (pen ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); pen = true; } else pen = false; } }
    for (var la = -60; la <= 60; la += 30) { var pn = false; for (var lo = -180; lo <= 180; lo += 3) { var q = proj(lo, la, L0); if (q[2] > 0) { s += (pn ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1]); pn = true; } else pn = false; } }
    return s;
  }
  function vec(lon, lat) { var l = lon * rad, p = lat * rad; return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)]; }
  function LIFT(d) { return 0.03 + 0.15 * Math.min(1, d / 1.2); }   // short hops stay low
  function arc(a, b, L0) {
    var A = vec(a[0], a[1]), B = vec(b[0], b[1]);
    var d = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), sn = Math.sin(d) || 1, s = '', pen = false;
    for (var i = 0; i <= ARC_N; i++) {
      var t = i / ARC_N, k1 = Math.sin((1 - t) * d) / sn, k2 = Math.sin(t * d) / sn;
      var x = k1 * A[0] + k2 * B[0], y = k1 * A[1] + k2 * B[1], z = k1 * A[2] + k2 * B[2];
      var lon = Math.atan2(y, x) / rad, lat = Math.asin(z) / rad, h = 1 + LIFT(d) * Math.sin(Math.PI * t);
      var p = proj(lon, lat, L0, h), vis = p[2] > 0 || Math.hypot(p[0] - CX, p[1] - CY) > R;
      if (vis) { s += (pen ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); pen = true; } else pen = false;
    }
    return s;
  }
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  var img = document.querySelector('#global-reach .globe-wrap img'); if (!img) return;
  var svg = el('svg', { viewBox: '0 0 800 620', 'aria-hidden': 'true', style: 'display:block;width:100%;height:auto' });
  svg.innerHTML = '<style>.gs-flow{animation:gsflow 1.6s linear infinite}@keyframes gsflow{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}.gs-pulse{transform-box:fill-box;transform-origin:center;animation:gspulse 3s ease-out infinite}@keyframes gspulse{from{transform:scale(1);opacity:.9}to{transform:scale(2.4);opacity:0}}@media (prefers-reduced-motion: reduce){.gs-flow,.gs-pulse{animation:none}}</style>' +
    '<defs><radialGradient id="gs-g" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#0b68ff" stop-opacity=".34"/><stop offset=".65" stop-color="#053373" stop-opacity=".2"/><stop offset="1" stop-color="#020711" stop-opacity="0"/></radialGradient>' +
    '<filter id="gs-glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="gs-soft"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="gs-aglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
    '<rect width="800" height="620" fill="url(#gs-g)"/>' +
    '<g fill="none" stroke="#1598ff" filter="url(#gs-glow)"><circle class="gs-limb" cx="400" cy="288" r="250" stroke-width="3"/><path class="gs-grat" stroke-width="1.2" opacity=".45"/>' +
    '<g class="gs-rings" transform="translate(400 288)" stroke-width="2" opacity=".75"><ellipse rx="345" ry="100" transform="rotate(12)"/><ellipse rx="345" ry="100" transform="rotate(-15)"/><ellipse rx="295" ry="60" transform="rotate(28)"/></g></g>' +
    '<g filter="url(#gs-soft)"><path class="gs-land" fill="#0b63c7" fill-opacity=".22"/><path class="gs-coast" fill="none" stroke="#34d7ff" stroke-width="1.4" stroke-linejoin="round"/></g>' +
    '<g fill="none" stroke-linecap="round" filter="url(#gs-glow)" class="gs-arcs"></g><g filter="url(#gs-glow)" class="gs-dots"></g>' +
    '<g filter="url(#gs-aglow)" pointer-events="none"><circle class="gs-pulse" r="12" fill="none" stroke="#ffb547" stroke-width="1.5"/><path class="gs-fl" fill="#ffb547" fill-opacity=".45" stroke="#ffc766" stroke-width="1.6" stroke-linejoin="round"/></g>' +
    '<g class="gs-base" transform="translate(400 568)" fill="none" stroke="#1598ff" opacity=".85" filter="url(#gs-glow)"><ellipse rx="235" ry="42" stroke-width="3"/><ellipse rx="180" ry="28" stroke-width="2"/><ellipse rx="110" ry="16" stroke-width="2"/></g>';
  if (LITE) {
    Array.prototype.forEach.call(svg.querySelectorAll('[filter]'), function (g) { g.removeAttribute('filter'); });
    svg.classList.add('gs-lite');
  }
  img.replaceWith(svg);
  var q = function (c) { return svg.querySelector(c); };
  var gArcs = q('.gs-arcs'), gDots = q('.gs-dots');
  // Current markets: U.S. cities (NFL, NBA, MLB and NHL markets, Austin, and college towns), the UK and India
  // (flowing dashed lines, solid dots).
  // Expanding markets: Australia, and Canada when SHOW_CANADA is on (fainter dotted lines, hollow dots).
  // Home is Florida; Florida cities sit inside it, so they get dots but no line.
  var CITIES = [
    { n: 'Phoenix', c: [-112.07, 33.45], g: 'us' },
    { n: 'Atlanta', c: [-84.39, 33.75], g: 'us' },
    { n: 'Baltimore', c: [-76.61, 39.29], g: 'us' },
    { n: 'Buffalo', c: [-78.88, 42.89], g: 'us' },
    { n: 'Charlotte', c: [-80.84, 35.23], g: 'us' },
    { n: 'Chicago', c: [-87.63, 41.88], g: 'us' },
    { n: 'Cincinnati', c: [-84.51, 39.1], g: 'us' },
    { n: 'Cleveland', c: [-81.69, 41.5], g: 'us' },
    { n: 'Dallas', c: [-96.8, 32.78], g: 'us' },
    { n: 'Denver', c: [-104.99, 39.74], g: 'us' },
    { n: 'Detroit', c: [-83.05, 42.33], g: 'us' },
    { n: 'Green Bay', c: [-88.02, 44.51], g: 'us' },
    { n: 'Houston', c: [-95.37, 29.76], g: 'us' },
    { n: 'Indianapolis', c: [-86.16, 39.77], g: 'us' },
    { n: 'Jacksonville', c: [-81.66, 30.33], g: 'us', noLine: true },
    { n: 'Kansas City', c: [-94.58, 39.1], g: 'us' },
    { n: 'Las Vegas', c: [-115.14, 36.17], g: 'us' },
    { n: 'Los Angeles', c: [-118.24, 34.05], g: 'us' },
    { n: 'Miami', c: [-80.19, 25.76], g: 'us', noLine: true },
    { n: 'Minneapolis', c: [-93.27, 44.98], g: 'us' },
    { n: 'Nashville', c: [-86.78, 36.16], g: 'us' },
    { n: 'Boston', c: [-71.06, 42.36], g: 'us' },
    { n: 'New Orleans', c: [-90.07, 29.95], g: 'us' },
    { n: 'New York', c: [-74.01, 40.71], g: 'us' },
    { n: 'Philadelphia', c: [-75.17, 39.95], g: 'us' },
    { n: 'Pittsburgh', c: [-79.99, 40.44], g: 'us' },
    { n: 'San Francisco', c: [-122.42, 37.77], g: 'us' },
    { n: 'Seattle', c: [-122.33, 47.61], g: 'us' },
    { n: 'Tampa Bay', c: [-82.46, 27.95], g: 'us', noLine: true },
    { n: 'Washington, D.C.', c: [-77.04, 38.91], g: 'us' },
    { n: 'Austin', c: [-97.74, 30.27], g: 'us' },
    // Other pro-sports markets (NBA, MLB, NHL) not covered above.
    { n: 'San Antonio', c: [-98.49, 29.42], g: 'us' },
    { n: 'Portland', c: [-122.68, 45.52], g: 'us' },
    { n: 'Sacramento', c: [-121.49, 38.58], g: 'us' },
    { n: 'Salt Lake City', c: [-111.89, 40.76], g: 'us' },
    { n: 'San Diego', c: [-117.16, 32.72], g: 'us' },
    { n: 'Oklahoma City', c: [-97.52, 35.47], g: 'us' },
    { n: 'Memphis', c: [-90.05, 35.15], g: 'us' },
    { n: 'Milwaukee', c: [-87.91, 43.04], g: 'us' },
    { n: 'St. Louis', c: [-90.2, 38.63], g: 'us' },
    { n: 'Columbus', c: [-82.99, 39.96], g: 'us' },
    { n: 'Raleigh', c: [-78.64, 35.78], g: 'us' },
    { n: 'Orlando', c: [-81.38, 28.54], g: 'us', noLine: true },
    // College towns: dots only, so the lines don't bunch up.
    { n: 'Tuscaloosa', c: [-87.57, 33.21], g: 'us', noLine: true },
    { n: 'Auburn', c: [-85.48, 32.61], g: 'us', noLine: true },
    { n: 'Athens', c: [-83.38, 33.96], g: 'us', noLine: true },
    { n: 'Baton Rouge', c: [-91.15, 30.45], g: 'us', noLine: true },
    { n: 'Knoxville', c: [-83.92, 35.96], g: 'us', noLine: true },
    { n: 'Clemson', c: [-82.84, 34.68], g: 'us', noLine: true },
    { n: 'College Station', c: [-96.33, 30.63], g: 'us', noLine: true },
    { n: 'Norman', c: [-97.44, 35.22], g: 'us', noLine: true },
    { n: 'Lincoln', c: [-96.7, 40.81], g: 'us', noLine: true },
    { n: 'Ann Arbor', c: [-83.74, 42.28], g: 'us', noLine: true },
    { n: 'State College', c: [-77.86, 40.79], g: 'us', noLine: true },
    { n: 'South Bend', c: [-86.25, 41.68], g: 'us', noLine: true },
    { n: 'Madison', c: [-89.4, 43.07], g: 'us', noLine: true },
    { n: 'Eugene', c: [-123.09, 44.05], g: 'us', noLine: true },
    { n: 'Boise', c: [-116.2, 43.62], g: 'us', noLine: true },
    { n: 'Gainesville', c: [-82.32, 29.65], g: 'us', noLine: true },
    { n: 'Tallahassee', c: [-84.28, 30.44], g: 'us', noLine: true },
    { n: 'London', c: [-0.13, 51.51], g: 'uk' },
    { n: 'Manchester', c: [-2.24, 53.48], g: 'uk' },
    { n: 'Birmingham', c: [-1.9, 52.49], g: 'uk' },
    { n: 'Leeds', c: [-1.55, 53.8], g: 'uk' },
    { n: 'Liverpool', c: [-2.98, 53.41], g: 'uk' },
    { n: 'Bristol', c: [-2.59, 51.45], g: 'uk' },
    { n: 'Newcastle', c: [-1.61, 54.98], g: 'uk' },
    { n: 'Glasgow', c: [-4.25, 55.86], g: 'uk' },
    { n: 'Edinburgh', c: [-3.19, 55.95], g: 'uk' },
    { n: 'Cardiff', c: [-3.18, 51.48], g: 'uk' },
    { n: 'Belfast', c: [-5.93, 54.6], g: 'uk' },
    { n: 'Mumbai', c: [72.88, 19.08], g: 'in' },
    { n: 'Delhi', c: [77.21, 28.61], g: 'in' },
    { n: 'Bengaluru', c: [77.59, 12.97], g: 'in' },
    { n: 'Hyderabad', c: [78.49, 17.39], g: 'in' },
    { n: 'Chennai', c: [80.27, 13.08], g: 'in' },
    { n: 'Kolkata', c: [88.36, 22.57], g: 'in' },
    { n: 'Pune', c: [73.86, 18.52], g: 'in' },
    { n: 'Ahmedabad', c: [72.57, 23.02], g: 'in' },
    { n: 'Jaipur', c: [75.79, 26.91], g: 'in' },
    { n: 'Kochi', c: [76.27, 9.93], g: 'in' },
    { n: 'Chandigarh', c: [76.78, 30.73], g: 'in' },
    { n: 'Toronto', c: [-79.38, 43.65], g: 'ca' },
    { n: 'Montreal', c: [-73.57, 45.5], g: 'ca' },
    { n: 'Vancouver', c: [-123.12, 49.28], g: 'ca' },
    { n: 'Calgary', c: [-114.07, 51.05], g: 'ca' },
    { n: 'Edmonton', c: [-113.49, 53.55], g: 'ca' },
    { n: 'Ottawa', c: [-75.7, 45.42], g: 'ca' },
    { n: 'Winnipeg', c: [-97.14, 49.9], g: 'ca' },
    { n: 'Quebec City', c: [-71.21, 46.81], g: 'ca' },
    { n: 'Halifax', c: [-63.58, 44.65], g: 'ca' },
    { n: 'Victoria', c: [-123.37, 48.43], g: 'ca' },
    { n: 'Saskatoon', c: [-106.67, 52.13], g: 'ca' },
    { n: 'Regina', c: [-104.62, 50.45], g: 'ca' },
    { n: 'St. John\'s', c: [-52.71, 47.56], g: 'ca' },
    { n: 'Sydney', c: [151.21, -33.87], g: 'au' },
    { n: 'Melbourne', c: [144.96, -37.81], g: 'au' },
    { n: 'Brisbane', c: [153.03, -27.47], g: 'au' },
    { n: 'Perth', c: [115.86, -31.95], g: 'au' },
    { n: 'Adelaide', c: [138.6, -34.93], g: 'au' },
    { n: 'Canberra', c: [149.13, -35.28], g: 'au' },
    { n: 'Gold Coast', c: [153.43, -28.02], g: 'au' },
    { n: 'Hobart', c: [147.33, -42.88], g: 'au' },
    { n: 'Darwin', c: [130.84, -12.46], g: 'au' }
  ];
  // Canada is off the site for now (John, 30 Nov). To bring it back, set SHOW_CANADA to true
  // and restore the Canada row in index.html; the cities stay listed above.
  var SHOW_CANADA = false;
  if (!SHOW_CANADA) CITIES = CITIES.filter(function (c) { return c.g !== 'ca'; });
  var NOTES = {
    us: 'Supported by JDZ Solutions, along with communities across the U.S., large and small.',
    uk: 'Supported by JDZ Solutions, with clients and partners across the United Kingdom.',
    in: 'Supported by JDZ Solutions, with clients and partners across India.',
    au: 'Expanding. JDZ Solutions is bringing its work to Australia.',
    ca: 'Expanding. JDZ Solutions is bringing its work to Canada.'
  };
  var HOME = { n: 'Florida', note: 'Home base of JDZ Solutions.' };
  CITIES.forEach(function (city) {
    var future = city.g === 'au' || city.g === 'ca';
    var us = city.g === 'us';
    if (!city.noLine) city.arc = el('path', { stroke: '#bff3ff', 'stroke-width': future ? 1 : us ? .9 : 1.2, 'stroke-dasharray': future ? '1.5 7' : us ? '3 6' : '5 7', opacity: future ? .5 : us ? .45 : .65, 'class': future || LITE ? '' : 'gs-flow' }, gArcs);
    city.dot = el('circle', future ? { r: 3, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.3 } : { r: 2.8, fill: '#ffffff' }, gDots);
    city.hit = el('circle', { r: LITE ? 18 : 8, fill: 'transparent', 'class': 'gs-hit' }, gDots);   // bigger than the dot, easier to tap
    city.hit.__city = city;
  });
  // Florida's own tap area sits underneath the city dots, so Tampa, Miami, Jacksonville and the
  // other Florida cities can be tapped; tapping the rest of Florida opens "Home base".
  var homeHit = el('circle', { r: LITE ? 26 : 16, fill: 'transparent', 'class': 'gs-hit' });
  gDots.parentNode.insertBefore(homeHit, gDots);
  homeHit.__city = HOME;
  var wrap = svg.parentNode;
  var pop = document.createElement('div');
  pop.className = 'globe-pop'; pop.hidden = true;
  pop.innerHTML = '<em></em><strong></strong><span></span>';
  var openCity = null;
  function placePop() {
    if (!openCity) return;
    var p = openCity.xy;
    if (!p || p[2] <= 0) { closePop(); return; }
    var box = svg.getBoundingClientRect(), wb = wrap.getBoundingClientRect(), k = box.width / 800;
    pop.style.left = (box.left - wb.left + p[0] * k) + 'px';
    pop.style.top = (box.top - wb.top + p[1] * k) + 'px';
  }
  function openPop(city) {
    openCity = city;
    pop.querySelector('em').textContent = city === HOME ? 'Home base' : (city.g === 'au' || city.g === 'ca') ? 'Expanding market' : 'Current market';
    pop.querySelector('em').className = city === HOME ? 'is-home' : (city.g === 'au' || city.g === 'ca') ? 'is-next' : '';
    pop.querySelector('strong').textContent = city.n;
    pop.querySelector('span').textContent = city.note || NOTES[city.g];
    pop.hidden = false; placePop();
  }
  function closePop() { openCity = null; pop.hidden = true; }
  // The dot nearest the tap wins (dots overlap when zoomed out, e.g. inside Florida).
  // Florida (the pulse centre) wins when the tap is closer to it than to any city dot.
  function nearestCity(clientX, clientY) {
    var b = svg.getBoundingClientRect(), k = 800 / b.width;
    var x = (clientX - b.left) * k, y = (clientY - b.top) * k;
    var best = null, bestD = (LITE ? 18 : 8) + 2;
    CITIES.forEach(function (c) {
      if (!c.xy || c.xy[2] <= 0) return;
      var d = Math.hypot(c.xy[0] - x, c.xy[1] - y);
      if (d < bestD) { bestD = d; best = c; }
    });
    if (HOME.xy && HOME.xy[2] > 0) {
      var hd = Math.hypot(HOME.xy[0] - x, HOME.xy[1] - y);
      if (hd < (LITE ? 26 : 16) && (!best || hd < bestD)) best = HOME;   // the pulse centre itself means Florida
    }
    return best;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });
  document.addEventListener('pointerdown', function (e) { if (!svg.contains(e.target) && !pop.contains(e.target)) closePop(); });
  function draw(lonDeg) {
    var L0 = lonDeg * rad;
    R = BASE_R * zoom;
    var ta = zoom > 1 ? 'none' : 'pan-y'; if (svg.style.touchAction !== ta) svg.style.touchAction = ta;
    q('.gs-limb').setAttribute('r', f(R));
    var deco = Math.max(0, 1 - (zoom - 1) / 0.6);   // rings and base fade out as it zooms in
    q('.gs-rings').style.opacity = .75 * deco; q('.gs-base').style.opacity = .85 * deco;
    q('.gs-grat').setAttribute('d', grat(L0));
    q('.gs-land').setAttribute('d', landFill(L0));
    q('.gs-coast').setAttribute('d', coast(L0));
    var fl = D.places.fl;
    CITIES.forEach(function (city) {
      var pr = proj(city.c[0], city.c[1], L0), show = pr[2] > 0 ? '' : 'none';
      if (city.arc) city.arc.setAttribute('d', arc(fl, city.c, L0));
      [city.dot, city.hit].forEach(function (e) { e.setAttribute('cx', f(pr[0])); e.setAttribute('cy', f(pr[1])); e.style.display = show; });
      city.xy = pr;
    });
    placePop();
    var fp = proj(fl[0], fl[1], L0), s = '';
    D.fl.forEach(function (pt, i) { var p = proj(pt[0], pt[1], L0); s += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); });
    q('.gs-fl').setAttribute('d', s + 'Z');
    var pulse = q('.gs-pulse'); pulse.setAttribute('cx', f(fp[0])); pulse.setAttribute('cy', f(fp[1]));
    homeHit.setAttribute('cx', f(fp[0])); homeHit.setAttribute('cy', f(fp[1])); HOME.xy = fp;
    pulse.style.display = q('.gs-fl').style.display = fp[2] > 0 ? '' : 'none';
  }
  // No motion on its own. Drag (mouse) or swipe sideways (touch) to spin it; it coasts to a stop.
  var moveFrame = null, lastTap = 0, tapX = 0, tapY = 0, downX = 0, downY = 0, downTarget = null, lon = REST_LON, tilt = REST_LAT, dragging = false, lastX = 0, lastY = 0, lastT = 0, vel = 0, raf = null, id = null, mouse = false;
  function setTilt(t) {
    var lo = zoom > 1 ? -60 : REST_LAT - TILT, hi = zoom > 1 ? 70 : REST_LAT + TILT;
    tilt = Math.max(lo, Math.min(hi, t)); LAT0 = tilt * Math.PI / 180;
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  svg.style.cursor = 'grab'; svg.style.touchAction = 'pan-y';
  draw(lon);
  var hint = document.createElement('p');
  hint.className = 'globe-hint';
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  hint.textContent = (LITE ? 'Swipe' : 'Drag') + ' to explore \u00b7 ' + (fine ? 'Double-click' : 'Double-tap') + ' to zoom';
  svg.insertAdjacentElement('afterend', hint);
  wrap.appendChild(pop);

  // Screen point -> longitude/latitude on the globe (null if off the globe).
  function unproject(clientX, clientY) {
    var b = svg.getBoundingClientRect(), k = 800 / b.width;
    var x = (clientX - b.left) * k - CX, y = -((clientY - b.top) * k - CY), rho = Math.hypot(x, y) / R;
    if (rho > 1) return null;
    var c = Math.asin(rho), L0 = lon * rad;
    if (rho === 0) return [lon, tilt];
    var lat = Math.asin(Math.cos(c) * Math.sin(LAT0) + y * Math.sin(c) * Math.cos(LAT0) / (rho * R));
    var lo = L0 + Math.atan2(x * Math.sin(c), rho * R * Math.cos(c) * Math.cos(LAT0) - y * Math.sin(c) * Math.sin(LAT0));
    return [lo / rad, lat / rad];
  }
  function animateTo(toLon, toTilt, toZoom, done) {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    var dl = ((toLon - lon) % 360 + 540) % 360 - 180, fl0 = lon, ft = tilt, fz = zoom, t0 = null, DUR = 700;
    if (reduce) { zoom = toZoom; lon = fl0 + dl; setTilt(toTilt); draw(lon); if (done) done(); return; }
    function step(now) {
      if (t0 === null) t0 = now;
      var t = Math.min(1, (now - t0) / DUR), e = 1 - Math.pow(1 - t, 3);
      zoom = fz + (toZoom - fz) * e; lon = fl0 + dl * e; setTilt(ft + (toTilt - ft) * e); draw(lon);
      if (t < 1) raf = requestAnimationFrame(step); else { raf = null; if (done) done(); }
    }
    raf = requestAnimationFrame(step);
  }
  // Double-click steps in twice (good for small countries like the UK), then a third zooms back out.
  var ZOOM_LEVELS = LITE ? [1, ZOOM_IN, 6, 12] : [1, ZOOM_IN, 6];
  function toggleZoom(cx, cy) {
    clearTimeout(homeTimer);
    var next = ZOOM_LEVELS.filter(function (z) { return z > zoom + 0.01; })[0];
    if (!next) { animateTo(lon, Math.max(REST_LAT - TILT, Math.min(REST_LAT + TILT, tilt)), 1, scheduleHome); return; }
    var at = unproject(cx, cy) || [lon, tilt];
    if (zoom === 1) zoom = 1.0001;   // lets the target tilt go beyond the normal range
    animateTo(at[0], at[1], next);
  }
  // A few seconds after the visitor lets go, ease back so Florida is home again.
  var homeTimer = null;
  function scheduleHome() {
    clearTimeout(homeTimer);
    if (zoom > 1) return;   // exploring up close: stay put until they zoom back out
    homeTimer = setTimeout(function () {
      var diff = ((REST_LON - lon) % 360 + 540) % 360 - 180;   // shortest way round
      var tdiff = REST_LAT - tilt;
      if (Math.abs(diff) < 0.1 && Math.abs(tdiff) < 0.1) return;
      if (reduce) { lon = REST_LON; setTilt(REST_LAT); draw(lon); return; }
      var from = lon, tfrom = tilt, t0 = null, DUR = 1600;
      function step(now) {
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / DUR), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        lon = from + diff * e; setTilt(tfrom + tdiff * e); draw(lon);
        if (t < 1) raf = requestAnimationFrame(step); else { raf = null; lon = REST_LON; setTilt(REST_LAT); }
      }
      raf = requestAnimationFrame(step);
    }, 3000);
  }
  function glide() {
    vel *= 0.94; lon += vel;
    draw(lon);
    if (Math.abs(vel) > 0.02) raf = requestAnimationFrame(glide); else { raf = null; scheduleHome(); }
  }
  svg.addEventListener('pointerdown', function (e) {
    downX = e.clientX; downY = e.clientY; downTarget = e.target;
    dragging = true; id = e.pointerId; lastX = e.clientX; lastY = e.clientY; lastT = e.timeStamp; vel = 0; mouse = e.pointerType === 'mouse' || zoom > 1;   // when zoomed in, touch can tilt too
    clearTimeout(homeTimer);
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    try { svg.setPointerCapture(id); } catch (err) {} svg.style.cursor = 'grabbing';
  });
  svg.addEventListener('pointermove', function (e) {
    if (!dragging || e.pointerId !== id || pinch) return;
    var scale = 180 / svg.getBoundingClientRect().width / zoom;   // a full drag across turns it about half way
    var d = -(e.clientX - lastX) * scale;
    lon += d; vel = d; lastX = e.clientX; lastT = e.timeStamp;
    // Drag up or down to tilt: always with a mouse; with a finger only while zoomed in
    // (zoomed out, vertical swipes scroll the page).
    if (mouse) { setTilt(tilt + (e.clientY - lastY) * scale); lastY = e.clientY; }
    if (!moveFrame) moveFrame = requestAnimationFrame(function () { moveFrame = null; draw(lon); });
  });
  function end(e) {
    if (!dragging || e.pointerId !== id || pinch) return;
    dragging = false; svg.style.cursor = 'grab';
    // A tap (barely moved) on a dot opens its note; anything else was a drag.
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
      // Two quick taps (or a double-click) zoom in on that spot, or back out.
      if (e.timeStamp - lastTap < 320 && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 30) {
        lastTap = 0; closePop(); toggleZoom(e.clientX, e.clientY); return;
      }
      lastTap = e.timeStamp; tapX = e.clientX; tapY = e.clientY;
      var hitCity = nearestCity(e.clientX, e.clientY);
      if (hitCity) openPop(hitCity); else closePop();
      return;
    }
    closePop();
    if (!reduce && e.timeStamp - lastT < 80 && Math.abs(vel) > 0.05) raf = requestAnimationFrame(glide);
    else scheduleHome();
  }
  // Pinch to zoom (two fingers), and trackpad pinch on a Mac (wheel + ctrlKey).
  var ZMAX = LITE ? 12 : 6, touches = {}, pinch = null, pinchFrame = null;
  function count() { return Object.keys(touches).length; }
  function spread() { var p = Object.keys(touches).map(function (k) { return touches[k]; }); return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1; }
  function setZoom(z) {
    zoom = Math.max(1, Math.min(ZMAX, z));
    if (!pinchFrame) pinchFrame = requestAnimationFrame(function () { pinchFrame = null; draw(lon); });
  }
  function pinchDone() {
    if (zoom < 1.05) { zoom = 1; setTilt(tilt); draw(lon); scheduleHome(); }
  }
  svg.addEventListener('pointerdown', function (e) {
    touches[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (count() === 2) {
      dragging = false; clearTimeout(homeTimer); closePop(); lastTap = 0;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      pinch = { d: spread(), z: zoom };
    }
  });
  svg.addEventListener('pointermove', function (e) {
    if (!touches[e.pointerId]) return;
    touches[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (pinch && count() >= 2) setZoom(pinch.z * spread() / pinch.d);
  });
  function lift(e) {
    delete touches[e.pointerId];
    if (pinch && count() < 2) { pinch = null; pinchDone(); }
  }
  svg.addEventListener('pointerup', lift);
  svg.addEventListener('pointercancel', lift);
  svg.addEventListener('wheel', function (e) {
    if (!e.ctrlKey) return;   // plain scrolling still scrolls the page
    e.preventDefault(); clearTimeout(homeTimer); closePop();
    setZoom(zoom * Math.exp(-e.deltaY * 0.01));
    clearTimeout(svg.__wheelEnd); svg.__wheelEnd = setTimeout(pinchDone, 200);
  }, { passive: false });
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
})();
