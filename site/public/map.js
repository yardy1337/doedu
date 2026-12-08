// Рисунок рельефа для Доеду: тонкие изумрудные горизонтали карты на светлом фоне и пунктир маршрута справа.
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
    'precision highp float;uniform vec2 uR,uM;uniform float uT,uK,uH,uP;',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}',
    'const vec3 PA=vec3(.969,.961,.937),BAND=vec3(.941,.929,.894),EM=vec3(.059,.361,.306),WH=vec3(1.);',
    'float H(vec2 o){vec2 d=o-uM;return fbm(o*1.6+vec2(7.3,2.1)+vec2(uT*.004,uT*.003))+.16*exp(-dot(d,d)*12.)*(1.+uH*.5);}',
    // маршрут идёт сверху вниз у правого края, чтобы не пересекать текст
    'float rt(float y,float A){return A*.36+.06*sin(y*3.+.5)+.025*sin(y*7.3);}',
    'float rd(float y){return .18*cos(y*3.+.5)+.1825*cos(y*7.3);}',
    'void main(){vec2 o=(gl_FragCoord.xy-.5*uR)/uR.y;float A=uR.x/uR.y;float px=1./uR.y;',
    'float e=.004;float h0=H(o),hx=H(o+vec2(e,0.)),hy=H(o+vec2(0.,e));',
    'float K=18.;float v=h0*K;float gr=length(vec2(hx-h0,hy-h0))/e*K+1e-3;',
    'float fl=abs(fract(v)-.5);float dpx=(.5-fl)/(gr*px);bool idx=mod(floor(v+.5),5.)<.5;',
    'float ln=smoothstep(idx?1.6:1.,0.,dpx);',
    'float side=A<1.1?.45:mix(.35,1.,smoothstep(-.6,.45,o.x+(A-1.6)*.3));',
    'vec3 c=mix(PA,BAND,step(.5,fract(v*.2))*.5*side);',
    'c=mix(c,EM,ln*(idx?.38:.18)*side);',
    'float RS=A<1.1?.35:1.;vec3 r=vec3(0.);float ra=0.;',
    'float x=rt(o.y,A);float r1=rd(o.y);float dd=abs(o.x-x)/sqrt(1.+r1*r1);',
    'float dash=step(.45,fract(o.y*14.+uT*.25));',
    'c=mix(c,EM,smoothstep(2.*px,0.,dd)*dash*.75*RS);',
    'for(int i=0;i<3;i++){float sy=.3-.3*float(i);vec2 sp=vec2(rt(sy,A),sy);float sd=length(o-sp);',
    ' c=mix(c,WH,smoothstep(.012,.009,sd)*RS);c=mix(c,EM,(smoothstep(.015,.012,sd)-smoothstep(.009,.007,sd))*RS);}',
    'float yd=.55-mod(uK,1.1);vec2 dp=vec2(rt(yd,A),yd);float pd=length(o-dp);',
    'c=mix(c,EM,exp(-pd*30.)*(.12+.2*uP)*RS);c=mix(c,EM,smoothstep(.009,.006,pd)*RS);',
    // снизу рисунок растворяется в фоне страницы
    'c=mix(PA,c,smoothstep(0.,.22,gl_FragCoord.y/uR.y));',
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
    var U = {}; ['uR', 'uT', 'uK', 'uH', 'uP', 'uM'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    el.prepend(cv);

    var t = 20, k = 0.35, hv = 0, ht = 0, pulse = 0, m = [9, 9], mt = [9, 9];
    function draw() {
      gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform1f(U.uT, t); gl.uniform1f(U.uK, k);
      gl.uniform1f(U.uH, hv); gl.uniform1f(U.uP, pulse); gl.uniform2f(U.uM, m[0], m[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // тонкие линии — полное разрешение экрана (но не выше 2x)
    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var w = Math.max(1, cv.clientWidth * dpr | 0), hh = Math.max(1, cv.clientHeight * dpr | 0);
      if (w === cv.width && hh === cv.height) return;
      cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh); draw();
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
      if (vis && !document.hidden) {
        hv += (ht - hv) * Math.min(1, dt * 2.5); pulse = Math.max(0, pulse - dt * 0.6);
        m[0] += (mt[0] - m[0]) * Math.min(1, dt * 2); m[1] += (mt[1] - m[1]) * Math.min(1, dt * 2);
        t += dt; k += dt * (0.05 + hv * 0.08 + pulse * 0.25);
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
