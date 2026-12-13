/* Droplets of Love static site: behaviour the Divi theme JS used to provide. */
(function () {
  'use strict';

  // Base URL of wp-content/, worked out from this script's own location so it
  // is right on every page depth and on any host (custom domain or *.github.io).
  var script = document.currentScript;
  var wpContent = script ? new URL('../', script.src) : new URL('/wp-content/', location.href);

  function asset(path) {
    return new URL(path, wpContent).href;
  }

  // The live domain, written as absolute URLs inside inline styles by the copy.
  var SITE_ASSET = /^https?:\/\/(?:www\.)?dropletsoflove\.org\/wp-content\//i;

  /* 1. Absolute https://dropletsoflove.org/wp-content/... URLs -> this copy.
        Keeps parallax/section backgrounds working on a preview host too. */
  function localiseUrls() {
    document.querySelectorAll('[style*="dropletsoflove.org/wp-content/"]').forEach(function (el) {
      var bg = el.style.backgroundImage;
      var m = bg && bg.match(/url\(["']?([^"')]+)["']?\)/);
      if (m && SITE_ASSET.test(m[1])) {
        el.style.backgroundImage = 'url("' + asset(m[1].replace(SITE_ASSET, '')) + '")';
      }
    });
    document.querySelectorAll('img[src*="dropletsoflove.org/wp-content/"]').forEach(function (img) {
      var src = img.getAttribute('src');
      if (SITE_ASSET.test(src)) img.src = asset(src.replace(SITE_ASSET, ''));
    });
  }

  /* 2. Lazy-load leftovers: data-src / data-srcset / data-bg. Only relative
        (same-site) URLs are resolved; external hosts are never loaded. */
  // A relative path made only of plain URL path characters: no scheme, no
  // host, no quotes or brackets. Anything else is left alone.
  var SAFE_PATH = /^(?!\/\/)[A-Za-z0-9_\-.\/%~]+$/;
  function safePath(value) {
    var v = (value || '').trim();
    return SAFE_PATH.test(v) ? v.replace(/[^A-Za-z0-9_\-.\/%~]/g, '') : '';
  }
  function resolveLazy() {
    document.querySelectorAll('img[data-src], img[data-srcset], source[data-srcset]').forEach(function (el) {
      var src = safePath(el.getAttribute('data-src'));
      var current = el.getAttribute('src');
      if (src && (!current || /^data:/.test(current))) {
        el.setAttribute('src', src);
      }
      var parts = (el.getAttribute('data-srcset') || '').split(',').map(function (item) {
        var bits = item.trim().split(/\s+/);
        var path = safePath(bits[0]);
        var size = /^\d+(?:\.\d+)?[wx]$/.test(bits[1] || '') ? bits[1] : '';
        return path ? path + (size ? ' ' + size : '') : '';
      });
      if (parts.length && parts.every(Boolean)) el.setAttribute('srcset', parts.join(', '));
      el.classList.remove('lazyload');
      el.classList.add('lazyloaded');
    });
    document.querySelectorAll('[data-bg], [data-bg-image]').forEach(function (el) {
      var url = safePath(el.getAttribute('data-bg') || el.getAttribute('data-bg-image'));
      if (url && !el.style.backgroundImage) {
        el.style.backgroundImage = 'url("' + url + '")';
      }
    });
  }

  /* 3. Header logo: the copy kept the logo link but dropped its <img>, which
        left an empty gap in the middle of the split menu. */
  function restoreLogo() {
    var src = asset('uploads/2025/08/03ee1853-d61d-41ef-a60b-b6b708dd78fb-300x274.png');
    document.querySelectorAll('#main-header .logo_container > a').forEach(function (a) {
      if (a.querySelector('img')) return;
      var img = document.createElement('img');
      img.src = src;
      img.alt = 'Droplets of Love';
      img.id = 'logo';
      img.className = 'ffc-logo';
      img.width = 300;
      img.height = 274;
      img.setAttribute('data-height-percentage', '54');
      a.appendChild(img);
      if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', 'Droplets of Love home');
    });
  }

  /* 4. Divi "image" modules that only hold the builder's grey placeholder. */
  function hidePlaceholders() {
    document.querySelectorAll('.et_pb_image img[src^="data:image/"]').forEach(function (img) {
      var mod = img.closest('.et_pb_image');
      if (mod) mod.classList.add('ffc-placeholder');
    });
    // A column that held nothing but a placeholder becomes an empty grey
    // block (FAQ hero); drop it so the other column takes the row.
    document.querySelectorAll('#main-content .et_pb_column').forEach(function (col) {
      var mods = col.querySelectorAll('.et_pb_module');
      if (!mods.length) return;
      for (var i = 0; i < mods.length; i++) {
        if (!mods[i].classList.contains('ffc-placeholder') && !mods[i].closest('.ffc-placeholder')) return;
      }
      col.classList.add('ffc-empty-column');
    });
  }

  /* 5. Mobile menu toggle, in case Divi's own handler is missing. */
  function mobileMenu() {
    var bar = document.querySelector('#et_mobile_nav_menu .mobile_nav');
    if (!bar) return;
    setTimeout(function () {
      if (bar.querySelector('.et_mobile_menu')) return; // Divi built it already
      var src = document.querySelector('#top-menu');
      if (!src) return;
      var menu = src.cloneNode(true);
      menu.removeAttribute('id');
      menu.className = 'et_mobile_menu';
      menu.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
      menu.style.display = 'none';
      bar.appendChild(menu);
      bar.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        var open = bar.classList.toggle('opened');
        bar.classList.toggle('closed', !open);
        menu.style.display = open ? 'block' : 'none';
      });
    }, 0);
  }

  /* 6. Display headings: the copy carries phone-size settings such as a 0px
        line-height or -4px letter-spacing on 20px type, which make lines and
        letters overlap, and 80-90px words that do not fit a phone screen. */
  var TYPE_SEL = '#main-content h1, #main-content h2, #main-content h3, #main-content h4, ' +
    '#main-content .et_pb_text_inner > p';
  var touched = [];

  function resetType() {
    touched.forEach(function (el) {
      el.style.removeProperty('font-size');
      el.style.removeProperty('line-height');
      el.style.removeProperty('letter-spacing');
    });
    touched = [];
  }

  function fixType() {
    resetType();
    document.querySelectorAll(TYPE_SEL).forEach(function (el) {
      if (!el.offsetParent) return;
      var cs = getComputedStyle(el);
      var size = parseFloat(cs.fontSize);
      if (!size) return;
      var changed = false;

      var lh = parseFloat(cs.lineHeight); // NaN for "normal"
      if (!isNaN(lh) && lh < size * 0.9) {
        el.style.setProperty('line-height', '1.15', 'important');
        changed = true;
      }
      var ls = parseFloat(cs.letterSpacing); // NaN for "normal"
      if (!isNaN(ls) && ls < -0.05 * size) {
        el.style.setProperty('letter-spacing', (-0.02 * size).toFixed(2) + 'px', 'important');
        changed = true;
      }

      // Shrink big type until its longest word fits the column.
      if (size >= 24 && el.clientWidth > 0) {
        var oldWrap = el.style.overflowWrap;
        var oldBreak = el.style.wordBreak;
        el.style.overflowWrap = 'normal';
        el.style.wordBreak = 'normal';
        var min = Math.max(18, size * 0.4);
        var s = size;
        var guard = 0;
        while (el.scrollWidth > el.clientWidth + 1 && s > min && guard++ < 40) {
          s = Math.max(min, s * 0.92);
          el.style.setProperty('font-size', s.toFixed(1) + 'px', 'important');
          if (!isNaN(lh) && lh >= size * 0.9) {
            el.style.setProperty('line-height', Math.max(1.05, lh / size).toFixed(2), 'important');
          }
          changed = true;
        }
        el.style.overflowWrap = oldWrap;
        el.style.wordBreak = oldBreak;
      }
      if (changed) touched.push(el);
    });
  }

  /* 7. GiveWP widgets that needed the WordPress backend render nothing (a
        blank page) or an endless loading skeleton. Show a short note and a
        way forward instead. */
  function pageUrl(path) {
    // wpContent is <site root>/wp-content/
    return new URL('../' + path, wpContent).href;
  }
  function fallbackPanel(title, text) {
    var box = document.createElement('div');
    box.className = 'ffc-fallback';
    var h = document.createElement('h2');
    h.textContent = title;
    var p = document.createElement('p');
    p.textContent = text;
    var a = document.createElement('a');
    a.className = 'ffc-fallback-button';
    a.href = pageUrl('donate/index.html');
    a.textContent = 'Go to the Donate page';
    box.appendChild(h);
    box.appendChild(p);
    box.appendChild(a);
    return box;
  }
  function giveFallbacks() {
    var receipt = document.getElementById('give-receipt');
    if (receipt && receipt.querySelector('.placeholder-container-animation')) {
      receipt.textContent = '';
      receipt.appendChild(fallbackPanel(
        'Thank you for your support',
        'If you just made a gift, thank you! For a copy of your receipt or any ' +
          'question about a donation, email info@dropletsoflove.org.'
      ));
    }
    document.querySelectorAll('[data-givewp-campaign-grid]').forEach(function (grid) {
      if (grid.textContent.trim() || grid.querySelector('img, iframe, a')) return;
      grid.textContent = '';
      grid.appendChild(fallbackPanel(
        'Support our campaigns',
        'Every gift helps Droplets of Love bring health resources and joy to ' +
          'communities in Sacramento and Latin America.'
      ));
    });
    document.querySelectorAll('.root-data-givewp-embed').forEach(function (embed) {
      if (embed.hasAttribute('data-ffc-fallback')) return;
      if (embed.textContent.trim() || embed.querySelector('iframe, img, a')) return;
      embed.setAttribute('data-ffc-fallback', '');
      var panel = fallbackPanel(
        'Fundraising Campaign',
        'Every gift helps Droplets of Love bring health resources and joy to ' +
          'communities in Sacramento and Latin America.'
      );
      embed.parentNode.insertBefore(panel, embed);
    });
  }

  /* 8. Form hints written by mailto-forms.js inherit dark text even when the
        form sits on a dark panel (contact newsletter). Flip them to light. */
  function luminance(rgb) {
    var c = rgb.match(/[\d.]+/g);
    if (!c) return 1;
    var v = c.slice(0, 3).map(function (x) {
      x = x / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function backgroundOf(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
      var bg = getComputedStyle(n).backgroundColor;
      var a = bg.match(/[\d.]+/g);
      if (a && (a.length < 4 || parseFloat(a[3]) > 0.5)) return bg;
    }
    return 'rgb(255, 255, 255)';
  }
  function noteContrast() {
    document.querySelectorAll('.ffc-mailto-note').forEach(function (note) {
      if (note.classList.contains('ffc-on-dark')) return;
      var bgL = luminance(backgroundOf(note));
      var fgL = luminance(getComputedStyle(note).color);
      if (bgL < 0.2 && fgL < 0.4) note.classList.add('ffc-on-dark');
    });
  }

  function run() {
    localiseUrls();
    resolveLazy();
    restoreLogo();
    hidePlaceholders();
    mobileMenu();
    giveFallbacks();
    noteContrast();
    fixType();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
  // Web fonts change text width; re-measure once they are in, and on resize.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fixType);
  window.addEventListener('load', function () {
    fixType();
    // GiveWP's own scripts may render an empty shell after us; check again.
    setTimeout(giveFallbacks, 800);
  });
  var t;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(fixType, 150);
  });
})();
