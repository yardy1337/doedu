// «Галактика частиц» — фон тёмных блоков Доеду (первый экран, финальный призыв, шапки страниц направлений).
// Подключается к каждому элементу с атрибутом data-galaxy. Наведение на кнопку внутри блока собирает частицы
// в слово «доеду», нажатие — взрыв и сборка заново. data-galaxy="calm" — без слова, только вращение.
(function () {
  if (window.__galaxy) return;
  window.__galaxy = true;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = matchMedia('(hover: none)').matches;
  var SEL = 'button,.btn-dark,.cta,a.btn';

  var VS = [
    'attribute vec3 aS;attribute vec2 aG;uniform float uT,uH,uP,uA,uD,uSc,uW;uniform vec2 uM,uC;varying vec3 vC;varying float vA;',
    'void main(){float r=.05+pow(aS.x,1.5)*1.25;float an=aS.y*6.2831+uT*(.16/(r+.12));',
    'vec2 g=vec2(cos(an)*r*1.3,sin(an)*r*.4);g.y+=(aS.z-.5)*.07*(1.-r*.5);g+=.025*vec2(sin(uT*.9+aS.z*40.),cos(uT*.7+aS.x*30.));',
    'g=g*uSc+uC;',
    'float k=smoothstep(0.,1.,clamp(uH*1.5-aS.z*.5,0.,1.))*uW;',
    'vec2 tg=aG+.003*vec2(sin(uT*3.+aS.x*50.),cos(uT*2.7+aS.y*50.));vec2 p=mix(g,tg,k);',
    'p+=normalize(p-uC*(1.-k)+1e-3)*uP*(.25+aS.x*.7)*uSc;vec2 d=p-uM;float dl=length(d);p+=d/(dl+1e-3)*.07*exp(-dl*8.);',
    'gl_Position=vec4(p.x*2./uA,p.y*2.,0.,1.);gl_PointSize=uD*(1.5+aS.z*2.3+k*.3);',
    'vec3 GOLD=vec3(.95,.79,.55),CREAM=vec3(1.,.96,.88),SAGE=vec3(.55,.85,.72),CLAY=vec3(.95,.5,.25);',
    'vC=aS.x<.2?CREAM:(aS.y<.5?mix(SAGE,GOLD,aS.z):mix(GOLD,CLAY,aS.z*.7));vC=mix(vC,CREAM,k*.45);',
    'vA=(.42+.6*aS.z)*(1.-.3*r*(1.-k))*(1.-k*.15);}'
  ].join('\n');
  var FS = 'precision mediump float;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d)*vA;gl_FragColor=vec4(vC*a,a);}';

  var wordPix = null;
  function pixels() {
    if (wordPix) return wordPix;
    var c = document.createElement('canvas'); c.width = 900; c.height = 300;
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '800 250px "Manrope Variable", Manrope, Inter, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('доеду', 450, 150);
    var d = x.getImageData(0, 0, 900, 300).data, pix = [];
    for (var y = 0; y < 300; y += 2) for (var i = 0; i < 900; i += 2) if (d[(y * 900 + i) * 4 + 3] > 140) pix.push(i, y);
    return (wordPix = pix);
  }

  function Galaxy(el) {
    var self = this;
    this.el = el; this.calm = el.getAttribute('data-galaxy') === 'calm'; this.word = !this.calm;
    var cv = this.cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:0';
    el.prepend(cv);
    var gl = this.gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) { el.style.background = 'radial-gradient(60% 50% at 70% 45%,#2a5a4c,#061210 70%)'; this.dead = true; return; }
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    this.u = {}; ['uT', 'uH', 'uP', 'uA', 'uD', 'uSc', 'uW', 'uM', 'uC'].forEach(function (k) { self.u[k] = gl.getUniformLocation(pr, k); });
    var big = el.getBoundingClientRect().height > 420;
    var N = this.N = touch ? (big ? 20000 : 9000) : (big ? 50000 : 18000);
    var S = new Float32Array(N * 3); for (var i = 0; i < S.length; i++) S[i] = Math.random();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, S, gl.STATIC_DRAW);
    var l1 = gl.getAttribLocation(pr, 'aS'); gl.enableVertexAttribArray(l1); gl.vertexAttribPointer(l1, 3, gl.FLOAT, false, 0, 0);
    this.bG = gl.createBuffer(); this.lG = gl.getAttribLocation(pr, 'aG'); gl.enableVertexAttribArray(this.lG);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    this.t = Math.random() * 30; this.h = 0; this.ht = 0; this.p = 0; this.m = [9, 9]; this.mt = [9, 9]; this.idle = 4;
    this.size();
    new ResizeObserver(function () { self.size(); }).observe(el);
    addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) { self.mt = [9, 9]; return; }
      self.mt = [(e.clientX - r.left - r.width / 2) / r.height, (r.height / 2 - (e.clientY - r.top)) / r.height]; self.idle = 10;
    }, { passive: true });
    el.addEventListener('pointerover', function (e) { if (e.target.closest && e.target.closest(SEL)) { self.ht = 1; self.idle = 10; } });
    el.addEventListener('pointerout', function (e) { var b = e.target.closest && e.target.closest(SEL); if (b && !b.contains(e.relatedTarget)) self.ht = 0; });
    el.addEventListener('focusin', function (e) { if (e.target.closest && e.target.closest(SEL)) self.ht = 1; });
    el.addEventListener('focusout', function () { self.ht = 0; });
    el.addEventListener('click', function (e) { if (e.target.closest && e.target.closest(SEL)) { self.p = 1; self.idle = 10; if (touch) { self.ht = 1; setTimeout(function () { self.ht = 0; }, 2600); } } });
  }
  Galaxy.prototype.size = function () {
    var r = this.el.getBoundingClientRect(), dpr = Math.min(1.5, window.devicePixelRatio || 1);
    this.dpr = dpr; this.w = r.width || 1; this.H = r.height || 1;
    this.cv.width = Math.max(1, this.w * dpr | 0); this.cv.height = Math.max(1, this.H * dpr | 0);
    this.gl.viewport(0, 0, this.cv.width, this.cv.height);
    var a = this.w / this.H, wide = a > 1.2;
    this.word = !this.calm && wide; // на узком экране слово не помещается рядом с текстом
    // ядро галактики — в свободной правой части, слово — над ним
    this.c = this.calm ? (wide ? [a * 0.3, -0.12] : [0, -0.3]) : (wide ? [a * 0.3, 0.02] : [0, -0.12]);
    this.sc = this.calm ? Math.min(0.9, a * 0.4) : (wide ? 0.85 : 0.6);
    var ww = Math.min(a * 0.36, 0.9), cx = a * 0.3, cy = 0.22;
    var pix = pixels(), n = pix.length / 2 || 1, N = this.N, G = new Float32Array(N * 2);
    for (var i = 0; i < N; i++) { var j = (Math.random() * n | 0) * 2; G[i * 2] = cx + (pix[j] / 900 - 0.5) * ww + (Math.random() - 0.5) * 0.004; G[i * 2 + 1] = cy + (0.5 - pix[j + 1] / 300) * ww / 3; }
    var gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.bG); gl.bufferData(gl.ARRAY_BUFFER, G, gl.STATIC_DRAW); gl.vertexAttribPointer(this.lG, 2, gl.FLOAT, false, 0, 0);
    this.draw();
  };
  Galaxy.prototype.step = function (dt) {
    var self = this;
    if (this.word) { this.idle -= dt; if (this.idle < 0) { this.idle = 12; this.ht = 1; setTimeout(function () { self.p = 1; setTimeout(function () { self.ht = 0; }, 1400); }, 2800); } }
    this.h += (this.ht - this.h) * Math.min(1, dt * 1.6); this.p = Math.max(0, this.p - dt * 1.1);
    this.m[0] += (this.mt[0] - this.m[0]) * Math.min(1, dt * 6); this.m[1] += (this.mt[1] - this.m[1]) * Math.min(1, dt * 6);
    this.t += dt * (1 + this.h * 0.6 + this.p * 1.5); this.draw();
  };
  Galaxy.prototype.draw = function () {
    var gl = this.gl, u = this.u;
    gl.uniform1f(u.uT, this.t); gl.uniform1f(u.uH, this.h); gl.uniform1f(u.uP, this.p); gl.uniform1f(u.uA, this.w / this.H);
    gl.uniform1f(u.uD, this.dpr); gl.uniform1f(u.uSc, this.sc); gl.uniform1f(u.uW, this.word ? 1 : 0);
    gl.uniform2f(u.uM, this.m[0], this.m[1]); gl.uniform2f(u.uC, this.c[0], this.c[1]);
    gl.clearColor(0.024, 0.07, 0.063, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, this.N);
  };

  function boot() {
    var list = [];
    document.querySelectorAll('[data-galaxy]').forEach(function (el) { if (el.__g) return; try { var g = new Galaxy(el); el.__g = g; if (!g.dead) list.push(g); } catch (e) { console.error(e); } });
    if (!list.length) return false;
    var vis = new Set();
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var g = e.target.__g; if (g) { if (e.isIntersecting) vis.add(g); else vis.delete(g); } }); });
    list.forEach(function (g) { io.observe(g.el); });
    if (reduced) return true;
    var last = performance.now();
    (function loop(now) { var dt = Math.min(0.05, (now - last) / 1000); last = now; if (!document.hidden) vis.forEach(function (g) { g.step(dt); }); requestAnimationFrame(loop); })(last);
    return true;
  }
  // React-страницы рисуют блоки чуть позже — ждём, пока появятся
  var tries = 0;
  (function wait() { var f = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(); f.then(function () { if (!boot() && tries++ < 40) setTimeout(wait, 150); }); })();
})();
