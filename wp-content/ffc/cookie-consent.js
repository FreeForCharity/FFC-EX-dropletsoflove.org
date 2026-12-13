/* Droplets of Love static site: cookie consent banner and consent-gated YouTube embeds.
 *
 * The site sets no tracking cookies of its own. The only optional cookies come
 * from embedded YouTube videos, so "accepted" means those videos may load.
 * The choice is kept in localStorage and can be changed from the footer's
 * "Cookie Settings" button.
 */
(function () {
  'use strict';

  var KEY = 'dol-cookie-consent';
  var EMBED_RE = /^https:\/\/www\.youtube-nocookie\.com\/embed\/([A-Za-z0-9_-]{6,20})(?:[?#]|$)/;

  // Policy pages sit at the site root; this script is at wp-content/ffc/.
  var script = document.currentScript;
  var base = script && script.src ? script.src : window.location.href;
  function sitePath(path) {
    return new URL('../../' + path, base).href;
  }

  function readConsent() {
    try {
      var v = window.localStorage.getItem(KEY);
      return v === 'accepted' || v === 'declined' ? v : null;
    } catch (e) {
      return null;
    }
  }

  var consent = readConsent();
  var banner = null;

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, attrs[k]);
      });
    }
    if (text) node.textContent = text;
    return node;
  }

  // Remember each frame's placeholder directly: other scripts may re-wrap the
  // iframe after the placeholder is inserted, so DOM position is not reliable.
  var holders = [];
  function holderFor(frame) {
    for (var i = 0; i < holders.length; i++) if (holders[i].frame === frame) return holders[i].holder;
    return null;
  }
  function setHolder(frame, holder) {
    holders = holders.filter(function (h) {
      return h.frame !== frame;
    });
    if (holder) holders.push({ frame: frame, holder: holder });
  }

  function applyVideos() {
    var frames = document.querySelectorAll('iframe[data-ffc-consent-src]');
    Array.prototype.forEach.call(frames, function (frame) {
      var m = EMBED_RE.exec(frame.getAttribute('data-ffc-consent-src') || '');
      if (!m) return;
      var id = m[1];
      var holder = holderFor(frame);

      if (consent === 'accepted') {
        if (holder) {
          holder.parentNode.removeChild(holder);
          setHolder(frame, null);
        }
        frame.hidden = false;
        if (!frame.getAttribute('src')) {
          frame.setAttribute('src', 'https://www.youtube-nocookie.com/embed/' + id);
        }
        return;
      }

      frame.removeAttribute('src');
      frame.hidden = true;
      if (holder) return;
      holder = el('div', { class: 'ffc-video-consent' });
      holder.appendChild(el('p', null, 'This video is hosted on YouTube, which may set cookies.'));
      var actions = el('div', { class: 'ffc-video-actions' });
      var settings = el('button', { type: 'button', class: 'ffc-btn ffc-btn-secondary' }, 'Cookie settings');
      settings.addEventListener('click', openBanner);
      actions.appendChild(settings);
      actions.appendChild(
        el(
          'a',
          {
            class: 'ffc-btn',
            href: 'https://www.youtube.com/watch?v=' + id,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          'Watch on YouTube'
        )
      );
      holder.appendChild(actions);
      frame.parentNode.insertBefore(holder, frame);
      setHolder(frame, holder);
    });
  }

  function choose(v) {
    consent = v;
    try {
      window.localStorage.setItem(KEY, v);
    } catch (e) {
      // storage blocked: the choice still applies to this page view
    }
    if (banner) banner.hidden = true;
    applyVideos();
  }

  function buildBanner() {
    banner = el('div', {
      id: 'ffc-cookie-consent',
      role: 'dialog',
      'aria-live': 'polite',
      'aria-label': 'Cookie consent',
    });
    var inner = el('div', { class: 'ffc-cookie-inner' });
    var p = el('p');
    p.appendChild(
      document.createTextNode(
        'We use only the cookies this site needs to work. Embedded YouTube videos can set ' +
          'cookies from YouTube, so they load only if you accept. Read our '
      )
    );
    p.appendChild(el('a', { href: sitePath('cookie-policy/index.html') }, 'Cookie Policy'));
    p.appendChild(document.createTextNode(' and '));
    p.appendChild(el('a', { href: sitePath('privacy-policy/index.html') }, 'Privacy Policy'));
    p.appendChild(document.createTextNode('.'));
    inner.appendChild(p);

    var actions = el('div', { class: 'ffc-cookie-actions' });
    var decline = el('button', { type: 'button', class: 'ffc-btn ffc-btn-secondary' }, 'Decline');
    var accept = el('button', { type: 'button', class: 'ffc-btn ffc-btn-primary' }, 'Accept');
    decline.addEventListener('click', function () {
      choose('declined');
    });
    accept.addEventListener('click', function () {
      choose('accepted');
    });
    actions.appendChild(decline);
    actions.appendChild(accept);
    inner.appendChild(actions);
    banner.appendChild(inner);
    banner.hidden = true;
    document.body.appendChild(banner);
  }

  function openBanner() {
    if (!banner) buildBanner();
    banner.hidden = false;
  }

  function init() {
    buildBanner();
    if (consent === null) banner.hidden = false;
    Array.prototype.forEach.call(document.querySelectorAll('.ffc-cookie-settings'), function (b) {
      b.addEventListener('click', openBanner);
    });
    applyVideos();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
