// Тема сайта: светлая по умолчанию, тёмная — по кнопке [data-theme-toggle]. Выбор запоминается.
// Подключается в <head> без defer, чтобы страница сразу открывалась в нужной теме.
(function () {
  var d = document.documentElement, K = 'doedu-theme';
  function saved() { try { return localStorage.getItem(K); } catch (e) { return null; } }
  function apply(t) {
    d.classList.toggle('dark', t === 'dark');
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', t === 'dark' ? '#0B1326' : '#F7F5EF');
  }
  apply(saved() === 'dark' ? 'dark' : 'light');
  window.doeduTheme = function (t) {
    apply(t);
    try { localStorage.setItem(K, t); } catch (e) {}
    dispatchEvent(new CustomEvent('doedu-theme', { detail: t }));
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-toggle]');
    if (b) window.doeduTheme(d.classList.contains('dark') ? 'light' : 'dark');
  });
})();
