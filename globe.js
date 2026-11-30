// Home page globe: real coastlines (Natural Earth 110m, public domain), Florida just left of centre,
// lines out to our markets. Drag to turn it (mouse can also tilt); it drifts back to Florida.
// Replaces the static fallback image in .globe-wrap. Data comes from globe-data.js.
(function () {
  var D = window.GLOBE_DATA; if (!D) return;
  var R = 250, CX = 400, CY = 288, NS = 'http://www.w3.org/2000/svg';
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
      for (var i = 0; i < ring.length; i++) {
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
      for (var i = 0; i <= ring.length; i++) {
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
  function arc(a, b, L0) {
    var A = vec(a[0], a[1]), B = vec(b[0], b[1]);
    var d = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), sn = Math.sin(d) || 1, s = '', pen = false;
    for (var i = 0; i <= 60; i++) {
      var t = i / 60, k1 = Math.sin((1 - t) * d) / sn, k2 = Math.sin(t * d) / sn;
      var x = k1 * A[0] + k2 * B[0], y = k1 * A[1] + k2 * B[1], z = k1 * A[2] + k2 * B[2];
      var lon = Math.atan2(y, x) / rad, lat = Math.asin(z) / rad, h = 1 + 0.18 * Math.sin(Math.PI * t);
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
    '<g fill="none" stroke="#1598ff" filter="url(#gs-glow)"><circle cx="400" cy="288" r="250" stroke-width="3"/><path class="gs-grat" stroke-width="1.2" opacity=".45"/>' +
    '<g transform="translate(400 288)" stroke-width="2" opacity=".75"><ellipse rx="345" ry="100" transform="rotate(12)"/><ellipse rx="345" ry="100" transform="rotate(-15)"/><ellipse rx="295" ry="60" transform="rotate(28)"/></g></g>' +
    '<g filter="url(#gs-soft)"><path class="gs-land" fill="#0b63c7" fill-opacity=".22"/><path class="gs-coast" fill="none" stroke="#34d7ff" stroke-width="1.4" stroke-linejoin="round"/></g>' +
    '<g fill="none" stroke-linecap="round" filter="url(#gs-glow)" class="gs-arcs"></g><g filter="url(#gs-glow)" class="gs-dots"></g>' +
    '<g filter="url(#gs-aglow)"><circle class="gs-pulse" r="12" fill="none" stroke="#ffb547" stroke-width="1.5"/><path class="gs-fl" fill="#ffb547" fill-opacity=".45" stroke="#ffc766" stroke-width="1.6" stroke-linejoin="round"/></g>' +
    '<g transform="translate(400 568)" fill="none" stroke="#1598ff" opacity=".85" filter="url(#gs-glow)"><ellipse rx="235" ry="42" stroke-width="3"/><ellipse rx="180" ry="28" stroke-width="2"/><ellipse rx="110" ry="16" stroke-width="2"/></g>';
  img.replaceWith(svg);
  var q = function (c) { return svg.querySelector(c); };
  var gArcs = q('.gs-arcs'), gDots = q('.gs-dots');
  var targets = [['wc', true], ['uk', true], ['in', true], ['au', false]];
  var arcEls = targets.map(function (t) {
    return el('path', { stroke: '#bff3ff', 'stroke-width': t[1] ? 2 : 1.5, 'stroke-dasharray': t[1] ? '5 7' : '2 8', opacity: t[1] ? .9 : .6, 'class': t[1] ? 'gs-flow' : '' }, gArcs);
  });
  var dotEls = targets.map(function (t) {
    return el('circle', t[1] ? { r: 5.5, fill: '#ffffff' } : { r: 5.5, fill: 'none', stroke: '#ffffff', 'stroke-width': 2 }, gDots);
  });
  function draw(lonDeg) {
    var L0 = lonDeg * rad;
    q('.gs-grat').setAttribute('d', grat(L0));
    q('.gs-land').setAttribute('d', landFill(L0));
    q('.gs-coast').setAttribute('d', coast(L0));
    var fl = D.places.fl;
    targets.forEach(function (t, i) {
      var p = D.places[t[0]], pr = proj(p[0], p[1], L0);
      arcEls[i].setAttribute('d', arc(fl, p, L0));
      dotEls[i].setAttribute('cx', f(pr[0])); dotEls[i].setAttribute('cy', f(pr[1]));
      dotEls[i].style.display = pr[2] > 0 ? '' : 'none';
    });
    var fp = proj(fl[0], fl[1], L0), s = '';
    D.fl.forEach(function (pt, i) { var p = proj(pt[0], pt[1], L0); s += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); });
    q('.gs-fl').setAttribute('d', s + 'Z');
    var pulse = q('.gs-pulse'); pulse.setAttribute('cx', f(fp[0])); pulse.setAttribute('cy', f(fp[1]));
    pulse.style.display = q('.gs-fl').style.display = fp[2] > 0 ? '' : 'none';
  }
  // No motion on its own. Drag (mouse) or swipe sideways (touch) to spin it; it coasts to a stop.
  var lon = REST_LON, tilt = REST_LAT, dragging = false, lastX = 0, lastY = 0, lastT = 0, vel = 0, raf = null, id = null, mouse = false;
  function setTilt(t) { tilt = Math.max(REST_LAT - TILT, Math.min(REST_LAT + TILT, t)); LAT0 = tilt * Math.PI / 180; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  svg.style.cursor = 'grab'; svg.style.touchAction = 'pan-y';
  draw(lon);
  var hint = document.createElement('p');
  hint.className = 'globe-hint';
  hint.textContent = 'Drag to explore';
  svg.insertAdjacentElement('afterend', hint);

  // A few seconds after the visitor lets go, ease back so Florida is home again.
  var homeTimer = null;
  function scheduleHome() {
    clearTimeout(homeTimer);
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
    dragging = true; id = e.pointerId; lastX = e.clientX; lastY = e.clientY; lastT = e.timeStamp; vel = 0; mouse = e.pointerType === 'mouse';
    clearTimeout(homeTimer);
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    try { svg.setPointerCapture(id); } catch (err) {} svg.style.cursor = 'grabbing';
  });
  svg.addEventListener('pointermove', function (e) {
    if (!dragging || e.pointerId !== id) return;
    var scale = 180 / svg.getBoundingClientRect().width;   // a full drag across turns it about half way
    var d = -(e.clientX - lastX) * scale;
    lon += d; vel = d; lastX = e.clientX; lastT = e.timeStamp;
    // Mouse only: drag up or down to tilt (phones keep vertical swipes for scrolling).
    if (mouse) { setTilt(tilt + (e.clientY - lastY) * scale); lastY = e.clientY; }
    draw(lon);
  });
  function end(e) {
    if (!dragging || e.pointerId !== id) return;
    dragging = false; svg.style.cursor = 'grab';
    if (!reduce && e.timeStamp - lastT < 80 && Math.abs(vel) > 0.05) raf = requestAnimationFrame(glide);
    else scheduleHome();
  }
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
})();
