// «Ночная карта» — фон всех страниц Доеду в тёмной теме (html.dark).
// Запускается при первом включении тёмной темы; в светлой холст скрыт CSS и не рисуется.
// Один WebGL-холст на всю страницу за содержимым: вид сверху на ночную страну — огни городов и рельеф;
// справа прорисовывается маршрут (дуга самолёта, прямая поезда, изгиб автобуса), по нему летит комета.
// Кнопки поиска разгоняют комету.
// Прокрутка фон не трогает. Без WebGL или при «уменьшить движение» — статичный кадр/CSS-фон.
(function () {
  if (window.__night) return;
  window.__night = true;
  var D = document.documentElement;
  function dark() { return D.classList.contains('dark'); }
  if (dark()) init(); else addEventListener('doedu-theme', function on(e) { if (e.detail === 'dark') { removeEventListener('doedu-theme', on); init(); } });
  function init() {
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = matchMedia('(hover: none)').matches;
  var BG = '#0B1326';

  var cv = document.createElement('canvas');
  cv.id = 'night-bg';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;height:100lvh;z-index:-2;pointer-events:none;display:block;background:' + BG;
  document.body.prepend(cv);

  var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { cv.style.background = 'radial-gradient(40% 40% at 75% 40%,rgba(111,224,180,.12),transparent),' + BG; return; }

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;uniform vec2 uR,uM,uB,uKp;uniform float uT,uH,uP,uL,uD,uK;uniform vec2 uC[48];uniform vec2 uS4[4];uniform float uSs[4];',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}',
    'const vec3 BG=vec3(.043,.075,.149),C1=vec3(.071,.2,.314),C3=vec3(.435,.878,.706),C4=vec3(.608,.42,.878),D=vec3(.02,.035,.078),S=vec3(.867,1.,.949),ICE=vec3(.72,.85,1.);',
    // ближайшая точка маршрута: расстояние и пройденный путь
    'vec2 RT(vec2 o){float bd=1e9,bs=0.,acc=0.;for(int i=0;i<47;i++){vec2 a=uC[i],b=uC[i+1];vec2 ab=b-a;float l=length(ab)+1e-6;float t=clamp(dot(o-a,ab)/(l*l),0.,1.);float d=length(o-a-ab*t);if(d<bd){bd=d;bs=acc+t*l;}acc+=l;}return vec2(bd,bs);}',
    'void main(){vec2 o=(gl_FragCoord.xy-.5*uR)/uR.y;float A=uR.x/uR.y;vec2 p=o+uM*.02;',
    'vec3 c=mix(D,BG*1.1,.55+.45*o.y);',
    // рельеф
    'float hh=fbm(p*1.5+7.);float fl=abs(fract(hh*15.)-.5);c+=C1*smoothstep(.07,0.,fl)*.3;',
    // огни городов: мятные и белые, гуще там, где «агломерации»
    'float dens=smoothstep(.42,.78,fbm(p*2.3+3.));',
    'vec2 g=p*64.;vec2 id=floor(g);vec2 fr=fract(g)-.5;float rr=h(id);',
    'if(rr>.975-.45*dens){vec2 off=(h2(id)-.5)*.6;float dl=length(fr-off);float tw=.75+.25*sin(uT*1.3+rr*40.);vec3 lc=rr>.992?S:(rr>.97?C3:ICE*.8);c+=lc*smoothstep(.2,0.,dl)*tw*(.22+.55*dens);}',
    'c+=C3*.06*dens*smoothstep(.3,.8,fbm(p*7.));',
    // приглушаем фон слева, где текст
    'c=mix(BG,c,A<1.1?.6:mix(.5,1.,smoothstep(-.8,.6,o.x+(A-1.6)*.3)));',
    // маршрут: прорисовка, пунктир, комета со следом
    'float RS=A<1.1?.45:1.;vec2 r=RT(o);float d=r.x,s=r.y;float vis=step(s,uD*uL)*RS;',
    'float tail=exp(-max(uK-s,0.)*2.5)*step(s,uK)*RS;',
    'float core=smoothstep(.0045,0.,d);float dash=step(.38,fract(s*24.-uT*.5));',
    'c+=(C4*exp(-d*60.)*.3+C3*exp(-d*160.)*.5)*vis;',
    'c=mix(c,mix(C3,S,.45),core*vis*(.4+.6*dash));',
    'c+=S*exp(-d*80.)*tail*.6+C3*exp(-d*25.)*tail*.22;',
    'for(int i=0;i<4;i++){float on=step(uSs[i],uD*uL+.001)*RS;float sd=length(o-uS4[i]);float big=(i==0||i==3)?1.:0.;',
    ' c+=C3*exp(-sd*40.)*.4*on;c=mix(c,S,on*(smoothstep(.017+big*.004,.013+big*.004,sd)-smoothstep(.009,.006,sd)*(1.-big)));}',
    'float kd=length(o-uKp);c+=(S*exp(-kd*80.)*1.2+C3*exp(-kd*22.)*.5)*RS;',
    'c+=C3*exp(-length(o-uB)*3.)*(.1*uH+.35*uP);',
    'c+=(h(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.016;',
    'gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var pr = gl.createProgram();
  try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); } catch (e) { console.error(e); return; }
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['uR', 'uT', 'uH', 'uP', 'uK', 'uM', 'uB', 'uKp', 'uL', 'uD', 'uC', 'uS4', 'uSs'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  // линии карты тонкие — разрешение выше, чем у шёлка
  var scale = touch ? 0.5 : 0.75;
  var lw = 0, lh = 0;
  function size() {
    // на телефоне при прокрутке прячется адресная строка и меняется высота — холст не пересоздаём
    if (touch && lh && innerWidth === lw && Math.abs(innerHeight - lh) < 160) return;
    lw = innerWidth; lh = innerHeight;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, innerWidth * dpr * scale | 0); cv.height = Math.max(1, innerHeight * dpr * scale | 0); R = null;
    gl.viewport(0, 0, cv.width, cv.height);
  }
  size(); addEventListener('resize', function () { size(); if (reduced) draw(); });

    var t = Math.random() * 40, hv = 0, ht = 0, pulse = 0, m = [9, 9], mt = [9, 9], b = [0, -3];
  var toP = function (x, y) { return [(x - innerWidth / 2) / innerHeight, (innerHeight / 2 - y) / innerHeight]; };
  // холм под курсором — только для мыши; на телефоне палец листает страницу
  if (!touch) addEventListener('pointermove', function (e) { mt = toP(e.clientX, e.clientY); }, { passive: true });
  var SEL = '.btn-dark,.cta,button[type=submit]';
  var hotEl = null;
  function aim(el) { var r = el.getBoundingClientRect(); b = toP(r.left + r.width / 2, r.top + r.height / 2); }
  if (!touch) document.addEventListener('pointerover', function (e) { var el = e.target.closest && e.target.closest(SEL); if (el) { hotEl = el; aim(el); ht = 1; } });
  if (!touch) document.addEventListener('pointerout', function (e) { var el = e.target.closest && e.target.closest(SEL); if (el && !el.contains(e.relatedTarget)) { hotEl = null; ht = 0; } });
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest(SEL);
    if (el) { aim(el); pulse = 1; if (touch) { ht = 1; setTimeout(function () { ht = 0; }, 1500); } }
  });
  addEventListener('scroll', function () { if (hotEl) aim(hotEl); }, { passive: true });


  // маршрут в координатах шейдера (центр экрана — 0, высота экрана — 1): справа от текста
  function quad(a, b, bulge, n, out) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    var cx = mx - dy / L * bulge * L, cy = my + dx / L * bulge * L;
    for (var k = 0; k < n; k++) { var t = k / n; out.push([(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * cx + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * cy + t * t * b[1]]); }
  }
  var R = null;
  function route() {
    var A = cv.width / Math.max(1, cv.height);
    var P = A > 1.1 ? [[A * .3, -.4], [A * .33, -.05], [A * .4, .07], [A * .43, .36]] : [[A * .1, -.42], [A * .22, -.2], [A * .3, -.08], [A * .36, .2]];
    var dense = []; quad(P[0], P[1], .35, 40, dense); quad(P[1], P[2], 0, 20, dense); quad(P[2], P[3], -.25, 30, dense); dense.push(P[3]);
    var L = [0], i; for (i = 1; i < dense.length; i++) L.push(L[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
    var T = L[L.length - 1], pts = [], j = 1;
    for (var k = 0; k < 48; k++) { var sv = T * k / 47; while (j < L.length - 1 && L[j] < sv) j++; var u = (sv - L[j - 1]) / ((L[j] - L[j - 1]) || 1); pts.push(dense[j - 1][0] + (dense[j][0] - dense[j - 1][0]) * u, dense[j - 1][1] + (dense[j][1] - dense[j - 1][1]) * u); }
    var PL = [0]; for (i = 1; i < 48; i++) PL.push(PL[i - 1] + Math.hypot(pts[2 * i] - pts[2 * i - 2], pts[2 * i + 1] - pts[2 * i - 1]));
    var Ss = P.map(function (p) { var bi = 0, bd = 1e9; for (var q = 0; q < 48; q++) { var dd = Math.hypot(pts[2 * q] - p[0], pts[2 * q + 1] - p[1]); if (dd < bd) { bd = dd; bi = q; } } return PL[bi]; });
    Ss[0] = 0; Ss[3] = PL[47];
    R = { pts: new Float32Array(pts), PL: PL, T: PL[47], P: new Float32Array([].concat.apply([], P)), Ss: new Float32Array(Ss) };
  }
  function at(sv) {
    sv = Math.max(0, Math.min(R.T, sv)); var i = 1; while (i < 47 && R.PL[i] < sv) i++;
    var u = (sv - R.PL[i - 1]) / ((R.PL[i] - R.PL[i - 1]) || 1);
    return [R.pts[2 * i - 2] + (R.pts[2 * i] - R.pts[2 * i - 2]) * u, R.pts[2 * i - 1] + (R.pts[2 * i + 1] - R.pts[2 * i - 1]) * u];
  }
  var ez = function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
  var born = 0, comet = -1;
  function draw() {
    gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform1f(U.uT, t);
    if (!R) route();
    var dr = reduced ? 1 : Math.min(1, born / 2.6);
    gl.uniform2fv(U.uC, R.pts); gl.uniform1f(U.uL, R.T); gl.uniform1f(U.uD, ez(dr)); gl.uniform2fv(U.uS4, R.P); gl.uniform1fv(U.uSs, R.Ss);
    var kk = reduced ? R.T * .7 : (comet < 0 ? -1 : R.T * ez(Math.min(1, comet))); var kp = kk < 0 ? [9, 9] : at(kk);
    gl.uniform1f(U.uK, kk); gl.uniform2f(U.uKp, kp[0], kp[1]); gl.uniform2f(U.uM, m[0], m[1]);
    gl.uniform1f(U.uH, hv); gl.uniform1f(U.uP, pulse); gl.uniform2f(U.uB, b[0], b[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (reduced) { draw(); return; }
  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!document.hidden && dark()) {
      hv += (ht - hv) * Math.min(1, dt * 2.5); pulse = Math.max(0, pulse - dt * 0.6);
      m[0] += (mt[0] - m[0]) * Math.min(1, dt * 2.2); m[1] += (mt[1] - m[1]) * Math.min(1, dt * 2.2);
      t += dt; born += dt;
      // комета: пролетает маршрут, пауза, снова; кнопки поиска её разгоняют
      if (born > 2.8) { comet = comet < 0 ? 0 : comet + dt * (0.18 + hv * 0.25 + pulse * 0.5); if (comet > 1.4) comet = 0; }
      draw();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
})();
