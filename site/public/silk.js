// «Рельеф и маршрут», палитра «Северное сияние» — общий фон всех страниц Доеду (тестовая версия /new4/).
// Один WebGL-холст на всю страницу за содержимым: светящиеся горизонтали карты, по ним бежит пунктир маршрута
// с остановками и точкой-путником. Под курсором вырастает холм; кнопки поиска разгоняют точку.
// Прокрутка фон не трогает. Без WebGL или при «уменьшить движение» — статичный кадр/CSS-фон.
(function () {
  if (window.__silk) return;
  window.__silk = true;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = matchMedia('(hover: none)').matches;
  var BG = '#0B1326';

  var cv = document.createElement('canvas');
  cv.id = 'silk-bg';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;height:100lvh;z-index:-2;pointer-events:none;display:block;background:' + BG;
  document.body.prepend(cv);

  var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { cv.style.background = 'repeating-radial-gradient(circle at 70% 40%,transparent 0 22px,rgba(111,224,180,.08) 22px 23px),' + BG; return; }

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;uniform vec2 uR,uM,uB;uniform float uT,uH,uP,uK;',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}',
    'const vec3 BG=vec3(.043,.075,.149),C1=vec3(.071,.2,.314),C2=vec3(.118,.541,.478),C3=vec3(.435,.878,.706),C4=vec3(.608,.42,.878),D=vec3(.02,.035,.078),S=vec3(.867,1.,.949);',
    'float H(vec2 o){vec2 d=o-uM;return fbm(o*1.7+vec2(uT*.02,uT*.015))+.22*exp(-dot(d,d)*12.)*(1.+uH);}',
    // маршрут идёт сверху вниз по правому краю, чтобы не пересекать текст
    'float rt(float y,float A){return A*.36+.07*sin(y*3.+.5)+.03*sin(y*7.3);}',
    'float rd(float y){return .21*cos(y*3.+.5)+.219*cos(y*7.3);}',
    'void main(){vec2 o=(gl_FragCoord.xy-.5*uR)/uR.y;float A=uR.x/uR.y;float px=1./uR.y;',
    'float e=.004;float h0=H(o),hx=H(o+vec2(e,0.)),hy=H(o+vec2(0.,e));',
    'float K=20.;float v=h0*K;float gr=length(vec2(hx-h0,hy-h0))/e*K+1e-3;',
    'float fl=abs(fract(v)-.5);float dpx=(.5-fl)/(gr*px);bool idx=mod(floor(v+.5),5.)<.5;',
    'float ln=smoothstep(idx?2.:1.1,0.,dpx);',
    'vec3 c=mix(D,BG,.7+.3*o.y);c=mix(c,C1*.6,step(.5,fract(v*.2))*.18);',
    'c+=mix(C2,C3,smoothstep(.3,.8,h0))*ln*(idx?.75:.32);',
    'float RS=A<1.1?.3:1.;',
    'float x=rt(o.y,A);float r1=rd(o.y);float dd=abs(o.x-x)/sqrt(1.+r1*r1);',
    'float dash=step(.45,fract(o.y*14.+uT*.9));',
    'vec3 rc=C4*exp(-dd*55.)*.3;rc+=(S-c)*smoothstep(2.2*px,0.,dd)*dash*.85;',
    'for(int i=0;i<3;i++){float sy=.3-.3*float(i);vec2 sp=vec2(rt(sy,A),sy);float sd=length(o-sp);',
    ' rc+=(S-c)*(smoothstep(.016,.012,sd)-smoothstep(.009,.006,sd));rc+=C3*exp(-sd*40.)*.22;}',
    'float yd=.55-mod(uK,1.1);vec2 dp=vec2(rt(yd,A),yd);float pd=length(o-dp);',
    'rc+=C3*exp(-pd*28.)*(.55+.5*uP);rc+=(S-c)*smoothstep(.011,.007,pd);',
    'c+=rc*RS;',
    // приглушаем фон слева, где обычно текст
    'c=mix(BG,c,A<1.1?.6:mix(.55,1.,smoothstep(-.8,.6,o.x+(A-1.6)*.3)));',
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
  var U = {}; ['uR', 'uT', 'uH', 'uP', 'uK', 'uM', 'uB'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  // линии карты тонкие — разрешение выше, чем у шёлка
  var scale = touch ? 0.5 : 0.75;
  var lw = 0, lh = 0;
  function size() {
    // на телефоне при прокрутке прячется адресная строка и меняется высота — холст не пересоздаём
    if (touch && lh && innerWidth === lw && Math.abs(innerHeight - lh) < 160) return;
    lw = innerWidth; lh = innerHeight;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, innerWidth * dpr * scale | 0); cv.height = Math.max(1, innerHeight * dpr * scale | 0);
    gl.viewport(0, 0, cv.width, cv.height);
  }
  size(); addEventListener('resize', function () { size(); if (reduced) draw(); });

  // uK — пройденный путь точки: копится отдельно, чтобы ускорение не «перематывало» её
  var t = Math.random() * 40, k = Math.random() * 3, hv = 0, ht = 0, pulse = 0, m = [9, 9], mt = [9, 9], b = [0, -3];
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

  function draw() {
    gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform1f(U.uT, t); gl.uniform1f(U.uK, k); gl.uniform2f(U.uM, m[0], m[1]);
    gl.uniform1f(U.uH, hv); gl.uniform1f(U.uP, pulse); gl.uniform2f(U.uB, b[0], b[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (reduced) { draw(); return; }
  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!document.hidden) {
      hv += (ht - hv) * Math.min(1, dt * 2.5); pulse = Math.max(0, pulse - dt * 0.6);
      m[0] += (mt[0] - m[0]) * Math.min(1, dt * 2.2); m[1] += (mt[1] - m[1]) * Math.min(1, dt * 2.2);
      t += dt; k += dt * (0.09 + hv * 0.12 + pulse * 0.3);
      draw();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
