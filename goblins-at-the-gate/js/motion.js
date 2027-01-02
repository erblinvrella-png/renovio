/* How bodies move on the screen. Sixty times a second the battle says where everybody is; this file says where the eye sees them: on every picture a little further,
   softly off and softly to a stop, leaning into the run, thrown back by a blow and swinging back, one step forward with every stroke, and with feet that never slide.
   settle() puts all that into x, y and z before a picture is drawn, unsettle() gives the battle its own numbers back: it never notices. */
(function () {
  'use strict';
  const { clamp, lerp, ease } = LS.util, { dark, light } = LS.paint, STEP = 1 / 60, LAG = .07, SPRING = 330, DAMP = 15;      // seconds a body stays behind its place; the spring that brings it back after a blow
  /* Who strikes from afar only feels the kick; everybody else puts a foot forward */
  const FAR = new Set(['bow', 'gun', 'cast', 'castF', 'throw', 'skyshot', 'pipe', 'fuse', 'stir']);
  const stroke = k => k < .3 ? -.35 * ease.out(k / .3) : k < .47 ? lerp(-.35, 1, ((k - .3) / .17) ** 2) : k < .62 ? 1 : 1 - ease.inOut((k - .62) / .38), kick = k => k < .5 ? 0 : k < .56 ? (.5 - k) / .06 : ease.out((k - .56) / .44) - 1;
  const soft = (dt, sec) => 1 - Math.exp(-dt / sec);

  LS.motion = {
    /* The drawing somebody wears */
    figure(q) { return q.hero ? LS.heroArt[q.look] : q.art ? LS.troopArt[q.art] : LS.foeArt[q.look || q.type]; },
    /* Where somebody is seen just now. For words and signs that follow them. */
    spot(q) { return q.m && q.m.now ? q.m.now : [q.x, q.y]; },

    settle(dt) {
      const b = this.b, k = b.between || 0; this.over = k * STEP; for (const q of b.foes) this.body(q, dt, k); for (const q of b.units) this.body(q, dt, k);
      for (const s of b.shots) { s.rx = s.x; s.ry = s.y; s.rz = s.z; if (s.px !== undefined && !(s.delay > 0)) { s.x = lerp(s.px, s.x, k); s.y = lerp(s.py, s.y, k); s.z = lerp(s.pz, s.z, k); } }
    },
    unsettle() {
      const b = this.b; for (const l of [b.foes, b.units]) for (const q of l) if (q.m) { q.x = q.m.rx; q.y = q.m.ry; if (q.m.rz !== undefined) q.z = q.m.rz; } for (const s of b.shots) if (s.rx !== undefined) { s.x = s.rx; s.y = s.ry; s.z = s.rz; }
    },

    body(q, dt, k) {
      if (q.dead || q.dark > 0 || q.wall) { q.m = null; return; } let { x, y, z } = q, m = q.m; if (q.px !== undefined && Math.abs(x - q.px) < 24 && Math.abs(y - q.py) < 24) { x = lerp(q.px, x, k); y = lerp(q.py, y, k); if (z !== undefined) z = lerp(q.pz, z, k); }
      if (!m || Math.abs(x - m.x) > 44 || Math.abs(y - m.y) > 44) m = q.m = { x, y, v: 0, vs: 0, lean: 0, slim: 1, pace: q.pace || 0, walk: false, half: undefined, p: 0, pv: 0, fl: 0, step: 0, hit: q.hit || 0, hp: q.hp, bar: q.hp / q.max, now: [x, y], gone: 0, at: undefined };
      m.rx = q.x; m.ry = q.y; m.rz = q.z; if (dt > 0) this.sway(q, m, x, y, dt); q.x = m.x + m.p + m.step; q.y = m.y; m.gone = m.at === undefined ? 0 : q.x - m.at; m.at = q.x; if (z !== undefined) q.z = z; m.now[0] = m.x; m.now[1] = m.y;
    },
    sway(q, m, x, y, dt) {
      const art = this.figure(q), tight = q.leap || q.charging || q.push, f = tight ? 1 : soft(dt, LAG), dx = (x - m.x) * f, dy = (y - m.y) * f, d = Math.hypot(dx, dy), side = Math.sign(q.face) || 1, len = this.stride(q, art);
      m.x += dx; m.y += dy; m.v += (d / dt - m.v) * Math.min(1, dt * 24); m.vs += (dx / dt - m.vs) * soft(dt, .15); m.lean += ((tight ? 0 : clamp((dx / dt - m.vs) * .0016, -.16, .16)) - m.lean) * Math.min(1, dt * 16);
      m.slim += (1 - (m.v > 12 && d ? .15 * (dy / d) ** 2 : 0) - m.slim) * Math.min(1, dt * 6); // a road that goes up or down shows less of the side
      // the feet: as far as the body has come. Whoever stops brings the feet together first.
      if (q.moving || m.v > 9) { m.walk = true; m.pace += d; } else if (m.walk) { const p = m.pace / len - Math.floor(m.pace / len), to = p < .25 ? .25 : p < .75 ? .75 : 1.25, go = dt * 1.8; if (p + go >= to) m.walk = false; else m.pace += go * len; }
      const half = Math.floor(m.pace / len * 2); if (half !== m.half) { if (m.half !== undefined && m.walk && !tight) this.tread(q, m, half, side, dy, d); m.half = half; }
      // a blow
      if ((q.hit || 0) > m.hit + .01) { const lost = clamp((m.hp - q.hp) / q.max, 0, 1); m.pv = clamp(m.pv - side * (60 + 400 * Math.sqrt(lost)) * (q.boss ? .22 : q.big ? .45 : 1), -340, 340); if (q.doll) q.doll.hit((.3 + 1.5 * Math.sqrt(lost)) * (q.boss ? .25 : q.big ? .5 : 1)); if (lost > .07 && m.fl <= 0 && !(q.atk >= 0)) m.fl = .5; } m.hit = q.hit || 0; m.hp = q.hp; if (m.fl > 0) m.fl -= dt; // whoever loses a good part of its life in one blow doubles up for a moment
      const n = Math.ceil(dt / .02), t = dt / n; for (let i = 0; i < n; i++) { m.pv -= (m.p * SPRING + m.pv * DAMP) * t; m.p += m.pv * t; }
      // a stroke of one's own
      const a = q.atk >= 0 && q.atk < 1 && !q.leap ? FAR.has(art.kind) ? kick(q.atk) * 4 : stroke(q.atk) * (q.boss ? 15 : q.big || q.hero ? 13 : 10) : 0; m.step += (a * side - m.step) * Math.min(1, dt * 40);
      // the bar shows for a moment what was lost
      const left = Math.max(0, q.hp / q.max); m.bar = left >= m.bar ? left : Math.max(left, m.bar - Math.max(dt * .16, (m.bar - left) * dt * 3.4));
    },
    stride(q, art) { return art.step || (q.D && !q.hero ? 30 : 27); },
    /* One foot comes down: dust and a tremble under the heavy ones, a print where the ground is soft */
    tread(q, m, half, side, dy, d) {
      const foe = q.D && !q.hero; if (q.fly && !q.low || q.hidden || q.leap || q.sink > 0) return; const near = half % 2 ? -1 : 1; if (q.big) { this.puffs(m.x + near * 9, m.y + 2, 3, this.earth(), .8, 4, true); if (q.boss) this.quake(1.1); }
      const g = this.board && this.board.print; if (!g || this.calm || !(q.big || q.hero || g.all)) return; const l = this.prints, s = q.big ? 1.9 : 1, up = d ? Math.abs(dy) / d : 0; l.push({ x: m.x + side * (q.big ? 10 : 5) * (1 - up) + near * 2.4 * s * up, y: m.y + near * 2 * s * (1 - up), t: this.t, a: 2.8 * s * lerp(1, .62, up), b: 1.5 * s * lerp(1, 1.5, up), foe }); if (l.length > 240) l.splice(0, l.length - 240);
    },
    /* What a foot leaves behind here: nothing on stone and planks, a print of everybody in the snow, elsewhere only the heavy ones */
    soil(B) { return B.slabs || B.planks ? null : { col: dark(B.road, .34), a: B.ice ? .5 : .36, all: !!B.ice }; },
    /* The colour of the dust here */
    earth() { const B = this.board; return B && B.biome ? B.dust || (B.dust = light(B.biome.road, .1)) : '#a08a68'; },
    /* Footprints fade away one after the other */
    trail() {
      const l = this.prints, c = this.c, T = 7; let i = 0; while (i < l.length && this.t - l[i].t > T) i++; if (i) l.splice(0, i); if (!l.length) return; c.save(); c.fillStyle = this.board.print.col;
      for (let q = 0; q < 4; q++) { c.globalAlpha = this.board.print.a * (1 - q / 4); c.beginPath(); for (const p of l) { const k = (this.t - p.t) / T * 4 | 0; if (k !== q) continue; c.moveTo(p.x + p.a, p.y); c.ellipse(p.x, p.y, p.a, p.b, 0, 0, 6.2832); } c.fill(); } c.restore();
    },

    /* ---- Camera ---- */
    /* A blow to the camera: it gives way, comes a little closer, and swings back. dir: -1 to 1 for the side it goes to, 0 for straight down; n: how hard */
    kick(dir, n) { if (this.calm) return; const s = this.spring || (this.spring = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }); s.vx = clamp(s.vx + dir * n * 24, -170, 170); s.vy = clamp(s.vy + (dir ? .4 : 1) * n * 24, -170, 170); s.vz = Math.min(.55, s.vz + n * .045); },
    sprung(dt) { const s = this.spring; if (!s) return [0, 0, 0]; const n = Math.ceil(dt / .016), t = dt / n; for (let i = 0; i < n; i++) for (const q of ['x', 'y', 'z']) { s['v' + q] -= (s[q] * 420 + s['v' + q] * 17) * t; s[q] += s['v' + q] * t; } if (Math.abs(s.x) + Math.abs(s.y) + s.z * 100 < .02 && Math.abs(s.vx) + Math.abs(s.vy) < .5 && Math.abs(s.vz) < .01) this.spring = null; return [-s.x, -s.y, Math.max(0, s.z)]; },
    /* The wheel asks for a size; the picture gets there softly, around the spot under the pointer */
    reach(k, px, py) { if (this.calm) { this.zoom(k, px, py); return; } const q = this.pull || (this.pull = { z: this.cam.z }); q.z = clamp(q.z * k, 1, 2.4); q.x = px; q.y = py; this.slide = this.trip = null; },
    /* Let go in the middle of a pull, and the map glides on */
    fling(vx, vy) { const v = Math.hypot(vx, vy); if (!this.calm && v > 90) this.slide = { x: vx * Math.min(1, 2400 / v), y: vy * Math.min(1, 2400 / v) }; },
    hold() { this.pull = this.slide = this.trip = null; },
    drift(dt) {
      this.direct(dt); const p = this.pull, s = this.slide;
      if (p) { const z = this.cam.z, near = Math.abs(p.z - z) < .003; this.zoom(near ? p.z / z : Math.pow(p.z / z, soft(dt, .065)), p.x, p.y); if (near) this.pull = null; }
      if (s) { this.pan(s.x * dt, s.y * dt); const k = Math.exp(-dt * 4.4); s.x *= k; s.y *= k; if (Math.hypot(s.x, s.y) < 14) this.slide = null; }
    }
  };
})();
