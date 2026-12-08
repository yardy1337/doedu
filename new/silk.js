// «Жидкий шёлк» — общий фон всех страниц Доеду (главная, кабинет, направления, документы).
// Один WebGL-холст на всю страницу за содержимым. Свет и течение откликаются на курсор и главные кнопки.
// Шейдер написан с нуля; без WebGL или при «уменьшить движение» остаётся статичная картинка/CSS-фон.
(function () {
  if (window.__silk) return;
  window.__silk = true;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = matchMedia('(hover: none)').matches;

  var cv = document.createElement('canvas');
  cv.id = 'silk-bg';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none;display:block';
  var veil = document.createElement('div');
  veil.id = 'silk-veil';
  veil.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;background:#F6F0E4;opacity:0;transition:opacity .2s linear';
  document.body.prepend(veil);
  document.body.prepend(cv);

  var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { cv.style.background = 'radial-gradient(70% 60% at 20% 20%,#CFE3D4,transparent),radial-gradient(60% 60% at 85% 30%,#F2C98B,transparent),radial-gradient(60% 60% at 60% 90%,#E8B89A,transparent),#F6F0E4'; return; }

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;uniform vec2 uR;uniform float uT;uniform vec2 uM;uniform float uH;uniform float uP;uniform vec2 uB;',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}',
    'void main(){vec2 o=(gl_FragCoord.xy-.5*uR)/uR.y;vec2 p=o*.9+uM*.1;',
    'vec2 q=vec2(fbm(p+vec2(0.,uT*.05)),fbm(p+vec2(5.2,1.3)-uT*.045));',
    'vec2 r=vec2(fbm(p+3.4*q+vec2(1.7,9.2)+uT*.07),fbm(p+3.4*q+vec2(8.3,2.8)-uT*.06));',
    'float f=fbm(p+3.*r);',
    'vec3 SAND=vec3(.965,.941,.894),MINT=vec3(.81,.89,.83),SAGE=vec3(.61,.79,.71),GOLD=vec3(.95,.79,.55),PEACH=vec3(.91,.72,.60),CLAY=vec3(.76,.38,.18),EM=vec3(.06,.36,.31),CREAM=vec3(1.,.985,.95);',
    'vec3 c=SAND;',
    'c=mix(c,MINT,smoothstep(.25,.6,f)*.9);',
    'c=mix(c,SAGE,smoothstep(.42,.78,f)*.9);',
    'c=mix(c,GOLD,smoothstep(.5,.9,length(q))*.85);',
    'c=mix(c,PEACH,smoothstep(.55,1.,length(r)*f*1.5)*.85);',
    'c=mix(c,CLAY,smoothstep(.85,1.2,length(r)*f*1.6)*.35);',
    'c=mix(c,EM,smoothstep(.68,.95,f)*.45);',
    'float b=sin((f+length(q))*19.)*.5+.5;c=mix(c,CREAM,pow(b,8.)*.75*(.6+.4*f));',
    'c=mix(c,EM*.9+SAGE*.1,pow(1.-b,18.)*.12);',
    'c+=GOLD*exp(-length(o-uB)*3.)*(.10*uH+.35*uP);',
    'c=mix(c,CREAM,.08*uH);',
    'c+=(h(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.018;',
    'gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var pr = gl.createProgram();
  try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); } catch (e) { console.error(e); return; }
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['uR', 'uT', 'uM', 'uH', 'uP', 'uB'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  // половинное разрешение: шёлк мягкий, а видеокарте легче (на телефоне ещё ниже)
  var scale = touch ? 0.35 : 0.5;
  function size() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, innerWidth * dpr * scale | 0); cv.height = Math.max(1, innerHeight * dpr * scale | 0);
    gl.viewport(0, 0, cv.width, cv.height);
  }
  size(); addEventListener('resize', size);

  var t = Math.random() * 40, hv = 0, ht = 0, pulse = 0, m = [0, 0], mt = [0, 0], b = [0, -2];
  var toP = function (x, y) { return [(x - innerWidth / 2) / innerHeight, (innerHeight / 2 - y) / innerHeight]; };
  addEventListener('pointermove', function (e) { var p = toP(e.clientX, e.clientY); mt = [p[0] * 2, p[1] * 2]; }, { passive: true });
  var SEL = '.btn-dark,.cta,button[type=submit]';
  var hotEl = null;
  function aim(el) { var r = el.getBoundingClientRect(); b = toP(r.left + r.width / 2, r.top + r.height / 2); }
  document.addEventListener('pointerover', function (e) { var el = e.target.closest && e.target.closest(SEL); if (el) { hotEl = el; aim(el); ht = 1; } });
  document.addEventListener('pointerout', function (e) { var el = e.target.closest && e.target.closest(SEL); if (el && !el.contains(e.relatedTarget)) { hotEl = null; ht = 0; } });
  document.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest(SEL); if (el) { aim(el); pulse = 1; if (touch) { ht = 1; setTimeout(function () { ht = 0; }, 1500); } } });
  addEventListener('scroll', function () { if (hotEl) aim(hotEl); veil.style.opacity = Math.min(0.45, scrollY / 1400).toFixed(3); }, { passive: true });

  function draw() {
    gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform1f(U.uT, t); gl.uniform2f(U.uM, m[0], m[1]);
    gl.uniform1f(U.uH, hv); gl.uniform1f(U.uP, pulse); gl.uniform2f(U.uB, b[0], b[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (reduced) { draw(); addEventListener('resize', draw); return; }
  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!document.hidden) {
      hv += (ht - hv) * Math.min(1, dt * 2.5); pulse = Math.max(0, pulse - dt * 0.7);
      m[0] += (mt[0] - m[0]) * Math.min(1, dt * 1.5); m[1] += (mt[1] - m[1]) * Math.min(1, dt * 1.5);
      t += dt * (0.55 + hv * 1.6 + pulse * 1.8);
      draw();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
