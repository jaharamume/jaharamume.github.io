// Mobile menu: one nav list, toggled by the hamburger button
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('siteNav');
  if (!btn || !nav) return;
  var cur = nav.querySelector('[aria-current]');
  if (cur) btn.querySelector('.nav-current').textContent = cur.textContent;
  function set(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  }
  btn.addEventListener('click', function () { set(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  document.addEventListener('click', function (e) {
    if (!nav.contains(e.target) && !btn.contains(e.target)) set(false);
  });
})();
