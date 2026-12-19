/* ===================================================================
   Client ID Verification Form - design helpers
   taxbne.com.au  /forms/client-id-verification-form  (EN, ES, PT)
   -------------------------------------------------------------------
   Works with cidv-form-design.css (Inside <head>). This script:
   1. Names the four steps in the step tracker and marks the current one
      for screen readers (aria-current="step").
   2. Tones down "(required)" in labels so the field name leads.
   3. Accessibility: points every label at its field, gives the
      placeholder-only fields an accessible name, and adds autocomplete /
      inputmode hints so phones offer the right keyboard and autofill.
   4. Makes the bank disclaimer box keyboard-scrollable.
   5. Adds a caption under the selfie example photo.
   6. Fixes English typos ("self holding you passport", "Verificartion",
      "Australia Capital Territory").
   7. Translates the English left on the Spanish and Portuguese pages
      (visa status step, passport label).
   8. Next / Submit stay clickable (see the CSS): before the click reaches
      cidv-residency-logic.js, entries in the wrong format (e.g. an email
      without @) are caught and named. The residency script's messages
      are translated on the Spanish and Portuguese pages.

   Loaded via a commit-pinned jsDelivr <script> tag in the page's
   Custom code (Before </body>).
   ==================================================================== */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var TEXT = {
    en: {
      steps: ['Residency', 'Your details', 'Bank details', 'Identification'],
      stepOf: 'Step {n} of {t}: {s}',
      done: 'completed',
      disclaimer: 'Bank details disclaimer',
      example: 'Example: hold your passport open next to your face, with the photo page facing the camera.',
      first: 'First name', last: 'Last name', email: 'Email', phone: 'Phone number',
      unit: 'Unit or house number', street: 'Street address', city: 'City', postcode: 'Postcode',
      format: 'Please check the format of: ', missing: 'Please complete: ',
      uploading: 'Your file is still uploading or failed to upload (max 10MB). Please wait or choose it again: '
    },
    es: {
      steps: ['Residencia', 'Tus datos', 'Datos bancarios', 'Identificación'],
      stepOf: 'Paso {n} de {t}: {s}',
      done: 'completado',
      disclaimer: 'Aviso sobre los datos bancarios',
      example: 'Ejemplo: sostén tu pasaporte abierto junto a tu cara, con la página de la foto hacia la cámara.',
      first: 'Nombre', last: 'Apellido', email: 'Correo electrónico', phone: 'Teléfono',
      unit: 'Unidad o número de casa', street: 'Dirección', city: 'Ciudad', postcode: 'Código postal',
      format: 'Revisa el formato de: ', missing: 'Completa este campo: ',
      uploading: 'Tu archivo aún se está subiendo o no se pudo subir (máx. 10 MB). Espera o vuelve a elegirlo: '
    },
    pt: {
      steps: ['Residência', 'Seus dados', 'Dados bancários', 'Identificação'],
      stepOf: 'Etapa {n} de {t}: {s}',
      done: 'concluída',
      disclaimer: 'Aviso sobre os dados bancários',
      example: 'Exemplo: segure o passaporte aberto ao lado do rosto, com a página da foto virada para a câmera.',
      first: 'Nome', last: 'Sobrenome', email: 'E-mail', phone: 'Telefone',
      unit: 'Unidade ou número da casa', street: 'Endereço', city: 'Cidade', postcode: 'Código postal',
      format: 'Verifique o formato de: ', missing: 'Preencha este campo: ',
      uploading: 'Seu arquivo ainda está sendo enviado ou não pôde ser enviado (máx. 10 MB). Aguarde ou escolha-o novamente: '
    }
  };
  if (!TEXT[LANG]) LANG = 'en';
  var T = TEXT[LANG];

  var REQ = /\s*\((required|obligatorio|obligatoria|obrigatório|obrigatória)\)\s*$/i;

  // English text that is still untranslated on the Spanish and Portuguese
  // pages: the visa status step (added after the translations) and the
  // passport label, which cidv-residency-logic.js writes in English.
  var LOCAL = {
    es: {
      'Select Your Visa Status': 'Selecciona tu situación migratoria',
      'Temporary resident (visa holder)': 'Residente temporal (con visa)',
      'Permanent resident or Australian citizen': 'Residente permanente o ciudadano australiano',
      'Upload a copy of your passport (required)': 'Sube una copia de tu pasaporte (obligatorio)',
      "Upload your passport or Australian driver's licence / proof of age (required)": 'Sube tu pasaporte o tu licencia de conducir australiana / prueba de edad (obligatorio)'
    },
    pt: {
      'Select Your Visa Status': 'Selecione sua situação migratória',
      'Temporary resident (visa holder)': 'Residente temporário (com visto)',
      'Permanent resident or Australian citizen': 'Residente permanente ou cidadão australiano',
      'Upload a copy of your passport (required)': 'Envie uma cópia do seu passaporte (obrigatório)',
      "Upload your passport or Australian driver's licence / proof of age (required)": 'Envie seu passaporte ou sua carteira de motorista australiana / comprovante de idade (obrigatório)'
    }
  };

  function localise(el) {
    var map = LOCAL[LANG];
    if (!map || !el) return;
    var t = el.textContent.replace(/\s+/g, ' ').trim();
    if (map[t]) el.textContent = map[t];
  }

  function byId(id) { return document.getElementById(id); }

  // ---------------------------------------------------------- 1. Step tracker
  function stepTracker() {
    // The multi-step library builds the four items by copying one, so the
    // items are looked up afresh on every change, whatever the tag order.
    var outer = document.querySelector('.form_component [data-form="progress"], .form_component .progress-outer');
    if (!outer) return;
    outer.setAttribute('role', 'list');

    function update() {
      var bars = outer.querySelectorAll('.progress-indicator');
      var total = bars.length;
      var last = -1;
      for (var i = 0; i < total; i++) if (bars[i].classList.contains('current')) last = i;
      for (var j = 0; j < total; j++) {
        var name = T.steps[j] || '';
        var label = T.stepOf.replace('{n}', j + 1).replace('{t}', total).replace('{s}', name);
        if (j < last) label += ' (' + T.done + ')';
        if (bars[j].getAttribute('role') !== 'listitem') bars[j].setAttribute('role', 'listitem');
        if (bars[j].getAttribute('data-label') !== name) bars[j].setAttribute('data-label', name);
        if (bars[j].getAttribute('aria-label') !== label) bars[j].setAttribute('aria-label', label);
        if (j === last) {
          if (bars[j].getAttribute('aria-current') !== 'step') bars[j].setAttribute('aria-current', 'step');
        } else if (bars[j].hasAttribute('aria-current')) {
          bars[j].removeAttribute('aria-current');
        }
      }
    }

    update();
    // "current" moves as people go back and forth; items may be added late.
    new MutationObserver(update).observe(outer, { childList: true, attributes: true, subtree: true, attributeFilter: ['class'] });
  }

  // ---------------------------------------------------------- 2. "(required)"
  function markRequired(label) {
    if (label.querySelector('.cidv-req')) return;
    var node = label.lastChild;
    if (!node || node.nodeType !== 3) return;
    var m = node.nodeValue.match(REQ);
    if (!m) return;
    node.nodeValue = node.nodeValue.slice(0, m.index) + ' ';
    var span = document.createElement('span');
    span.className = 'cidv-req';
    span.textContent = m[0].trim();
    label.appendChild(span);
  }

  function requiredLabels(form) {
    var labels = form.querySelectorAll('.form_label');
    var obs = new MutationObserver(function (records) {
      records.forEach(function (r) {
        var el = r.target.nodeType === 1 ? r.target : r.target.parentNode;
        var lb = el && el.closest ? el.closest('.form_label') : null;
        if (lb) { localise(lb); markRequired(lb); }
      });
    });
    for (var i = 0; i < labels.length; i++) {
      localise(labels[i]);
      markRequired(labels[i]);
      // cidv-residency-logic.js rewrites the passport label's text.
      obs.observe(labels[i], { childList: true, characterData: true, subtree: true });
    }
  }

  // ---------------------------------------------------------- 3. Accessibility
  function attrs(el, map) {
    if (!el) return;
    for (var k in map) if (map.hasOwnProperty(k) && !el.hasAttribute(k)) el.setAttribute(k, map[k]);
  }

  function labelFor(label, el) {
    if (!label || !el) return;
    if (!el.id) return;
    label.setAttribute('for', el.id);
  }

  function accessibility(form) {
    // Placeholder-only fields inside the grouped boxes get a real name.
    attrs(byId('First-Name'), { 'aria-label': T.first, autocomplete: 'given-name' });
    attrs(byId('Last-name'), { 'aria-label': T.last, autocomplete: 'family-name' });
    attrs(byId('email'), { 'aria-label': T.email, autocomplete: 'email', inputmode: 'email' });
    attrs(byId('phone'), { 'aria-label': T.phone, autocomplete: 'tel' });
    attrs(byId('Unit-House'), { 'aria-label': T.unit, autocomplete: 'address-line2' });
    attrs(byId('Street'), { 'aria-label': T.street });
    attrs(byId('City'), { 'aria-label': T.city, autocomplete: 'address-level2' });
    attrs(byId('Postcode'), { 'aria-label': T.postcode, autocomplete: 'postal-code' });
    attrs(byId('TFN'), { inputmode: 'numeric', autocomplete: 'off' });
    attrs(byId('BSB'), { inputmode: 'numeric', autocomplete: 'off' });
    attrs(byId('Account-number'), { inputmode: 'numeric', autocomplete: 'off' });
    attrs(byId('Bank-Account-Name'), { autocomplete: 'name' });

    // Group labels point at the first field of their group.
    var groups = form.querySelectorAll('.form_field-wrapper > .form_label');
    for (var i = 0; i < groups.length; i++) {
      var wrap = groups[i].parentNode;
      var TEXTUAL = 'input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]):not([type="file"]), select';
      var field = wrap.querySelector(TEXTUAL);
      if (!field && !wrap.querySelector('input')) {
        var next = wrap.nextElementSibling;
        field = next && (next.querySelector('#cidv-country') || next.querySelector(TEXTUAL));
      }
      if (field && field.id) labelFor(groups[i], field);
    }

    // Radio groups get a group name instead of a label pointing at "Yes".
    var bankWrap = form.querySelector('.f-form-radio-wrapper-2');
    var bankQ = bankWrap && bankWrap.previousElementSibling;
    if (bankWrap && bankQ && bankQ.classList.contains('f-txt-field-label-3')) {
      bankQ.id = bankQ.id || 'cidv-bank-question';
      bankQ.removeAttribute('for');
      bankWrap.setAttribute('role', 'radiogroup');
      bankWrap.setAttribute('aria-labelledby', bankQ.id);
    }
    var visaGrid = byId('cidv-vs-grid');
    var visaTitle = form.querySelector('#cidv-visa-step .form_label.tittle');
    if (visaGrid && visaTitle) {
      visaTitle.id = visaTitle.id || 'cidv-visa-question';
      visaTitle.removeAttribute('for');
      visaGrid.setAttribute('role', 'radiogroup');
      visaGrid.setAttribute('aria-labelledby', visaTitle.id);
    }

    // Date fields have no id: give them one so their labels work.
    var dateIds = { 'Date of birth': 'cidv-dob', 'Date of arrival in Australia': 'cidv-arrival', 'Date of departure from Australia (expected)': 'cidv-departure' };
    var dates = form.querySelectorAll('input[type="date"]');
    for (var d = 0; d < dates.length; d++) {
      var el = dates[d];
      if (!el.id) el.id = dateIds[el.getAttribute('data-name')] || ('cidv-date-' + d);
      var block = el.closest('.dates');
      labelFor(block && block.querySelector('.form_label'), el);
      if (el.id === 'cidv-dob') attrs(el, { autocomplete: 'bday' });
    }

    // Labels inside label/upload blocks.
    var blocks = form.querySelectorAll('.dates');
    for (var b = 0; b < blocks.length; b++) {
      var lb = blocks[b].querySelector('.form_label');
      var input = blocks[b].querySelector('input:not([type="hidden"]), select');
      if (lb && input && input.id) labelFor(lb, input);
    }

    // The passport note is guidance, not a label for another field.
    var note = byId('cidv-passport-note');
    if (note) note.removeAttribute('for');

    // Drop any label that still points at a field that doesn't exist.
    var all = form.querySelectorAll('label[for]');
    for (var a = 0; a < all.length; a++) {
      var target = all[a].getAttribute('for');
      if (target && !byId(target)) all[a].removeAttribute('for');
    }
  }

  // ---------------------------------------------------------- 4/5. Disclaimer, caption
  function extras(form) {
    var box = form.querySelector('.f-steps-input-3-copy');
    if (box) {
      box.setAttribute('tabindex', '0');
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', T.disclaimer);
      var inner = box.querySelector('label');
      if (inner) inner.removeAttribute('for');
    }
    var img = form.querySelector('.image-form');
    if (img && !form.querySelector('.cidv-example-caption')) {
      img.setAttribute('alt', T.example);
      var cap = document.createElement('p');
      cap.className = 'cidv-example-caption';
      cap.setAttribute('aria-hidden', 'true');
      cap.textContent = T.example;
      img.parentNode.insertBefore(cap, img.nextSibling);
    }
  }

  // ---------------------------------------------------------- 6. Typos
  function fixText(form) {
    var cards = form.querySelectorAll('#cidv-vs-grid .w-form-label, #cidv-visa-step .form_label');
    for (var c = 0; c < cards.length; c++) localise(cards[c]);
    var opts = form.querySelectorAll('option');
    for (var i = 0; i < opts.length; i++) {
      if (opts[i].textContent === 'Australia Capital Territory') opts[i].textContent = 'Australian Capital Territory';
    }
    if (LANG !== 'en') return;
    var swaps = [
      ['Select Your Visa Status', 'Select your visa status'],
      ['Upload a self holding you passport (required)', 'Upload a selfie holding your passport (required)'],
      ['Date of departure of Australia (expected) (required)', 'Expected date of departure from Australia (required)'],
      ['Account Name (required)', 'Account name (required)'],
      ['Account Number (required)', 'Account number (required)'],
      ['Date of Birth (required)', 'Date of birth (required)'],
      ['Do you have an Australian Bank Account?', 'Do you have an Australian bank account?']
    ];
    var labels = form.querySelectorAll('label, .form_label');
    for (var l = 0; l < labels.length; l++) {
      var t = labels[l].textContent.replace(/\s+/g, ' ').trim();
      for (var s = 0; s < swaps.length; s++) {
        if (t === swaps[s][0] && labels[l].children.length === 0) { labels[l].textContent = swaps[s][1]; break; }
      }
    }
    var done = document.querySelector('.form_component .w-form-done div');
    if (done && /Verificartion/.test(done.textContent)) {
      done.textContent = 'Thank you. Your ID verification has been received. We will be in touch if we need anything else.';
    }
  }

  // ---------------------------------------------------------- 7. Errors
  function errorBox(form) {
    var box = byId('cidv-error');
    if (!box) {
      // Same id and spot cidv-residency-logic.js uses, so it reuses this box.
      box = document.createElement('div');
      box.id = 'cidv-error';
      box.setAttribute('role', 'alert');
      var nav = form.querySelector('[data-form="next-btn"]');
      (nav && nav.parentNode ? nav.parentNode : form).insertBefore(box, nav || null);
    }
    return box;
  }

  function fieldName(el) {
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    var lb = el.id ? form_.querySelector('label[for="' + el.id + '"]') : null;
    var txt = lb ? lb.textContent : (el.getAttribute('data-name') || el.name || '');
    return txt.replace(REQ, '').trim();
  }
  var form_ = null;

  function currentStep(form) {
    var steps = form.querySelectorAll('[data-form="step"]');
    for (var i = 0; i < steps.length; i++) {
      if (getComputedStyle(steps[i]).display !== 'none') return steps[i];
    }
    return null;
  }

  // Filled in, but not in a valid format (empty fields are left to the
  // residency script, which already reports them).
  function firstBadFormat(scope) {
    var els = scope.querySelectorAll('input, select, textarea');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.disabled || /^(radio|checkbox|file|hidden|submit)$/.test(el.type)) continue;
      if (!el.getClientRects().length) continue;
      if (!String(el.value).trim() || !el.validity || el.validity.valid) continue;
      if (el.validity.valueMissing) continue;
      return el;
    }
    return null;
  }

  // Outline the field an error message names, until it is edited.
  function markInvalid(el) {
    if (!el || el.getAttribute('aria-invalid') === 'true') return;
    el.setAttribute('aria-invalid', 'true');
    var box = byId('cidv-error');
    if (box) el.setAttribute('aria-describedby', 'cidv-error');
    function clear() {
      el.removeAttribute('aria-invalid');
      if (el.getAttribute('aria-describedby') === 'cidv-error') el.removeAttribute('aria-describedby');
      el.removeEventListener('input', clear);
      el.removeEventListener('change', clear);
    }
    el.addEventListener('input', clear);
    el.addEventListener('change', clear);
  }

  function errors(form) {
    form_ = form;
    // cidv-residency-logic.js focuses the empty field it reports: mark it.
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-form="next-btn"], [data-form="submit-btn"]') : null;
      if (!t || !form.contains(t)) return;
      setTimeout(function () {
        var box = byId('cidv-error');
        var el = document.activeElement;
        if (box && box.style.display !== 'none' && el && form.contains(el) && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) markInvalid(el);
      }, 0);
    });
    if (!window.__cidvFormatGuard) {
      window.__cidvFormatGuard = true;
      // Window capture runs before the residency script's document capture.
      window.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('[data-form="next-btn"], [data-form="submit-btn"]') : null;
        if (!t || !form.contains(t)) return;
        var scope = t.getAttribute('data-form') === 'submit-btn' ? form : currentStep(form);
        var bad = scope && firstBadFormat(scope);
        if (!bad) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        var box = errorBox(form);
        box.textContent = T.format + fieldName(bad);
        box.style.display = '';
        markInvalid(bad);
        try { bad.focus(); } catch (err) { /* ignore */ }
      }, true);
    }

    if (LANG === 'en') return;
    // Translate the residency script's English messages as they appear.
    var EN_MISSING = 'Please complete: ';
    var EN_UPLOADING = 'Your file is still uploading or failed to upload (max 10MB). Please wait or choose it again: ';
    function translate(box) {
      var t = box.textContent;
      if (t.indexOf(EN_UPLOADING) === 0) box.textContent = T.uploading + t.slice(EN_UPLOADING.length);
      else if (t.indexOf(EN_MISSING) === 0) box.textContent = T.missing + t.slice(EN_MISSING.length);
    }
    new MutationObserver(function () {
      var box = byId('cidv-error');
      if (box) translate(box);
    }).observe(form, { childList: true, characterData: true, subtree: true });
  }

  function init() {
    var form = byId('wf-form-ID-Verification');
    if (!form || form.getAttribute('data-cidv-design') === '1') return;
    form.setAttribute('data-cidv-design', '1');
    fixText(form);
    stepTracker();
    accessibility(form);
    extras(form);
    requiredLabels(form);
    errors(form);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
