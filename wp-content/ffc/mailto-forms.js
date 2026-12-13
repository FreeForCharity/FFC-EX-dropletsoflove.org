/*
 * FFC static-site forms: each <form class="ffc-mailto-form"> sends its answers
 * as an email to the charity (data-to) by opening the visitor's email app with
 * the subject and a "Label: value" body already filled in. No server and no
 * third-party form service: the static copy cannot run WordPress form plugins.
 */
(function () {
  'use strict';

  function labelFor(form, field) {
    if (field.id) {
      var lab = form.querySelector('label[for="' + field.id + '"]');
      if (lab) return lab.textContent.replace(/\s*\*\s*$/, '').trim();
    }
    return field.name;
  }

  function onSubmit(event) {
    var form = event.target;
    event.preventDefault();
    if (typeof form.reportValidity === 'function' && !form.reportValidity()) return;

    var lines = [];
    var fields = form.querySelectorAll('input, select, textarea');
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (!f.name || f.type === 'submit' || f.type === 'hidden') continue;
      var value = (f.value || '').trim();
      if (!value) continue;
      lines.push(labelFor(form, f) + ': ' + value);
    }

    var to = form.getAttribute('data-to') || '';
    // Only a plain address may reach the mailto: URL (no scheme, query or markup).
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(to)) return;
    var subject = form.getAttribute('data-subject') || 'Website form';
    var href =
      'mailto:' + encodeURIComponent(to).replace('%40', '@') +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n') + '\n\n(Sent from the form at ' + location.href + ')');

    var note = form.querySelector('.ffc-mailto-note');
    if (note) {
      note.hidden = false;
    }
    window.location.href = href;
  }

  function init() {
    var forms = document.querySelectorAll('form.ffc-mailto-form');
    for (var i = 0; i < forms.length; i++) {
      forms[i].addEventListener('submit', onSubmit);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
