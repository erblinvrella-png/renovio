/* Circles on the screen that bump into each other: the rooms, the people in a room, the pile on the Pro page. */
(() => {
  'use strict';
  const App = window.App, P = window.Physics;

  App.Field = class {
    /* bodies: { el, x, y, r, vx, vy, drag? }, o: gravity, pull, drag, bounce, open, restless, before(dt), moved(body), dropped(body), tap(body) */
    constructor(area, bodies, o = {}) {
      Object.assign(this, { area, bodies, o, still: 0, held: null });
      this.box = { w: area.clientWidth, h: area.clientHeight, open: o.open };
      this.frame = this.frame.bind(this);
      bodies.forEach((b) => this.add(b, true));
      area.addEventListener('pointerdown', (e) => this.down(e));
      area.addEventListener('pointermove', (e) => this.move(e));
      ['pointerup', 'pointercancel'].forEach((n) => area.addEventListener(n, (e) => this.up(e)));
      area.addEventListener('click', (e) => {
        const b = this.of(e.target);
        if (b && o.tap && !this.slid) o.tap(b);
        this.slid = false;
      });
      this.watch = new ResizeObserver(() => {
        const w = area.clientWidth, h = area.clientHeight;
        if (!w || !h || (w === this.box.w && h === this.box.h)) return;
        const fx = w / this.box.w, fy = h / this.box.h;
        this.bodies.forEach((b) => { b.x *= fx; b.y *= fy; });
        Object.assign(this.box, { w, h });
        if (o.resized) o.resized(this);
        this.wake();
      });
      this.watch.observe(area);
      if (App.calm) { for (let i = 0; i < 400; i++) P.step(bodies, this.box, 1 / 60, o); this.draw(); } else this.wake();
    }
    add(b, have) {
      b.vx = b.vx || 0; b.vy = b.vy || 0;
      b.el.classList.add('b');
      b.el.style.width = b.el.style.height = b.r * 2 + 'px';
      if (!b.el.isConnected) this.area.append(b.el);
      if (!have) { this.bodies.push(b); this.wake(); }
    }
    of(node) { const el = node.closest && node.closest('.b'); return el && this.bodies.find((b) => b.el === el); }
    wake() { this.still = 0; if (!this.raf && !this.dead) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
    frame(t) {
      this.raf = 0;
      if (this.dead) return;
      const dt = Math.min(.034, Math.max(.001, (t - this.last) / 1000));
      this.last = t;
      if (this.o.before) this.o.before(dt);
      P.step(this.bodies, this.box, dt, this.o);
      this.draw();
      const fast = this.bodies.some((b) => Math.hypot(b.vx, b.vy) > 6);
      this.still = fast || this.held || this.o.restless ? 0 : this.still + 1;
      if (this.still < 30) this.raf = requestAnimationFrame(this.frame);
    }
    draw() {
      this.bodies.forEach((b) => { b.el.style.transform = `translate(${(b.x - b.r).toFixed(1)}px,${(b.y - b.r).toFixed(1)}px)`; });
      if (this.o.drawn) this.o.drawn();
    }
    down(e) {
      const b = this.of(e.target);
      this.slid = false;
      if (!b || !b.drag || e.button) return;
      const at = this.area.getBoundingClientRect();
      this.held = { b, id: e.pointerId, ox: e.clientX - at.left - b.x, oy: e.clientY - at.top - b.y, sx: e.clientX, sy: e.clientY, at, trail: [] };
    }
    move(e) {
      const h = this.held;
      if (!h || e.pointerId !== h.id) return;
      if (!this.slid) {
        if (Math.hypot(e.clientX - h.sx, e.clientY - h.sy) < 7) return;
        this.slid = true; h.b.held = true;
        try { this.area.setPointerCapture(h.id); } catch (err) { /* fine without */ }
        if (this.o.grabbed) this.o.grabbed(h.b);
      }
      const b = h.b, keep = (v, max) => Math.min(Math.max(v, b.r), max - b.r);
      b.x = keep(e.clientX - h.at.left - h.ox, this.box.w); b.y = keep(e.clientY - h.at.top - h.oy, this.box.h);
      h.trail.push([b.x, b.y, e.timeStamp]); if (h.trail.length > 5) h.trail.shift();
      this.wake();
      if (App.calm) { P.step(this.bodies, this.box, 1 / 60, this.o); this.draw(); }
      if (this.o.moved) this.o.moved(b);
    }
    up(e) {
      const h = this.held;
      if (!h || e.pointerId !== h.id) return;
      this.held = null;
      if (!this.slid) return;
      const b = h.b, a = h.trail[0], z = h.trail[h.trail.length - 1];
      if (b.stuck) return;
      b.held = false;
      if (a && z && z[2] > a[2]) { const k = 1000 / (z[2] - a[2]), cap = (v) => Math.max(-1400, Math.min(1400, v)); b.vx = cap((z[0] - a[0]) * k); b.vy = cap((z[1] - a[1]) * k); }
      if (this.o.dropped) this.o.dropped(b);
      this.wake();
    }
    end() { this.dead = true; cancelAnimationFrame(this.raf); this.watch.disconnect(); }
  };
})();
