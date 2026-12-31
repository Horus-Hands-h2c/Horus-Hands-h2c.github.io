/* Language switcher: opens the five-language menu, marks the current
   language, closes on Escape or a click outside. #lang opens it on load,
   the same way #menu opens the phone menu, for screenshots and sharing. */
(function () {
  'use strict';

  function close(menu) {
    var btn = menu.querySelector('.langmenu__btn');
    var list = menu.querySelector('.langmenu__list');
    if (!btn || !list) return;
    list.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }

  function open(menu) {
    var btn = menu.querySelector('.langmenu__btn');
    var list = menu.querySelector('.langmenu__list');
    if (!btn || !list) return;
    list.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  }

  function init() {
    var menus = Array.prototype.slice.call(document.querySelectorAll('.langmenu'));
    if (!menus.length) return;

    menus.forEach(function (menu) {
      var btn = menu.querySelector('.langmenu__btn');
      if (!btn) return;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var list = menu.querySelector('.langmenu__list');
        if (list && list.hidden) open(menu); else close(menu);
      });
    });

    document.addEventListener('click', function (e) {
      menus.forEach(function (menu) {
        if (!menu.contains(e.target)) close(menu);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      menus.forEach(close);
    });

    if (location.hash === '#lang') open(menus[0]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
