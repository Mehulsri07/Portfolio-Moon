// js/borehole.js
// Runs the home page: the drill that follows the scroll, the seams drawn between layers,
// and the small demos (tools, LoadLab's flood, IntelliOps' pods, the download race).
// Elements are picked up by data-ref, buttons by data-click, live text by data-text.
// With reduced motion on, everything still works but nothing moves by itself.
class Borehole {
  constructor() {
    this.state = { label: 'Topsoil, 0 ft', top: '0px', drilling: false, float: false, load: 40, ops: 'idle', tool: 0, log: 'All 32 pods are healthy. For now.' };
    this.tools = [["GitHub Actions", "It type-checks, lints and tests every StrataField change, then installs the build on a clean machine before release."], ["Docker", "LoadLab is a Docker Compose stack: Nginx, a Go service, Prometheus and Grafana."], ["Kubernetes", "IntelliOps repairs incidents on Kubernetes. I wrote the Helm chart that installs it there."], ["Helm", "My IntelliOps chart sets up Postgres, Redis, every service and the database migration."], ["AWS", "I deployed LoadLab and StrataDesk to EC2, and set up AWS for Off the Heat."], ["Linux", "LoadLab ran on a Linux server on EC2, with Node Exporter reporting on the machine itself."], ["Nginx", "It sits in front of LoadLab. It also sent Grafana into a redirect loop, which I fixed and wrote up."], ["Prometheus", "It watched LoadLab under load and showed that the CPU ran out long before the memory did."], ["Grafana", "My LoadLab dashboards show p50, p95 and p99 latency for each route."], ["k6", "It pushed LoadLab from 10 to 50 requests a second, until it failed."], ["Kafka", "I added it to IntelliOps as an event bus. Contract tests check it behaves like the in-memory one."], ["Python", "I used it with TensorFlow to train the watermarking model behind the paper under review at IEEE."], ["Go", "LoadLab's backend is in Go, with routes that burn CPU and memory on purpose."], ["Rust", "It runs the back end of StrataField, since I moved the app from Electron to Tauri."], ["TypeScript", "StrataField's screens are TypeScript and React, checked on every change."], ["SQL", "StrataField keeps its records in SQLite, with migrations, edit history and daily backups."]];
    for (const el of document.querySelectorAll('[data-ref]')) this[el.dataset.ref] = el;
    this.root = document.getElementById('root');
    this.queue = 0; this.drops = []; this.due = 0;
    this.dust = []; this.conf = []; this.bad = [];
    this.on = {
      crack: () => this.crack(), drillToggle: () => this.toggleDrill(), race: () => this.race(),
      setLoad: (e) => { this.setState({ load: Number(e.target.value) }); this.wake(); },
      opsGo: () => this.opsGo(), opsLeave: () => this.opsLeave(), noise: () => this.noise(), surface: () => this.surface(),
    };
  }
  start() {
    for (const el of document.querySelectorAll('[data-click]')) el.addEventListener('click', this.on[el.dataset.click]);
    for (const el of document.querySelectorAll('[data-tool]')) el.addEventListener('click', () => this.pick(Number(el.dataset.tool)));
    document.getElementById('load').addEventListener('input', this.on.setLoad);
    this.rWord.addEventListener('mouseenter', this.on.crack);
    this.setState({ load: Number(document.getElementById('load').value) });
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.onScroll = () => { this.measure(); this.wake(); };
    this.onHand = (e) => { if (this.state.drilling && !(e.target && e.target.closest && e.target.closest('button'))) { this.speed = 0; this.setState({ drilling: false }); } this.rising = false; };
    window.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
    window.addEventListener('resize', this.onScroll);
    for (const t of ['wheel', 'touchstart', 'mousedown']) window.addEventListener(t, this.onHand, { passive: true });
    this.setupSeams();
    this.mq.addEventListener('change', this.onScroll);
    if (!this.calm() && window.innerHeight <= 1600 && this.scroller().scrollTop < 40) { this.raiseAt = performance.now() + 250; this.pose(0); }
    this.measure();
    this.wake();
  }
  later(ms, fn) { setTimeout(fn, ms); }
  calm() { return this.mq && this.mq.matches; }
  scroller() { return document.scrollingElement || document.documentElement; }
  seen(el) { if (!el) return false; const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < window.innerHeight; }
  // where the drill is: which layer, how deep
  measure() {
    if (!this.root) return;
    const tall = window.innerHeight > 1600;
    const y = tall ? 0 : Math.round(window.innerHeight * 0.34);
    const tip = y + 236;
    const layers = [...this.root.querySelectorAll('[data-layer]')].slice(1, 6);
    if (!layers.length) return;
    const from = layers[0].getBoundingClientRect().top;
    const to = layers[layers.length - 1].getBoundingClientRect().bottom;
    const share = tall ? 0 : Math.min(1, Math.max(0, (tip - from - 236) / (to - from - 236)));
    const now = tall ? layers[0] : layers.find((s) => s.getBoundingClientRect().bottom >= tip) || layers[layers.length - 1];
    const label = now.dataset.layer + ', ' + Math.round(share * 400) + ' ft';
    const top = y + 'px';
    const float = !tall && from < window.innerHeight * 0.75 && to > 0;
    const moved = from - (this.lastFrom ?? from);
    this.lastFrom = from;
    if (this.rPipe && !this.calm()) { this.rPipe.style.backgroundPosition = '0 0, 0 ' + (-from * 1.6).toFixed(1) + 'px'; this.rBit.style.backgroundPosition = '0 ' + (-from * 1.1).toFixed(1) + 'px'; }
    if (!tall && !this.calm() && from < y + 40 && share < 1 && Math.abs(moved) < 900) {
      const n = Math.min(7, Math.ceil(Math.abs(moved) / 9));
      this.wet = now.dataset.layer === 'Water';
      const tone = { Topsoil: '#C98A48', Water: '#9CC8FF', Bedrock: '#AEB6C2', Clay: '#FF9A6B', Sand: '#A8742B' }[now.dataset.layer];
      for (let i = 0; i < n && this.dust.length < 160; i += 1) this.dust.push({ x: 210, y: 200, vx: (Math.random() - 0.62) * 330, vy: -120 - Math.random() * 260, r: 2 + Math.pow(Math.random(), 2) * 8, a: 1, c: tone, w: this.wet, q: Math.random() * 6, vq: (Math.random() - 0.5) * 16, k: Math.random() });
    }
    this.setRig(from);
    const s = this.state;
    if (label !== s.label || top !== s.top || float !== s.float) this.setState({ label, top, float });
  }
  // one loop for everything that moves; it sleeps when nothing does
  wake() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.frame(t)); } }
  frame(t) {
    this.raf = 0;
    const dt = Math.min(0.05, Math.max(0, (t - this.last) / 1000));
    this.last = t;
    let busy = false;
    if (this.state.drilling || this.speed > 4) { busy = true; this.push(dt); }
    if (this.raiseAt) { busy = true; this.raise(t); }
    busy = this.puff(t, dt) || busy;
    this.shake(t);
    busy = this.drawSeams(t, dt) || busy;
    if (this.rising) { busy = true; this.lift(t); }
    if (this.raceFrom) { busy = this.raceStep(t) || busy; }
    if (this.dust.length || this.dustDrawn) busy = this.drawDust(dt) || busy;
    if (this.rRain && (this.seen(this.rRain) || this.queue > 0)) busy = this.flow(dt) || busy;
    if (this.conf.length || this.confDrawn) busy = this.drawConf(dt) || busy;
    if (busy && !this.raf) this.raf = requestAnimationFrame((n) => { const p = t; this.last = p; this.frame(n); });
  }
  // the rig feeds the rod down as the page scrolls
  setRig(from) {
    if (this.calm() || !this.rTop) return;
    if (this.ground === undefined || window.innerWidth !== this.wide) { this.ground = from + this.scroller().scrollTop; this.wide = window.innerWidth; }
    const down = Math.min(1, Math.max(0, this.scroller().scrollTop / Math.max(300, this.ground * 0.8)));
    this.headAt = down * 330;
    this.rTop.setAttribute('transform', 'translate(0 ' + this.headAt.toFixed(1) + ')');
    if (!this.raiseAt) this.pose(1);
    this.rRod.setAttribute('transform', 'translate(0 ' + ((down * 700) % 30 - 30).toFixed(1) + ')');
  }
  shake(t) {
    if (!this.rTruck) return;
    const on = this.state.drilling && !this.calm();
    this.rTruck.setAttribute('transform', on ? 'translate(' + (Math.sin(t / 17) * 1.6).toFixed(2) + ' ' + (Math.cos(t / 13) * 1.3).toFixed(2) + ')' : 'translate(0 0)');
    if (this.rTag) this.rTag.style.transform = on ? 'translateX(' + (Math.sin(t / 15) * 1.1).toFixed(2) + 'px)' : 'none';
    if (this.rFlag && !this.calm()) this.rFlag.setAttribute('transform', 'translate(104 494) skewX(' + (Math.sin(t / 420) * 7).toFixed(1) + ') translate(-104 -494)');
  }
  crack() {
    if (!this.rWord) return;
    const tilt = [[0, 9, -7], [-1, 20, 9], [2, 5, -12], [-3, 26, 15], [3, 12, -9], [6, 32, 18]];
    [...this.rWord.children].forEach((c, i) => { c.style.transform = 'translate(' + tilt[i][0] + 'px,' + tilt[i][1] + 'px) rotate(' + tilt[i][2] + 'deg)'; });
  }
  toggleDrill() {
    if (this.state.drilling) { this.setState({ drilling: false }); return; }
    this.crack();
    const el = this.scroller();
    if (this.calm()) {
      const next = [...this.root.querySelectorAll('[data-layer]')].find((s) => s.getBoundingClientRect().top > 80);
      if (next) next.scrollIntoView();
      return;
    }
    this.pos = el.scrollTop; this.speed = 0; this.rising = false;
    this.setState({ drilling: true });
    this.wake();
  }
  push(dt) {
    const el = this.scroller();
    if (this.pos === undefined || Math.abs(el.scrollTop - this.pos) > 60) this.pos = el.scrollTop;
    const bite = (this.near || 0);
    const want = this.state.drilling ? 270 - 185 * bite : 0;
    this.speed += (want - this.speed) * (1 - Math.exp(-dt * (this.state.drilling ? 2.4 : 6)));
    this.pos += this.speed * dt;
    el.scrollTo({ top: this.pos, behavior: 'instant' });
    if (this.pos >= el.scrollHeight - el.clientHeight - 2) { this.speed = 0; this.setState({ drilling: false }); }
  }
  surface() {
    const el = this.scroller();
    if (this.calm()) { el.scrollTo({ top: 0, behavior: 'instant' }); return; }
    this.speed = 0;
    this.setState({ drilling: false });
    this.liftFrom = el.scrollTop; this.liftAt = performance.now(); this.rising = true;
    this.wake();
  }
  lift(t) {
    const k = Math.min(1, Math.max(0, (t - this.liftAt) / 2600));
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    this.scroller().scrollTo({ top: this.liftFrom * (1 - e), behavior: 'instant' });
    if (k >= 1) this.rising = false;
  }
  drawDust(dt) {
    const c = this.rDust; if (!c) return false;
    const g = c.getContext('2d'); g.clearRect(0, 0, 300, 320);
    this.dust = this.dust.filter((p) => p.a > 0.03 && p.y < 330);
    for (const p of this.dust) {
      p.vy += (p.w ? 620 : 980) * dt; p.vx *= 1 - 0.7 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= 0.75 * dt; p.q += p.vq * dt;
      g.globalAlpha = Math.max(0, Math.min(1, p.a * 1.6)); g.fillStyle = p.c;
      g.save(); g.translate(p.x, p.y);
      if (p.w) { g.rotate(Math.atan2(p.vy, p.vx)); g.beginPath(); g.ellipse(0, 0, p.r * 0.95, p.r * 0.5, 0, 0, 7); g.fill(); }
      else { g.rotate(p.q); g.beginPath(); for (let i = 0; i < 5; i += 1) { const a = i * 1.257; const d = p.r * (0.55 + this.rnd(i, p.k * 99) * 0.6); g.lineTo(Math.cos(a) * d, Math.sin(a) * d * 0.75); } g.closePath(); g.fill(); }
      g.restore();
    }
    g.globalAlpha = 1;
    this.dustDrawn = this.dust.length > 0;
    return this.dustDrawn;
  }
  // both downloads run at 10 Mbps, which is 1.25 MB a second
  race() { this.raceFrom = performance.now() + (this.calm() ? 0 : 500); this.popped = false; this.wake(); }
  raceStep(t) {
    if (t < this.raceFrom) { const k = Math.pow((this.raceFrom - t) / 500, 3) * 100; this.rOld.style.height = k + '%'; this.rNew.style.height = k + '%'; return true; }
    const mb = Math.max(0, (t - this.raceFrom) / 1000) * 1.25;
    const a = Math.min(134, mb), b = Math.min(6.4, mb);
    if (!this.rOld || !this.rNew) return false;
    this.rOld.style.height = (a / 134) * 100 + '%';
    this.rNew.style.height = (b / 6.4) * 100 + '%';
    this.rOldT.textContent = a >= 134 ? 'Done, after 1 min 47 s' : a.toFixed(0) + ' MB so far, ' + Math.ceil((134 - a) / 1.25) + ' s to go';
    this.rNewT.textContent = b >= 6.4 ? 'Done in 5 s' : b.toFixed(1) + ' MB';
    if (b >= 6.4 && !this.popped) { this.popped = true; if (!this.calm()) this.rNew.parentElement.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28) rotate(-4deg)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.3,1.7,.45,1)' }); }
    if (a >= 134) { this.raceFrom = 0; return false; }
    return true;
  }
  // a queue in front of one CPU: 20 ms of work a request, plus a little overhead
  flow(dt) {
    const c = this.rRain; const load = this.state.load; const cap = 1000 / 21.3;
    const w = c.clientWidth, h = c.clientHeight;
    this.queue = Math.min(100, Math.max(0, this.queue + (load - cap) * dt));
    const q = this.queue;
    const level = q < 0.5 ? 0 : 4 + q * 0.92;
    this.lev = (this.lev || 0) + (level - (this.lev || 0)) * (this.calm() ? 1 : 1 - Math.exp(-dt * 5));
    const ms = Math.round(50 + q * 21.3);
    if (this.touched || load !== 40 || q > 0) {
      this.touched = true;
      const words = q >= 100 ? 'Flooded. 100 requests are waiting, and nobody new gets an answer.' : load > cap ? Math.round(q) + ' waiting, and rising. A reply takes ' + ms + ' ms.' : q > 0.5 ? Math.round(q) + ' still waiting. It drains slowly: ' + ms + ' ms a reply.' : 'Keeping up. A reply takes 50 ms.';
      if (words !== this.words) { this.words = words; this.rWait.textContent = words; }
    }
    const off = !this.seen(c);
    if (off) return (q > 0 || load > cap) && q < 100;
    const g = this.fit(c); g.clearRect(0, 0, w, h);
    const still = this.calm(); const T = still ? 0 : performance.now() / 1000;
    const floor = this.lev < 0.3 ? h + 30 : h * (1 - this.lev / 100);
    const top = (x, k) => floor + Math.sin(x / (120 + k * 50) + T * (1.5 - k * 0.5) + k * 2) * 7 + Math.sin(x / 47 - T * 2.1 + k) * 3;
    if (floor < h) {
      [['#2F6FD6', -9, 1], ['#103A9E', 0, 0], ['#051F66', 22, 2]].forEach(([col, dy, k]) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, top(x, k) + dy); g.lineTo(w, h); g.fill(); });
    }
    if (still) return (q > 0 || load > cap) && q < 100;
    this.due += load * dt;
    while (this.due >= 1) { this.due -= 1; this.drops.push({ x: w * Math.random(), y: -30, v: 480 + Math.random() * 240 }); }
    this.rings = (this.rings || []).filter((p) => p.a > 0.04);
    g.lineCap = 'round'; g.strokeStyle = '#BFDAFF'; g.lineWidth = 2;
    this.drops = this.drops.filter((p) => { if (p.y < Math.min(floor, h)) return true; if (floor < h) this.rings.push({ x: p.x, r: 2, a: 0.9 }); return false; });
    g.globalAlpha = 0.5; g.beginPath();
    for (const p of this.drops) { p.v += 700 * dt; p.y += p.v * dt; g.moveTo(p.x, p.y); g.lineTo(p.x, p.y - p.v * 0.035); }
    g.stroke();
    for (const p of this.rings) { p.r += 46 * dt; p.a -= 1.7 * dt; g.globalAlpha = Math.max(0, p.a); g.beginPath(); g.ellipse(p.x, top(p.x, 1) - 7, p.r, p.r * 0.28, 0, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
    return true;
  }
  pod(i, mode) {
    const p = this.rPods && this.rPods.children[i]; if (!p) return;
    p.style.backgroundColor = mode === 'bad' ? '#FF5B1F' : mode === 'new' ? '#F6B62C' : '#5D6673';
    p.style.opacity = '1';
    if (!this.calm()) p.animate(mode === 'bad' ? [{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '-3px' }, { translate: '0' }] : [{ scale: '1' }, { scale: '1.16' }, { scale: '1' }], { duration: mode === 'bad' ? 340 : 420, easing: 'ease-out' });
    p.style.transform = mode === 'bad' ? 'rotate(' + (i % 2 ? 13 : -11) + 'deg) scale(0.8)' : 'none';
  }
  focusPods(on) { [...this.rPods.children].forEach((p, i) => { p.style.opacity = on && !this.bad.includes(i) ? '0.32' : '1'; }); }
  say(log, ops) { this.setState({ log, ops }); }
  opsGo() {
    const s = this.state.ops;
    if (s === 'busy') return;
    if (s === 'ask') { this.fix(); return; }
    this.bad = [3, 4, 10, 11, 12, 18, 19, 20, 27];
    this.say('Pods are failing.', 'busy');
    this.bad.forEach((n, i) => this.later(i * 170, () => this.pod(n, 'bad')));
    this.later(1700, () => { this.focusPods(true); this.say('9 alerts arrived. They look like 1 incident.', 'busy'); });
    this.later(3300, () => this.say('9 alerts arrived. They look like 1 incident.\nLikely cause: the latest release ran out of memory.', 'busy'));
    this.later(4900, () => this.say('9 alerts arrived. They look like 1 incident.\nLikely cause: the latest release ran out of memory.\nSuggested fix: roll back to the previous release.\nIt needs your approval.', 'ask'));
  }
  opsLeave() {
    const more = [2, 5, 9, 13, 17, 21, 26, 28].filter((n) => !this.bad.includes(n));
    more.forEach((n, i) => { this.bad.push(n); this.later(i * 120, () => this.pod(n, 'bad')); });
    this.focusPods(false);
    this.say(this.bad.length + ' pods are down now.\nIt still knows the fix, and it still won\'t act without you.', 'ask');
  }
  fix() {
    const list = this.bad; this.focusPods(false); this.bad = [];
    this.say('Approved. Rolling back.', 'busy');
    list.forEach((n, i) => { this.later(300 + i * 150, () => this.pod(n, 'new')); this.later(1000 + i * 150, () => this.pod(n, 'ok')); });
    this.later(1300 + list.length * 150, () => this.say('All 32 pods are healthy again.\nThe audit log says you approved it.', 'idle'));
  }
  noise() {
    if (this.calm()) return;
    const c = this.rConf; if (!c) return;
    const w = c.clientWidth, h = c.clientHeight;
    for (let i = 0; i < 170; i += 1) {
      const left = i % 2 === 0;
      this.conf.push({ x: left ? 0 : w, y: h * 0.75, vx: (left ? 1 : -1) * (150 + Math.random() * w * 0.75), vy: -400 - Math.random() * 700, s: 5 + Math.random() * 9, r: Math.random() * 6, vr: (Math.random() - 0.5) * 9, f: Math.random() * 6, vf: 5 + Math.random() * 9, c: ['#F6B62C', '#FF5B1F', '#ffffff', '#FF2B4E'][i % 4] });
    }
    this.conf = this.conf.slice(-700);
    this.wake();
  }
  drawConf(dt) {
    const c = this.rConf; if (!c) return false;
    const w = c.clientWidth, h = c.clientHeight;
    const g = this.fit(c); g.clearRect(0, 0, w, h);
    this.conf = this.conf.filter((p) => p.y < h + 20);
    for (const p of this.conf) {
      p.vy = Math.min(230, p.vy + 900 * dt); p.vx *= 1 - 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.f += p.vf * dt; p.x += Math.sin(p.f * 0.5) * 34 * dt;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.f)); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore();
    }
    this.confDrawn = this.conf.length > 0;
    return this.confDrawn;
  }
  // ---- the rig
  pose(k) {
    if (!this.rMast) return;
    const a = -36 * (1 - k); const rad = a * Math.PI / 180; const py = 560, px = 487;
    const at = (x, y) => [px + (x - px) * Math.cos(rad) - (y - py) * Math.sin(rad), py + (x - px) * Math.sin(rad) + (y - py) * Math.cos(rad)];
    const n = (v) => v.map((z) => z.toFixed(1)).join(' ');
    const head = this.headAt || 0;
    this.rMast.setAttribute('transform', 'rotate(' + a.toFixed(2) + ' ' + px + ' ' + py + ')');
    this.rHead.setAttribute('transform', 'translate(0 ' + head.toFixed(1) + ')');
    const p = at(478, 186), q = at(466, 206), mid = (b, e) => [b[0] + (e[0] - b[0]) * 0.5, b[1] + (e[1] - b[1]) * 0.5];
    const u = [414, 352], v = [398, 352];
    const thin = 'M' + n(u) + 'L' + n(p) + 'M' + n(v) + 'L' + n(q), fat = 'M' + n(u) + 'L' + n(mid(u, p)) + 'M' + n(v) + 'L' + n(mid(v, q));
    this.rRam.setAttribute('d', thin); this.rRamA.setAttribute('d', thin); this.rRamB.setAttribute('d', fat); this.rRamC.setAttribute('d', fat);
    const h = at(528, 26 + head); const sag = Math.max(h[1] + 40, 320 + head * 0.25);
    const hose = 'M' + n(h) + 'C' + n([h[0] + 34, h[1] + 64]) + ' ' + n([h[0] + 8, sag - 60]) + ' ' + n([h[0] + 16, sag]) + 'S520 ' + (440 + head * 0.12).toFixed(0) + ' 440 440';
    this.rHose.setAttribute('d', hose); this.rHose2.setAttribute('d', hose);
  }
  raise(t) {
    const s = Math.max(0, (t - this.raiseAt) / 1000);
    const k = Math.min(1, s / 1.5);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const settle = s > 1.5 ? Math.exp(-(s - 1.5) * 6) * Math.sin((s - 1.5) * 22) * 0.02 : 0;
    this.pose(e - settle);
    const r = Math.min(1, Math.max(0, (s - 1.6) / 0.7));
    this.rClip.setAttribute('height', (r * r * 560).toFixed(0));
    if (s > 2.7) { this.raiseAt = 0; this.rClip.setAttribute('height', '1600'); this.pose(1); }
  }
  puff(t, dt) {
    if (!this.rSmoke || this.calm()) return false;
    const work = this.state.drilling || this.raiseAt;
    const on = work && this.seen(this.rSmoke.parentElement);
    this.smoke = (this.smoke || 0) + ((on ? 1 : 0) - (this.smoke || 0)) * Math.min(1, dt * 3);
    if (this.smoke < 0.02 && !on) { if (this.smokeOn) { this.smokeOn = false; for (const c of this.rSmoke.children) c.setAttribute('opacity', '0'); } return false; }
    this.smokeOn = true;
    [...this.rSmoke.children].forEach((c, i) => {
        const k = (t / 1500 + i / 6) % 1;
        c.setAttribute('cx', (205 - k * 70 + Math.sin(k * 7 + i) * 8).toFixed(1)); c.setAttribute('cy', (318 - k * 120).toFixed(1)); c.setAttribute('r', (6 + k * 20).toFixed(1));
        c.setAttribute('opacity', (Math.sin(k * Math.PI) * 0.34 * this.smoke).toFixed(2));
      });
    return true;
  }
  // ---- seams: where one layer turns into the next
  rnd(i, s) { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
  mix(a, b, k) { const h = (c, i) => parseInt(c.substr(1 + i * 2, 2), 16); return 'rgb(' + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k)).join(',') + ')'; }
  fit(c) {
    const d = Math.min(2, window.devicePixelRatio || 1); const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return g;
  }
  setupSeams() {
    // f: how far down the seam a band starts, 0 at the top and 1 at the layer line
    const B = (f, c, kind, amp, wl, more) => ({ f, c, kind, amp, wl, ...more });
    this.seams = [
      { bands: [B(0.42, '#1E0F07', 'soft', 2.5, 150, { lam: 0 }), B(1.35, '#2C180D', 'soft', 7, 120, { lam: 9 }), B(2.1, '#3B2114', 'soft', 9, 170)], stones: ['#7A5636', '#5A3B22', '#A07A50'], band: 1, pitch: 58, size: 9 },
      { bands: [B(0.05, '#2A170C', 'soft', 10, 130, { lam: 10 }), B(0.27, '#1A2130', 'lump', 13, 46), B(0.47, '#081B47', 'lump', 10, 70), B(0.74, '#7FB2FF', 'wave', 7, 96), B(0.79, '#2467EA', 'wave', 8, 120), B(0.93, '#0B49C9', 'wave', 7, 150)], stones: ['#8A6A48', '#5E4630', '#B39268'], band: 1, pitch: 40, size: 12, life: 'drip' },
      { bands: [B(0.06, '#0A3A9F', 'wave', 7, 170), B(0.2, '#3C4656', 'facet', 30, 118), B(0.42, '#2A313D', 'facet', 26, 160), B(0.66, '#1C212A', 'facet', 22, 132), B(0.88, '#121419', 'facet', 16, 180)], life: 'bubble', hard: true },
      { bands: [B(0.06, '#261614', 'facet', 16, 90), B(0.24, '#4A1F15', 'fold', 20, 190, { lam: 10 }), B(0.45, '#742B15', 'fold', 23, 205, { lam: 11 }), B(0.66, '#8E3316', 'fold', 20, 215, { lam: 10 }), B(0.87, '#A83A17', 'fold', 14, 225)], stones: ['#121419', '#2A313D'], band: 1, pitch: 120, size: 15, hardStones: true, life: 'crumb' },
      { bands: [B(0.05, '#BC5426', 'fold', 12, 180, { lam: 9 }), B(0.24, '#CC7A3C', 'dune', 20, 240, { lam: 9 }), B(0.45, '#D99A55', 'dune', 19, 290, { lam: 9 }), B(0.66, '#E3B56E', 'dune', 17, 330, { lam: 10 }), B(0.87, '#EBCB86', 'dune', 12, 270)], life: 'wind' },
      { bands: [B(0.05, '#CF9F54', 'dune', 11, 210, { lam: 9 }), B(0.24, '#8F4A25', 'fold', 13, 170, { lam: 9 }), B(0.42, '#571B14', 'lump', 13, 74), B(0.62, '#34090F', 'lump', 14, 104), B(0.85, '#1C0207', 'fold', 9, 190)], life: 'pour', fade: true },
    ].map((s, i) => ({ ...s, c: this['seam' + i], i, bits: [], rip: [], due: 0, open: 1, hitAt: -9 }));
  }
  edge(s, n, x, T, slide) {
    const b = s.bands[n]; const k = s.scale; const u = (x + slide * (n + 1) * 0.22) / (b.wl * Math.max(0.7, k)) + n * 3.7 + s.i * 1.9; const A = b.amp * k; const S = Math.sin;
    let y = 0;
    if (b.kind === 'soft') y = A * (S(u) + 0.5 * S(u * 2.3 + 1) + 0.28 * S(u * 6.1));
    else if (b.kind === 'lump') y = A * (1.5 * Math.abs(S(u)) + 0.5 * S(u * 2.7) + 0.2 * S(u * 7.3) - 0.8);
    else if (b.kind === 'wave') y = A * (S(u + T * (1.1 + n * 0.12)) * 0.75 + 0.35 * S(u * 2.6 - T * 1.7) + 0.16 * S(u * 6 + T * 2.6));
    else if (b.kind === 'fold') y = A * (S(u + 0.55 * S(u * 0.9)) + 0.32 * S(u * 2.1 + n + T * 0.12));
    else if (b.kind === 'dune') { const v = (u + T * 0.05) / 1.9; const m = v - Math.floor(v); y = A * (1 - 2 * (m < 0.72 ? S(m / 0.72 * Math.PI / 2) : Math.cos((m - 0.72) / 0.28 * Math.PI / 2))) * 0.8 + A * 0.2 * S(u * 1.7); }
    else { const v = u * 1.4; const i = Math.floor(v), m = v - i; const p = (j) => (this.rnd(j, n * 7 + s.i) - 0.5) * 2; const e = 0.12 + this.rnd(i, n + 40) * 0.7; const mid = p(i + 0.5); y = A * (m < e ? p(i) + (mid - p(i)) * m / e : mid + (p(i + 1) - mid) * (m - e) / (1 - e)); }
    // the bit leans on the layer, then the shock runs outwards
    const far = Math.abs(x - s.xd);
    if (s.lean) y += s.lean * 17 * Math.exp(-far * far / 5200);
    const age = T - s.hitAt;
    if (age > 0 && age < 2.4) { const run = far - age * 620; if (run < 0) y += (s.hard ? 6 : 15) * Math.exp(-age * 2.1 - far / 700) * S(run / 34); }
    if (b.kind === 'wave') for (const r of s.rip) { const a = T - r.t, d = Math.abs(x - r.x); if (d < a * 90) y += 6 * Math.exp(-a * 2.6 - d / 60) * S((d - a * 90) / 7); }
    return y;
  }
  drawSeams(t, dt) {
    if (!this.seams) return false;
    const calm = this.calm(); const H = window.innerHeight; const tall = H > 1600; const T = calm ? 0 : t / 1000;
    const tip = Math.round(H * 0.34) + 236; let live = false; let near = 0;
    for (const s of this.seams) {
      const c = s.c; if (!c) continue;
      const box = c.getBoundingClientRect();
      if (box.bottom < -40 || box.top > H + 40) { s.bits.length = 0; s.gap = undefined; s.fresh = false; continue; }
      live = true;
      const up = -c.offsetTop, w = c.clientWidth, h = c.clientHeight; const line = box.top + up;
      s.scale = s.i === 0 ? 1 : Math.min(1, Math.max(0.55, up / 180));
      const col = this.rTag ? this.rTag.getBoundingClientRect() : null;
      s.xd = col ? (col.left + col.right) / 2 - box.left : w; const half = col ? col.width / 2 : 30;
      const go = calm || tall ? 1 : Math.min(1, Math.max(0, (H * 1.02 - box.top) / (H * 0.62)));
      const aim = 0.3 + 0.7 * (1 - Math.pow(1 - go, 3));
      s.open = s.fresh ? s.open + (aim - s.open) * (1 - Math.exp(-dt * 7)) : aim; s.fresh = true;
      if (!calm && !tall && s.i > 0) {
        const gap = line - up * 0.55 - tip;
        const lean = gap > 0 ? Math.max(0, 1 - gap / 130) : 0;
        s.lean = (s.lean || 0) + (lean - (s.lean || 0)) * (1 - Math.exp(-dt * 12));
        near = Math.max(near, Math.max(0, 1 - Math.abs(gap) / 150));
        if (s.gap !== undefined && s.gap > 0 !== gap > 0 && Math.abs(gap - s.gap) < 160) { s.hitAt = T; this.burst(s, up * 0.45); }
        s.gap = gap;
      } else s.lean = 0;
      s.slide = calm || tall ? 0 : line * 0.35;
      this.paintSeam(s, w, h, up, half, T, calm ? 0 : dt);
    }
    this.near = near;
    return live && !calm;
  }
  paintSeam(s, w, h, up, half, T, dt) {
    const g = this.fit(s.c); g.clearRect(0, 0, w, h);
    const step = 6; const n = s.bands.length; const ys = [];
    const base = (b) => up - up * (1 - b.f) * s.open;
    s.bands.forEach((b, k) => { const row = []; const y0 = base(b); for (let x = 0; x <= w + step; x += step) row.push(y0 + this.edge(s, k, x, T, s.slide)); ys.push(row); });
    // a lower band never pokes above the one over it
    for (let k = 1; k < n; k += 1) for (let i = 0; i < ys[k].length; i += 1) ys[k][i] = Math.max(ys[k][i], ys[k - 1][i] + 3);
    s.ys = ys; s.step = step;
    const end = s.i === 0 ? h : Math.min(h, up + 1);
    const trace = (row, dy) => { g.beginPath(); row.forEach((y, i) => { const v = Math.min(end, y + dy); if (i) g.lineTo(i * step, v); else g.moveTo(0, v); }); };
    const paint = (core) => s.bands.forEach((b, k) => {
        trace(ys[k], 0); g.lineTo(w + step, end); g.lineTo(0, end); g.closePath();
        g.fillStyle = core ? this.mix(b.c, '#ffffff', 0.2) : b.c; g.fill();
        if (k === n - 1 && s.i === 0) return;
        g.strokeStyle = this.mix(b.c, '#ffffff', b.kind === 'wave' ? 0.4 : 0.22); g.lineWidth = b.kind === 'wave' ? 2 : 1.5; trace(ys[k], 0.7); g.stroke();
        if (b.lam && k < n - 1) { g.save(); trace(ys[k + 1], -1); g.lineTo(w + step, 0); g.lineTo(0, 0); g.closePath(); g.clip(); g.strokeStyle = this.mix(b.c, '#ffffff', 0.15); g.lineWidth = 2; [1, 2].forEach((m) => { g.setLineDash(m === 1 ? [26, 11, 7, 11] : [12, 16]); g.lineDashOffset = m * 40; trace(ys[k], b.lam * m); g.stroke(); }); g.restore(); }
        if (b.kind === 'facet') { g.strokeStyle = this.mix(b.c, '#ffffff', 0.1); g.lineWidth = 2; g.beginPath(); const p = b.wl * 0.8; for (let i = 0; i * p < w; i += 1) { const x = (i + this.rnd(i, k + 3) * 0.8) * p; const y = ys[k][Math.min(ys[k].length - 1, Math.max(0, Math.round(x / step)))]; const d = 16 + this.rnd(i, k + 9) * 22; g.moveTo(x, y); g.lineTo(x + (this.rnd(i, k) - 0.5) * 26, y + d * 0.55); g.lineTo(x + (this.rnd(i, k + 1) - 0.5) * 44, y + d); } g.stroke(); }
      });
    paint(false);
    if (s.stones) this.stones(s, w, T);
    if (s.life && dt) this.life(s, w, up, T, dt, g);
    // the same bands seen inside the borehole, a shade lighter
    g.save(); g.beginPath(); g.rect(s.xd - half, 0, half * 2, end); g.clip();
    if (s.i === 0) { trace(ys[0], 0); g.lineTo(w, end); g.lineTo(0, end); g.fillStyle = '#14110d'; g.fill(); }
    else if (s.i < 5) paint(true);
    g.restore();
    if (s.i > 0 && s.i < 5) { g.fillStyle = '#14110d'; g.fillRect(s.xd - half, 0, 3, end); g.fillRect(s.xd + half - 3, 0, 3, end); }
    if (s.fade) { const f = g.createLinearGradient(0, up, 0, h); f.addColorStop(0, 'rgba(28,2,7,1)'); f.addColorStop(1, 'rgba(28,2,7,0)'); g.fillStyle = f; g.fillRect(0, up, w, h - up); if (dt) this.bitsOut(s, g, dt, h); }
  }
  at(s, k, x) { const r = s.ys[k]; return r[Math.min(r.length - 1, Math.max(0, Math.round(x / s.step)))]; }
  stones(s, w, T) {
    const g = s.c.getContext('2d'); const k = s.scale;
    for (let i = 0; i * s.pitch * k < w + 40; i += 1) {
      const R = (j) => this.rnd(i, j + s.i * 13);
      const x = (i + R(1) * 0.8) * s.pitch * k; const r = s.size * k * (0.45 + R(2) * 0.8);
      const y = this.at(s, s.band, x) + (s.i === 1 ? -r * 0.1 : r + 6 + R(3) * 12);
      const age = T - s.hitAt; const jump = age > 0 && age < 1 ? -Math.abs(Math.sin(age * 9)) * 9 * Math.exp(-age * 4 - Math.abs(x - s.xd) / 400) : 0;
      g.save(); g.translate(x, y + jump); g.rotate(R(4) * 3); g.beginPath();
      const m = s.hardStones ? 5 : 9; const pt = (j) => { const a = (j % m) / m * Math.PI * 2; const d = r * (0.78 + this.rnd(i * 9 + (j % m), 5) * 0.36); return [Math.cos(a) * d * 1.25, Math.sin(a) * d * 0.85]; };
      if (s.hardStones) for (let j = 0; j < m; j += 1) g.lineTo(...pt(j));
      else { const a = pt(0), z = pt(m - 1); g.moveTo((a[0] + z[0]) / 2, (a[1] + z[1]) / 2); for (let j = 0; j < m; j += 1) { const p = pt(j), q = pt(j + 1); g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } }
      g.closePath(); g.fillStyle = s.stones[Math.floor(R(6) * s.stones.length)]; g.fill(); g.restore();
    }
  }
  burst(s, y) {
    if (this.calm()) return;
    const tone = { 1: '#9CC8FF', 2: '#AEB6C2', 3: '#E0744A', 4: '#F3DDA6', 5: '#EBCB86' }[s.i];
    for (let i = 0; i < 26; i += 1) { const a = -Math.PI * (0.12 + Math.random() * 0.76); const v = 160 + Math.random() * 330; s.bits.push({ x: s.xd, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.5 + Math.random() * 4.5, a: 1, g: 900, d: 0.9, c: tone }); }
  }
  life(s, w, up, T, dt, g) {
    const R = Math.random; s.due += dt;
    if (s.life === 'drip') {
      const every = 0.34; while (s.due > every) { s.due -= every; const i = Math.floor(R() * 9); const x = (i + 0.2 + this.rnd(i, 77) * 0.6) / 9 * w; s.bits.push({ x, y: this.at(s, 2, x) + 2, vx: 0, vy: 0, r: 3.2 * Math.max(0.8, s.scale), a: 1, g: 760, d: 0, c: '#9CC8FF', drip: true, hang: 0.5 }); }
    } else if (s.life === 'bubble') {
      while (s.due > 0.16) { s.due -= 0.16; const i = Math.floor(R() * 7); const x = (i + 0.15 + this.rnd(i, 31) * 0.7) / 7 * w + (R() - 0.5) * 14; s.bits.push({ x, y: this.at(s, 1, x), vx: 0, vy: -26 - R() * 34, r: 1.5 + R() * 4, a: 0.9, g: -10, d: 0.35, c: '#BFDAFF', ring: true, q: R() * 6 }); }
    } else if (s.life === 'wind') {
      while (s.due > 0.028) { s.due -= 0.028; const k = 1 + Math.floor(R() * 4); const x = R() * w; s.bits.push({ x, y: this.at(s, k, x) - 1, vx: 60 + R() * 110, vy: -18 - R() * 34, r: 0.8 + R() * 1.3, a: 1, g: 90, d: 0.8, c: '#FBE9BE' }); }
    } else if (s.life === 'crumb') {
      while (s.due > 0.3) { s.due -= 0.3; const x = R() * w; s.bits.push({ x, y: this.at(s, 1, x), vx: (R() - 0.5) * 20, vy: 0, r: 1.2 + R() * 2.4, a: 0.9, g: 110, d: 0.7, c: '#D9764A' }); }
    } else if (s.life === 'pour') {
      while (s.due > 0.012) { s.due -= 0.012; const i = Math.floor(R() * 7); const x = (i + 0.2 + this.rnd(i, 53) * 0.6) / 7 * w + (R() - 0.5) * 7; s.bits.push({ x, y: this.at(s, 1, x), vx: (R() - 0.5) * 10, vy: 12, r: 0.8 + R() * 1.2, a: 1, g: 330, d: 0.75, c: '#EBCB86' }); }
    }
    if (!s.fade) this.bitsOut(s, g, dt, up);
  }
  bitsOut(s, g, dt, floor) {
    const T = performance.now() / 1000;
    s.bits = s.bits.filter((p) => p.a > 0.03 && p.y < floor + 4 && p.y > -10).slice(-420);
    for (const p of s.bits) {
      if (p.hang > 0) { p.hang -= dt; g.globalAlpha = 0.9; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y + (0.5 - p.hang) * 6, p.r * (1 - p.hang), 0, 7); g.fill(); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt + (p.ring ? Math.sin(T * 3 + p.q) * 9 * dt : 0); p.y += p.vy * dt; p.a -= p.d * dt;
      if (p.drip && p.y > this.at(s, 3, p.x)) { p.a = 0; s.rip.push({ x: p.x, t: T }); s.rip = s.rip.slice(-6); continue; }
      g.globalAlpha = Math.max(0, Math.min(1, p.a));
      g.beginPath();
      if (p.drip) { g.fillStyle = p.c; g.ellipse(p.x, p.y, p.r * 0.7, p.r * 1.7, 0, 0, 7); g.fill(); }
      else if (p.ring) { g.strokeStyle = p.c; g.lineWidth = 1.5; g.arc(p.x, p.y, p.r, 0, 7); g.stroke(); }
      else { g.fillStyle = p.c; g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
  }
  pick(i) {
    if (i === this.state.tool) return;
    this.setState({ tool: i });
    if (this.rProof && !this.calm()) this.rProof.animate([{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  // push the state onto the page, touching only what changed
  setState(next) {
    Object.assign(this.state, next);
    const s = this.state; const [toolName, toolProof] = this.tools[s.tool];
    const text = {
      label: s.label, load: String(s.load), toolName, toolProof,
      drillLabel: s.drilling ? 'Stop drilling' : s.float ? 'Keep drilling' : 'Start drilling',
      floatLabel: s.drilling ? 'Stop' : 'Drill',
      opsLabel: s.ops === 'ask' ? 'Approve the fix' : s.ops === 'busy' ? 'Working on it' : 'Break something',
    };
    for (const el of document.querySelectorAll('[data-text]')) { const t = text[el.dataset.text]; if (el.textContent !== t) el.textContent = t; }
    if ('top' in next) document.documentElement.style.setProperty('--tip-top', s.top);
    if ('tool' in next) for (const el of document.querySelectorAll('[data-tool]')) el.setAttribute('aria-pressed', String(Number(el.dataset.tool) === s.tool));
    this.rFloat.hidden = !s.float; this.rFloat.setAttribute('aria-label', text.drillLabel);
    this.rNo.hidden = s.ops !== 'ask';
    if ('log' in next) { const lines = s.log.split('\n'); [...this.rLog.children].forEach((el, i) => { if (lines[i] && el.textContent !== lines[i]) el.textContent = lines[i]; el.classList.toggle('on', i < lines.length); el.setAttribute('aria-hidden', String(i >= lines.length)); }); }
  }
}

new Borehole().start();
