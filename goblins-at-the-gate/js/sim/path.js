/* Roads: corner points in, evenly spaced points out. Used by the simulation and the painter alike. */
(function () {
  'use strict';
  const { clamp, lerp } = LS.util;
  const STEP = 4;

  /* Round off every corner of a polyline, then resample every STEP px */
  function build(pts, radius) {
    const raw = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const r = Math.min(b[2] || radius, l1 * .5, l2 * .5);
      const p = [b[0] + (a[0] - b[0]) / l1 * r, b[1] + (a[1] - b[1]) / l1 * r], q = [b[0] + (c[0] - b[0]) / l2 * r, b[1] + (c[1] - b[1]) / l2 * r];
      for (let k = 0; k <= 14; k++) { const t = k / 14, u = 1 - t; raw.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
    }
    raw.push(pts[pts.length - 1]);
    return resample(raw);
  }
  function resample(raw) {
    const out = [[raw[0][0], raw[0][1]]]; let left = STEP;
    for (let i = 1; i < raw.length; i++) {
      let [ax, ay] = raw[i - 1]; const [bx, by] = raw[i]; let d = Math.hypot(bx - ax, by - ay);
      while (d >= left) { const t = left / d; ax += (bx - ax) * t; ay += (by - ay) * t; out.push([ax, ay]); d -= left; left = STEP; }
      left -= d;
    }
    return new Road(out);
  }

  class Road {
    /* door: from here on whoever walks this road can be seen. Before that nobody fights. */
    constructor(p) { this.p = p; this.len = (p.length - 1) * STEP; const i = p.findIndex(([x, y]) => x >= 20 && x <= 1260 && y >= 46 && y <= 704); this.door = Math.max(12, i * STEP); }
    /* Position at distance d, shifted sideways by off (positive = right-hand side) */
    at(d, off = 0, out = {}) {
      const p = this.p, n = p.length - 1, f = clamp(d / STEP, 0, n), i = Math.min(n - 1, f | 0), t = f - i;
      const a = p[i], b = p[i + 1], j = Math.max(0, i - 3), k = Math.min(n, i + 4);
      let dx = p[k][0] - p[j][0], dy = p[k][1] - p[j][1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      out.x = lerp(a[0], b[0], t) - dy * off; out.y = lerp(a[1], b[1], t) + dx * off; out.dx = dx; out.dy = dy;
      return out;
    }
    /* Closest point on the road: {d, x, y, dist} */
    near(x, y) {
      let best = 0, bd = Infinity; const p = this.p;
      for (let i = 0; i < p.length; i++) { const q = (p[i][0] - x) ** 2 + (p[i][1] - y) ** 2; if (q < bd) { bd = q; best = i; } }
      return { d: best * STEP, x: p[best][0], y: p[best][1], dist: Math.sqrt(bd) };
    }
    /* Flyers cut the corners */
    flyway(win = 34) {
      const p = this.p, n = p.length, out = []; const sx = [0], sy = [0];
      for (let i = 0; i < n; i++) { sx.push(sx[i] + p[i][0]); sy.push(sy[i] + p[i][1]); }
      for (let i = 0; i < n; i++) { const w = Math.min(win, i, n - 1 - i), a = i - w, b = i + w + 1; out.push([(sx[b] - sx[a]) / (b - a), (sy[b] - sy[a]) / (b - a)]); }
      return resample(out);
    }
  }

  /* Walking graph over every road, so heroes and soldiers can find their way along them */
  function network(roads) {
    const nodes = [], G = 5;
    for (const r of roads) for (let i = 0; i < r.p.length; i += G) nodes.push({ x: r.p[i][0], y: r.p[i][1], n: [] });
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (d < STEP * G * 1.45) { nodes[i].n.push([j, d]); nodes[j].n.push([i, d]); }
    }
    // two roads that only come close to each other: one can cross over where the gap is smallest
    for (;;) {
      const mark = new Int32Array(nodes.length).fill(-1); let k = 0; for (let s = 0; s < nodes.length; s++) { if (mark[s] >= 0) continue; const st = [s]; mark[s] = k; while (st.length) for (const [v] of nodes[st.pop()].n) if (mark[v] < 0) { mark[v] = k; st.push(v); } k++; }
      if (k < 2) break; let b = null; for (let i = 0; i < nodes.length; i++) if (!mark[i]) for (let j = 0; j < nodes.length; j++) if (mark[j]) { const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y); if (!b || d < b[0]) b = [d, i, j]; } nodes[b[1]].n.push([b[2], b[0]]); nodes[b[2]].n.push([b[1], b[0]]);
    }
    const nearest = (x, y) => { let b = 0, bd = Infinity; nodes.forEach((q, i) => { const d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
    return {
      nodes,
      route(ax, ay, bx, by) {
        const direct = Math.hypot(ax - bx, ay - by); if (direct < 70) return [[bx, by]];
        const s = nearest(ax, ay), g = nearest(bx, by), dist = new Float64Array(nodes.length).fill(Infinity), prev = new Int32Array(nodes.length).fill(-1), done = new Uint8Array(nodes.length);
        const heap = [[0, s]]; dist[s] = 0; const h = i => Math.hypot(nodes[i].x - nodes[g].x, nodes[i].y - nodes[g].y);
        while (heap.length) {
          let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i;
          const [, u] = heap.splice(m, 1)[0]; if (done[u]) continue; done[u] = 1; if (u === g) break;
          for (const [v, w] of nodes[u].n) { const nd = dist[u] + w; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; heap.push([nd + h(v), v]); } }
        }
        if (dist[g] === Infinity) return [[bx, by]];
        const way = []; for (let u = g; u >= 0; u = prev[u]) way.push([nodes[u].x, nodes[u].y]); way.push([ax, ay]); way.reverse(); way.push([bx, by]);
        // nobody walks along the middle line: straight on for as long as the feet stay on the road, so bends are cut like a runner cuts them
        const on = (x, y) => { if ((x - ax) ** 2 + (y - ay) ** 2 < 2500 || (x - bx) ** 2 + (y - by) ** 2 < 2500) return true; for (const q of nodes) if ((q.x - x) ** 2 + (q.y - y) ** 2 < 500) return true; return false; };
        const free = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10); for (let i = 1; i < n; i++) if (!on(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n))) return false; return true; };
        const out = []; for (let i = 0; i < way.length - 1;) { let j = i + 1; while (j + 1 < way.length && free(way[i], way[j + 1])) j++; out.push(way[j]); i = j; } return out;
      }
    };
  }

  LS.path = { build, resample, network, STEP };
})();
