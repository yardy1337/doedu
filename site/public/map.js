// «Карта» для Доеду (светлая тема; в тёмной её заменяет night.js): вид сверху на страну в светлых цветах сайта — бледный рельеф, точки городов;
// справа прорисовывается маршрут (дуга самолёта, прямая поезда, изгиб автобуса), по нему идёт точка со следом.
// Подключается к блокам с атрибутом data-map:
//   data-map="live"  — первый экран главной: линии почти неподвижны, по маршруту идёт точка;
//   data-map="still" — шапки страниц направлений: один неподвижный кадр.
// Без WebGL остаётся ровный фон; при «уменьшить движение» живой рисунок тоже становится неподвижным.
(function () {
  if (window.__map) return;
  window.__map = true;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = matchMedia('(hover: none)').matches;

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;uniform vec2 uR,uM,uKp;uniform float uT,uH,uP,uL,uD,uK;uniform vec2 uC[48];uniform vec2 uS4[4];uniform float uSs[4];',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}',
    'const vec3 PA=vec3(.969,.961,.937),BAND=vec3(.925,.937,.902),EM=vec3(.059,.361,.306),GL=vec3(.247,.749,.584),MINT=vec3(.435,.878,.706),PALE=vec3(.886,.945,.910),WH=vec3(1.);',
    // ближайшая точка маршрута: расстояние и пройденный путь
    'vec2 RT(vec2 o){float bd=1e9,bs=0.,acc=0.;for(int i=0;i<47;i++){vec2 a=uC[i],b=uC[i+1];vec2 ab=b-a;float l=length(ab)+1e-6;float t=clamp(dot(o-a,ab)/(l*l),0.,1.);float d=length(o-a-ab*t);if(d<bd){bd=d;bs=acc+t*l;}acc+=l;}return vec2(bd,bs);}',
    'void main(){vec2 o=(gl_FragCoord.xy-.5*uR)/uR.y;float A=uR.x/uR.y;float px=1./uR.y;vec2 p=o+uM*.015;',
    'float side=A<1.1?.5:mix(.35,1.,smoothstep(-.6,.45,o.x+(A-1.6)*.3));',
    'float RS=A<1.1?.45:1.;vec2 r=RT(o);float d=r.x,s=r.y;float vis=step(s,uD*uL)*RS;',
    // фон: тёплый песок, у маршрута — мягкий мятный отсвет
    'vec3 c=mix(PA,PALE,exp(-d*3.5)*.75*RS*smoothstep(0.,.4,uD));',
    // рельеф — зеленоватые полосы и тонкие горизонтали
    'float hh=fbm(p*1.5+7.);float v=hh*15.;float fl=abs(fract(v)-.5);',
    'c=mix(c,BAND,step(.5,fract(v*.2))*.5*side);c=mix(c,EM,smoothstep(.05,0.,fl)*.1*side);',
    // города — изумрудные точки с мятным ореолом, гуще в «агломерациях»
    'float dens=smoothstep(.42,.78,fbm(p*2.3+3.));',
    'vec2 g=p*60.;vec2 id=floor(g);vec2 fr=fract(g)-.5;float rr=h(id);',
    'if(rr>.988-.3*dens){vec2 off=(h2(id)-.5)*.6;float dl=length(fr-off)/60.;bool big=rr>.993;float r0=(big?2.8:1.6)*px;float tw=.8+.2*sin(uT*1.2+rr*40.);',
    ' c=mix(c,MINT,exp(-dl/(r0*(big?2.4:1.4)))*(big?.5:.3)*side*tw);c=mix(c,big?EM:GL,smoothstep(r0,r0*.4,dl)*side*(big?.85:.5)*(.6+.4*dens));}',
    // маршрут: мятное свечение, изумрудная линия, бегущий светлый пунктир
    'float dash=step(.4,fract(s*26.-uT*.35));',
    'c=mix(c,MINT,exp(-d*42.)*.42*vis);c=mix(c,GL,exp(-d*150.)*.5*vis);',
    'c=mix(c,EM,smoothstep(2.6*px,1.*px,d)*vis);c=mix(c,MINT*.6+WH*.4,smoothstep(1.2*px,.2*px,d)*vis*dash*.9);',
    // светящийся след за кометой
    'float tail=exp(-max(uK-s,0.)*2.5)*step(s,uK)*RS;c=mix(c,GL,exp(-d*90.)*tail*.7);c=mix(c,WH,smoothstep(1.4*px,0.,d)*tail*.8);',
    'for(int i=0;i<4;i++){float on=step(uSs[i],uD*uL+.001)*RS;float sd=length(o-uS4[i]);float big=(i==0||i==3)?1.:0.;',
    ' c=mix(c,MINT,exp(-sd*38.)*.5*on);c=mix(c,WH,on*smoothstep(.013+big*.003,.010+big*.003,sd));',
    ' c=mix(c,EM,on*(smoothstep(.016+big*.003,.013+big*.003,sd)-smoothstep(.010+big*.003,.008+big*.003,sd)));c=mix(c,EM,on*big*smoothstep(.007,.005,sd));}',
    // комета: изумрудное ядро, белый центр, мятный ореол
    'float kd=length(o-uKp);c=mix(c,MINT,exp(-kd*16.)*.55*RS);c=mix(c,GL,exp(-kd*55.)*.85*RS);c=mix(c,EM,smoothstep(.011,.008,kd)*RS);c=mix(c,WH,smoothstep(.005,.002,kd)*RS);',
    // снизу рисунок растворяется в фоне страницы
    'c=mix(PA,c,smoothstep(0.,.1,gl_FragCoord.y/uR.y));',
    'gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  function attach(el) {
    if (el.__map) return; el.__map = true;
    var live = el.getAttribute('data-map') === 'live' && !reduced;
    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block';
    var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); } catch (e) { console.error(e); return; }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uR', 'uT', 'uK', 'uH', 'uP', 'uM', 'uKp', 'uL', 'uD', 'uC', 'uS4', 'uSs'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    el.prepend(cv);

    var t = 20, hv = 0, ht = 0, pulse = 0, m = [9, 9], mt = [9, 9];

    // маршрут в координатах шейдера (центр блока — 0, высота блока — 1): справа от текста
    function quad(a, b, bulge, n, out) {
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      var cx = mx - dy / L * bulge * L, cy = my + dx / L * bulge * L;
      for (var q = 0; q < n; q++) { var u = q / n; out.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * cx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * cy + u * u * b[1]]); }
    }
    var R = null;
    function route() {
      var A = cv.width / Math.max(1, cv.height);
      var P = A > 1.1 ? [[A * .3, -.36], [A * .33, -.05], [A * .4, .07], [A * .43, .34]] : [[A * .1, -.4], [A * .22, -.2], [A * .3, -.08], [A * .36, .2]];
      var dense = []; quad(P[0], P[1], .35, 40, dense); quad(P[1], P[2], 0, 20, dense); quad(P[2], P[3], -.25, 30, dense); dense.push(P[3]);
      var L = [0], i; for (i = 1; i < dense.length; i++) L.push(L[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
      var T = L[L.length - 1], pts = [], j = 1;
      for (var q = 0; q < 48; q++) { var sv = T * q / 47; while (j < L.length - 1 && L[j] < sv) j++; var u = (sv - L[j - 1]) / ((L[j] - L[j - 1]) || 1); pts.push(dense[j - 1][0] + (dense[j][0] - dense[j - 1][0]) * u, dense[j - 1][1] + (dense[j][1] - dense[j - 1][1]) * u); }
      var PL = [0]; for (i = 1; i < 48; i++) PL.push(PL[i - 1] + Math.hypot(pts[2 * i] - pts[2 * i - 2], pts[2 * i + 1] - pts[2 * i - 1]));
      var Ss = P.map(function (pp) { var bi = 0, bd = 1e9; for (var z = 0; z < 48; z++) { var dd = Math.hypot(pts[2 * z] - pp[0], pts[2 * z + 1] - pp[1]); if (dd < bd) { bd = dd; bi = z; } } return PL[bi]; });
      Ss[0] = 0; Ss[3] = PL[47];
      R = { pts: new Float32Array(pts), PL: PL, T: PL[47], P: new Float32Array([].concat.apply([], P)), Ss: new Float32Array(Ss) };
    }
    function at(sv) {
      sv = Math.max(0, Math.min(R.T, sv)); var i = 1; while (i < 47 && R.PL[i] < sv) i++;
      var u = (sv - R.PL[i - 1]) / ((R.PL[i] - R.PL[i - 1]) || 1);
      return [R.pts[2 * i - 2] + (R.pts[2 * i] - R.pts[2 * i - 2]) * u, R.pts[2 * i - 1] + (R.pts[2 * i + 1] - R.pts[2 * i - 1]) * u];
    }
    var ez = function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
    // неподвижный кадр — маршрут уже нарисован, точка стоит на нём
    var born = live ? 0 : 99, comet = live ? -1 : .7;
    function draw() {
      gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform1f(U.uT, t);
      if (!R) route();
      gl.uniform2fv(U.uC, R.pts); gl.uniform1f(U.uL, R.T); gl.uniform1f(U.uD, ez(Math.min(1, born / 2.6))); gl.uniform2fv(U.uS4, R.P); gl.uniform1fv(U.uSs, R.Ss);
      var kk = comet < 0 ? -1 : R.T * ez(Math.min(1, comet)); var kp = kk < 0 ? [9, 9] : at(kk);
      gl.uniform1f(U.uK, kk); gl.uniform2f(U.uKp, kp[0], kp[1]);
      gl.uniform1f(U.uH, hv); gl.uniform1f(U.uP, pulse); gl.uniform2f(U.uM, m[0], m[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // тонкие линии — полное разрешение экрана (но не выше 2x)
    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var w = Math.max(1, cv.clientWidth * dpr | 0), hh = Math.max(1, cv.clientHeight * dpr | 0);
      if (w === cv.width && hh === cv.height) return;
      cv.width = w; cv.height = hh; R = null; gl.viewport(0, 0, w, hh); draw();
    }
    var ro = new ResizeObserver(size); ro.observe(cv); size();
    if (!live) return;

    var toP = function (x, y) { var r = cv.getBoundingClientRect(); return [(x - r.left - r.width / 2) / r.height, (r.height / 2 - (y - r.top)) / r.height]; };
    if (!touch) {
      el.addEventListener('pointermove', function (e) { mt = toP(e.clientX, e.clientY); }, { passive: true });
      el.addEventListener('pointerleave', function () { mt = [9, 9]; });
      el.addEventListener('pointerover', function (e) { if (e.target.closest && e.target.closest('button[type=submit]')) ht = 1; });
      el.addEventListener('pointerout', function (e) { if (e.target.closest && e.target.closest('button[type=submit]')) ht = 0; });
    }
    el.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('button[type=submit]')) pulse = 1; });

    var vis = true;
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(el);
    var last = performance.now();
    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (vis && !document.hidden && !document.documentElement.classList.contains('dark')) {
        hv += (ht - hv) * Math.min(1, dt * 2.5); pulse = Math.max(0, pulse - dt * 0.6);
        m[0] += (mt[0] - m[0]) * Math.min(1, dt * 2); m[1] += (mt[1] - m[1]) * Math.min(1, dt * 2);
        t += dt; born += dt;
        // точка проходит маршрут, пауза, снова; «Найти» её разгоняет
        if (born > 2.8) { comet = comet < 0 ? 0 : comet + dt * (0.15 + hv * 0.2 + pulse * 0.45); if (comet > 1.4) comet = 0; }
        draw();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // блоки React появляются не сразу — ищем их несколько раз
  var tries = 0;
  (function boot() {
    var els = document.querySelectorAll('[data-map]');
    for (var i = 0; i < els.length; i++) attach(els[i]);
    if (!els.length && ++tries < 40) setTimeout(boot, 150);
  })();
})();
