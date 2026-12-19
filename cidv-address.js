/* ===================================================================
   Client ID Verification Form - address (Australia + overseas)
   taxbne.com.au  /forms/client-id-verification-form  (EN, ES, PT)
   -------------------------------------------------------------------
   Replaces Memberscript #48 (both the head code and the body code).

   1. Adds a Country selector (default Australia) above the address.
   2. Australia -> State dropdown (required) and Postcode (required).
      Overseas  -> free-text State / province / region (optional) and
                   Postcode / ZIP (optional: many countries have none).
   3. Google address suggestions are limited to the chosen country.
      Uses the Places API (New) and falls back automatically to the
      legacy Places Autocomplete widget if only that API is enabled on
      the key. If Google is unavailable (billing, key, quota) the
      fields still work as plain inputs and the reason is logged to
      the console: run  cidvAddress.status()  in the console to see it.
   4. Fixes two bugs in the old Memberscript: it wrote to a country
      field that did not exist (so it crashed before filling the
      postcode) and put "Queensland" into a dropdown whose values are
      "QLD" (so the State was always left blank).

   Submitted fields: Country, Unit/House, Street, City, Region
   (Australian state), State / Province / Region (overseas), Postcode.

   Loaded via a commit-pinned jsDelivr <script> tag in the page's
   Custom code (Before </body>), with the Google key on the tag:
   <script src=".../cidv-address.js" data-google-key="YOUR_KEY" async defer></script>
   ==================================================================== */
(function () {
  'use strict';

  // The Google Maps key is NOT stored in this file (it lives in a public
  // GitHub repo). It comes from the script tag in Webflow:
  //   <script src=".../cidv-address.js" data-google-key="YOUR_KEY" async defer></script>
  // A browser key is always visible to visitors; protect it in Google Cloud
  // with website restrictions (taxbne.com.au) and API restrictions.
  var SELF = document.currentScript || document.querySelector('script[src*="cidv-address"]');
  var GOOGLE_KEY = (SELF && SELF.getAttribute('data-google-key') || '').trim();
  var COUNTRIES = 'AF:Afghanistan|AX:Aland Islands|AL:Albania|DZ:Algeria|AS:American Samoa|AD:Andorra|AO:Angola|AI:Anguilla|AQ:Antarctica|AG:Antigua and Barbuda|AR:Argentina|AM:Armenia|AW:Aruba|AU:Australia|AT:Austria|AZ:Azerbaijan|BS:Bahamas|BH:Bahrain|BD:Bangladesh|BB:Barbados|BY:Belarus|BE:Belgium|BZ:Belize|BJ:Benin|BM:Bermuda|BT:Bhutan|BO:Bolivia|BA:Bosnia and Herzegovina|BW:Botswana|BV:Bouvet Island|BR:Brazil|IO:British Indian Ocean Territory|VG:British Virgin Islands|BN:Brunei|BG:Bulgaria|BF:Burkina Faso|BI:Burundi|KH:Cambodia|CM:Cameroon|CA:Canada|CV:Cape Verde|BQ:Caribbean Netherlands|KY:Cayman Islands|CF:Central African Republic|TD:Chad|CL:Chile|CN:China|CX:Christmas Island|CC:Cocos (Keeling) Islands|CO:Colombia|KM:Comoros|CD:Congo (DRC)|CG:Congo (Republic)|CK:Cook Islands|CR:Costa Rica|CI:Cote d\'Ivoire|HR:Croatia|CU:Cuba|CW:Curacao|CY:Cyprus|CZ:Czech Republic|DK:Denmark|DJ:Djibouti|DM:Dominica|DO:Dominican Republic|EC:Ecuador|EG:Egypt|SV:El Salvador|GQ:Equatorial Guinea|ER:Eritrea|EE:Estonia|SZ:Eswatini|ET:Ethiopia|FK:Falkland Islands|FO:Faroe Islands|FJ:Fiji|FI:Finland|FR:France|GF:French Guiana|PF:French Polynesia|TF:French Southern Territories|GA:Gabon|GM:Gambia|GE:Georgia|DE:Germany|GH:Ghana|GI:Gibraltar|GR:Greece|GL:Greenland|GD:Grenada|GP:Guadeloupe|GU:Guam|GT:Guatemala|GG:Guernsey|GN:Guinea|GW:Guinea-Bissau|GY:Guyana|HT:Haiti|HM:Heard Island and McDonald Islands|HN:Honduras|HK:Hong Kong|HU:Hungary|IS:Iceland|IN:India|ID:Indonesia|IR:Iran|IQ:Iraq|IE:Ireland|IM:Isle of Man|IL:Israel|IT:Italy|JM:Jamaica|JP:Japan|JE:Jersey|JO:Jordan|KZ:Kazakhstan|KE:Kenya|KI:Kiribati|KW:Kuwait|KG:Kyrgyzstan|LA:Laos|LV:Latvia|LB:Lebanon|LS:Lesotho|LR:Liberia|LY:Libya|LI:Liechtenstein|LT:Lithuania|LU:Luxembourg|MO:Macau|MG:Madagascar|MW:Malawi|MY:Malaysia|MV:Maldives|ML:Mali|MT:Malta|MH:Marshall Islands|MQ:Martinique|MR:Mauritania|MU:Mauritius|YT:Mayotte|MX:Mexico|FM:Micronesia|MD:Moldova|MC:Monaco|MN:Mongolia|ME:Montenegro|MS:Montserrat|MA:Morocco|MZ:Mozambique|MM:Myanmar|NA:Namibia|NR:Nauru|NP:Nepal|NL:Netherlands|NC:New Caledonia|NZ:New Zealand|NI:Nicaragua|NE:Niger|NG:Nigeria|NU:Niue|NF:Norfolk Island|KP:North Korea|MK:North Macedonia|MP:Northern Mariana Islands|NO:Norway|OM:Oman|PK:Pakistan|PW:Palau|PS:Palestine|PA:Panama|PG:Papua New Guinea|PY:Paraguay|PE:Peru|PH:Philippines|PN:Pitcairn Islands|PL:Poland|PT:Portugal|PR:Puerto Rico|QA:Qatar|RE:Reunion|RO:Romania|RU:Russia|RW:Rwanda|BL:Saint Barthelemy|SH:Saint Helena|KN:Saint Kitts and Nevis|LC:Saint Lucia|MF:Saint Martin|PM:Saint Pierre and Miquelon|VC:Saint Vincent and the Grenadines|WS:Samoa|SM:San Marino|ST:Sao Tome and Principe|SA:Saudi Arabia|SN:Senegal|RS:Serbia|SC:Seychelles|SL:Sierra Leone|SG:Singapore|SX:Sint Maarten|SK:Slovakia|SI:Slovenia|SB:Solomon Islands|SO:Somalia|ZA:South Africa|GS:South Georgia and the South Sandwich Islands|KR:South Korea|SS:South Sudan|ES:Spain|LK:Sri Lanka|SD:Sudan|SR:Suriname|SJ:Svalbard and Jan Mayen|SE:Sweden|CH:Switzerland|SY:Syria|TW:Taiwan|TJ:Tajikistan|TZ:Tanzania|TH:Thailand|TL:Timor-Leste|TG:Togo|TK:Tokelau|TO:Tonga|TT:Trinidad and Tobago|TN:Tunisia|TR:Turkey|TM:Turkmenistan|TC:Turks and Caicos Islands|TV:Tuvalu|UM:US Minor Outlying Islands|VI:US Virgin Islands|UG:Uganda|UA:Ukraine|AE:United Arab Emirates|GB:United Kingdom|US:United States|UY:Uruguay|UZ:Uzbekistan|VU:Vanuatu|VA:Vatican City|VE:Venezuela|VN:Vietnam|WF:Wallis and Futuna|EH:Western Sahara|YE:Yemen|ZM:Zambia|ZW:Zimbabwe';

  var LANG = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var TEXT = {
    en: { pick: 'Select a country...', region: 'State / province / region', post: 'Postcode (if any)', city: 'City / town' },
    es: { pick: 'Seleccione un país...', region: 'Estado / provincia / región', post: 'Código postal (opcional)', city: 'Ciudad / localidad' },
    pt: { pick: 'Selecione um país...', region: 'Estado / província / região', post: 'Código postal (opcional)', city: 'Cidade' }
  };
  if (!TEXT[LANG]) LANG = 'en';
  var T = TEXT[LANG];

  var CSS = [
    '#cidv-country{width:100%;}',
    '#cidv-addr-suggest{position:absolute;z-index:10000;background:#fff;border:1px solid rgba(0,0,0,0.16);border-radius:8px;box-shadow:0 8px 24px rgba(10,31,68,0.14);overflow:hidden;text-align:left;}',
    '#cidv-addr-suggest .cidv-sg-item{padding:10px 14px;cursor:pointer;line-height:1.35;border-top:1px solid #f0f0f0;}',
    '#cidv-addr-suggest .cidv-sg-item:first-child{border-top:0;}',
    '#cidv-addr-suggest .cidv-sg-item.is-active{background:#eef2fb;}',
    '#cidv-addr-suggest .cidv-sg-main{display:block;font-weight:600;color:#0a1f44;font-size:0.95rem;}',
    '#cidv-addr-suggest .cidv-sg-sec{display:block;color:#5e6470;font-size:0.85rem;}',
    '#cidv-addr-suggest .cidv-sg-attr{padding:6px 14px;font:11px Roboto,Arial,sans-serif;color:#5e5e5e;text-align:right;background:#fafafa;}'
  ].join('\n');

  var status = { mode: 'starting', lastError: '' };

  function warn(msg) {
    status.lastError = msg;
    if (window.console && console.warn) console.warn('[cidv-address] ' + msg);
  }

  function injectStyles() {
    if (document.getElementById('cidv-addr-style')) return;
    var st = document.createElement('style');
    st.id = 'cidv-addr-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  // Show or hide one control; a hidden control is disabled and never
  // required, so it can't block the multi-step validation or Webflow.
  function toggle(el, on, required) {
    if (!el) return;
    el.style.display = on ? '' : 'none';
    el.disabled = !on;
    el.required = !!(on && required);
  }

  function fire(el) {
    if (!el) return;
    ['input', 'change'].forEach(function (type) {
      var ev;
      try { ev = new Event(type, { bubbles: true }); } catch (e) { ev = document.createEvent('Event'); ev.initEvent(type, true, true); }
      el.dispatchEvent(ev);
    });
  }

  // ---------------------------------------------------------------- Country list
  function buildCountrySelect() {
    var sel = document.createElement('select');
    sel.id = 'cidv-country';
    sel.name = 'Country';
    sel.setAttribute('data-name', 'Country');
    sel.setAttribute('autocomplete', 'country-name');
    sel.className = 'form_input w-select';
    sel.required = true;

    var names = null;
    if (LANG !== 'en') {
      try { names = new Intl.DisplayNames([LANG], { type: 'region' }); } catch (e) { names = null; }
    }
    var list = COUNTRIES.split('|').map(function (pair) {
      var i = pair.indexOf(':');
      var code = pair.slice(0, i), en = pair.slice(i + 1), label = en;
      if (names) { try { label = names.of(code) || en; } catch (e) { label = en; } }
      return { code: code, en: en, label: label };
    });
    list.sort(function (a, b) { return a.label.localeCompare(b.label, LANG); });

    function option(value, text, iso, disabled) {
      var o = document.createElement('option');
      o.value = value;
      o.textContent = text;
      if (iso) o.setAttribute('data-iso', iso);
      if (disabled) o.disabled = true;
      sel.appendChild(o);
      return o;
    }
    option('', T.pick);
    var au = list.filter(function (c) { return c.code === 'AU'; })[0];
    option(au.en, au.label, 'AU');
    option('', '──────────', null, true);
    list.forEach(function (c) { if (c.code !== 'AU') option(c.en, c.label, c.code); });
    sel.value = au.en; // values are always the English name, whatever the page language
    return sel;
  }

  // ---------------------------------------------------------------- Google loader
  function loadPlaces(street, cb) {
    var prevAuth = window.gm_authFailure;
    window.gm_authFailure = function () {
      cb(null, 'Google rejected the API key (check the key, its website restrictions and billing).');
      if (typeof prevAuth === 'function') prevAuth();
    };

    function ready() {
      if (street.classList.contains('pac-target-input')) {
        cb(null, 'The old Memberscript #48 autocomplete is still on the page. Remove its head and body code.');
        return;
      }
      var g = window.google && window.google.maps;
      if (g && g.importLibrary) {
        g.importLibrary('places').then(function (lib) { cb(lib); }, function (e) { cb(null, 'Could not load the Places library: ' + (e && e.message || e)); });
      } else if (g && g.places) {
        cb(g.places);
      } else {
        cb(null, 'Google Maps loaded without the Places library.');
      }
    }

    if (window.google && window.google.maps) { ready(); return; }

    var existing = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]');
    if (existing) {
      var tries = 0;
      var t = setInterval(function () {
        if (window.google && window.google.maps) { clearInterval(t); ready(); }
        else if (++tries > 75) { clearInterval(t); cb(null, 'Google Maps script on the page never finished loading.'); }
      }, 200);
      return;
    }

    if (!GOOGLE_KEY) {
      cb(null, 'No Google key: add data-google-key="..." to the cidv-address.js script tag.');
      return;
    }
    window.__cidvMapsReady = ready;
    var s = document.createElement('script');
    s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(GOOGLE_KEY) +
      '&libraries=places&loading=async&v=weekly&language=' + LANG + '&callback=__cidvMapsReady';
    s.async = true;
    s.onerror = function () { cb(null, 'Could not download the Google Maps JavaScript API.'); };
    document.head.appendChild(s);
  }

  // ---------------------------------------------------------------- Suggestions
  // Returns { setCountry(iso) }. onPick receives
  // { components: [{long, short, types}], main: 'street line' }.
  function createLookup(street, onPick) {
    var st = { mode: 'starting', iso: 'AU', places: null, token: null, legacy: null, seq: 0, fails: 0, picking: false };
    var box = document.createElement('div');
    box.id = 'cidv-addr-suggest';
    box.setAttribute('role', 'listbox');
    box.style.display = 'none';
    document.body.appendChild(box);
    var items = [], active = -1, timer = null;
    var originalPlaceholder = street.placeholder;

    street.setAttribute('autocomplete', 'off');
    street.setAttribute('role', 'combobox');
    street.setAttribute('aria-autocomplete', 'list');
    street.setAttribute('aria-controls', 'cidv-addr-suggest');
    street.setAttribute('aria-expanded', 'false');

    function setMode(m) { st.mode = m; status.mode = m; }

    function position() {
      var r = street.getBoundingClientRect();
      box.style.left = (r.left + window.pageXOffset) + 'px';
      box.style.top = (r.bottom + window.pageYOffset + 4) + 'px';
      box.style.width = r.width + 'px';
    }

    function hide() {
      box.style.display = 'none';
      box.innerHTML = '';
      items = [];
      active = -1;
      street.setAttribute('aria-expanded', 'false');
      street.removeAttribute('aria-activedescendant');
    }

    function highlight(i) {
      var nodes = box.querySelectorAll('.cidv-sg-item');
      for (var n = 0; n < nodes.length; n++) nodes[n].classList.toggle('is-active', n === i);
      active = i;
      if (nodes[i]) street.setAttribute('aria-activedescendant', nodes[i].id);
    }

    function render(preds) {
      box.innerHTML = '';
      items = preds;
      active = -1;
      if (!preds.length) { hide(); return; }
      preds.forEach(function (p, i) {
        var it = document.createElement('div');
        it.className = 'cidv-sg-item';
        it.id = 'cidv-sg-' + i;
        it.setAttribute('role', 'option');
        var m = document.createElement('span');
        m.className = 'cidv-sg-main';
        m.textContent = p.main;
        var s = document.createElement('span');
        s.className = 'cidv-sg-sec';
        s.textContent = p.secondary;
        it.appendChild(m);
        it.appendChild(s);
        it.addEventListener('mousedown', function (e) { e.preventDefault(); choose(i); });
        it.addEventListener('mouseenter', function () { highlight(i); });
        box.appendChild(it);
      });
      var attr = document.createElement('div');
      attr.className = 'cidv-sg-attr';
      attr.textContent = 'Google Maps';
      box.appendChild(attr);
      position();
      box.style.display = '';
      street.setAttribute('aria-expanded', 'true');
    }

    function choose(i) {
      var p = items[i];
      hide();
      if (!p) return;
      p.resolve().then(function (r) { if (r) pick(r); }, function (e) {
        warn('Could not fetch the selected address: ' + (e && e.message || e));
      });
    }

    // Filling the fields fires input/change events: ignore those so the
    // dropdown doesn't reopen with the address just chosen.
    function pick(r) {
      st.picking = true;
      try { onPick(r); } finally { st.picking = false; }
    }

    function disable(reason) {
      setMode('off');
      hide();
      warn('Address suggestions turned off. ' + reason);
      if (st.legacy && window.google && google.maps && google.maps.event) {
        google.maps.event.clearInstanceListeners(street);
        st.legacy = null;
      }
      // The legacy widget greys the input out on key errors: undo that.
      street.disabled = false;
      street.style.backgroundImage = '';
      street.placeholder = originalPlaceholder;
    }

    function isSetupError(msg) {
      return /not (been )?(used|enabled|activated)|disabled|blocked|PERMISSION_DENIED|ApiNotActivated|ApiTargetBlocked|SERVICE_BLOCKED/i.test(msg);
    }

    function query(q) {
      var my = ++st.seq;
      var P = st.places;
      if (!st.token) st.token = new P.AutocompleteSessionToken();
      var req = {
        input: q,
        sessionToken: st.token,
        language: LANG,
        includedPrimaryTypes: ['street_address', 'premise', 'subpremise', 'route']
      };
      if (st.iso) req.includedRegionCodes = [st.iso.toLowerCase()];
      P.AutocompleteSuggestion.fetchAutocompleteSuggestions(req).then(function (res) {
        st.fails = 0;
        if (my !== st.seq || st.mode !== 'new') return;
        var preds = [];
        (res && res.suggestions || []).forEach(function (s) {
          var pp = s.placePrediction;
          if (!pp) return;
          var main = pp.mainText ? pp.mainText.text : (pp.text ? pp.text.text : '');
          preds.push({
            main: main,
            secondary: pp.secondaryText ? pp.secondaryText.text : '',
            resolve: function () {
              var place = pp.toPlace();
              return place.fetchFields({ fields: ['addressComponents', 'displayName'] }).then(function () {
                st.token = null; // session ends once the details are fetched
                return {
                  main: main || place.displayName || '',
                  components: (place.addressComponents || []).map(function (c) {
                    return { long: c.longText || '', short: c.shortText || '', types: c.types || [] };
                  })
                };
              });
            }
          });
        });
        render(preds);
      }, function (err) {
        var msg = String(err && err.message || err);
        if (/billing/i.test(msg)) { disable('Billing is not enabled on the Google Cloud project for this key. ' + msg); return; }
        if (isSetupError(msg) && P.Autocomplete) { warn('Places API (New) unavailable, using the legacy widget. ' + msg); startLegacy(); return; }
        if (++st.fails >= 3) { disable('Google refused 3 requests in a row (' + msg + '). Check billing on the Google Cloud project and that "Places API (New)" is enabled for this key.'); return; }
        warn('Address suggestion request failed: ' + msg);
      });
    }

    function legacyRestriction() {
      if (st.legacy) st.legacy.setComponentRestrictions(st.iso ? { country: [st.iso.toLowerCase()] } : null);
    }

    function startLegacy() {
      setMode('legacy');
      hide();
      var ac = new st.places.Autocomplete(street, { fields: ['address_components', 'name'], types: ['address'] });
      st.legacy = ac;
      legacyRestriction();
      ac.addListener('place_changed', function () {
        var p = ac.getPlace();
        if (!p || !p.address_components) return;
        pick({
          main: p.name || '',
          components: p.address_components.map(function (c) {
            return { long: c.long_name || '', short: c.short_name || '', types: c.types || [] };
          })
        });
      });
    }

    street.addEventListener('input', function () {
      clearTimeout(timer);
      var q = street.value.trim();
      if (st.picking) return;
      if (st.mode !== 'new' || q.length < 3) { hide(); return; }
      timer = setTimeout(function () { query(q); }, 250);
    });

    street.addEventListener('keydown', function (e) {
      if (box.style.display === 'none' || !items.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); highlight((active + 1) % items.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); highlight(active <= 0 ? items.length - 1 : active - 1); }
      else if (e.key === 'Enter') { if (active > -1) { e.preventDefault(); choose(active); } }
      else if (e.key === 'Escape') { hide(); }
    });

    street.addEventListener('blur', function () { setTimeout(hide, 150); });
    window.addEventListener('resize', function () { if (box.style.display !== 'none') position(); });
    window.addEventListener('scroll', function () { if (box.style.display !== 'none') position(); }, true);

    loadPlaces(street, function (lib, err) {
      if (!lib) { disable(err || 'Places library unavailable.'); return; }
      if (st.mode === 'off') return;
      st.places = lib;
      if (lib.AutocompleteSuggestion) setMode('new');
      else if (lib.Autocomplete) startLegacy();
      else disable('This version of Google Maps has no autocomplete.');
    });

    return {
      setCountry: function (iso) {
        st.iso = iso || '';
        st.token = null;
        hide();
        legacyRestriction();
      }
    };
  }

  // ---------------------------------------------------------------- Form wiring
  function init() {
    var form = document.getElementById('wf-form-ID-Verification');
    if (!form || document.getElementById('cidv-country')) return;
    var street = form.querySelector('input[ms-code-input="address"]') || document.getElementById('Street');
    var city = form.querySelector('input[ms-code-input="city"]') || document.getElementById('City');
    var regionSel = form.querySelector('select[ms-code-input="region"]') || document.getElementById('Region');
    var postcode = form.querySelector('input[ms-code-input="postal-code"]') || document.getElementById('Postcode');
    var unit = document.getElementById('Unit-House');
    if (!street || !city || !regionSel || !postcode) { warn('Address fields not found; nothing changed.'); return; }
    var block = street.closest('.profile_field-onboarding') || street.parentNode.parentNode;

    injectStyles();

    // Country row, first in the address block.
    var country = buildCountrySelect();
    var row = document.createElement('div');
    row.className = 'flex-row-outer';
    row.appendChild(country);
    var spacer = document.createElement('div');
    spacer.className = 'spacer-s';
    block.insertBefore(spacer, block.firstChild);
    block.insertBefore(row, spacer);

    // Free-text region for overseas addresses, beside the State dropdown.
    var regionTxt = document.createElement('input');
    regionTxt.type = 'text';
    regionTxt.id = 'cidv-region-intl';
    regionTxt.name = 'State-Province-Region';
    regionTxt.setAttribute('data-name', 'State / Province / Region');
    regionTxt.setAttribute('autocomplete', 'address-level1');
    regionTxt.className = 'form_input w-input';
    regionTxt.maxLength = 256;
    regionTxt.placeholder = T.region;
    regionSel.parentNode.insertBefore(regionTxt, regionSel.nextSibling);

    var cityPlaceholderAU = city.placeholder;
    var postPlaceholderAU = postcode.placeholder;

    function iso() {
      var o = country.options[country.selectedIndex];
      return o ? (o.getAttribute('data-iso') || '') : '';
    }

    var lookup = null;

    function applyCountry() {
      var au = iso() === 'AU';
      toggle(regionSel, au, true);
      toggle(regionTxt, !au, false);
      if (au) regionTxt.value = ''; else regionSel.value = '';
      postcode.required = au;
      postcode.placeholder = au ? postPlaceholderAU : T.post;
      postcode.setAttribute('inputmode', au ? 'numeric' : 'text');
      city.placeholder = au ? cityPlaceholderAU : T.city;
      if (lookup) lookup.setCountry(iso());
    }

    function fill(r) {
      var comps = r.components || [];
      function get(type, short) {
        for (var i = 0; i < comps.length; i++) {
          if (comps[i].types.indexOf(type) > -1) return short ? comps[i].short : comps[i].long;
        }
        return '';
      }

      // A suggestion from another country (no restriction) switches the selector.
      var placeIso = get('country', true).toUpperCase();
      if (placeIso && placeIso !== iso()) {
        var opt = country.querySelector('option[data-iso="' + placeIso + '"]');
        if (opt) { country.value = opt.value; applyCountry(); fire(country); }
      }
      var au = iso() === 'AU';

      var num = get('street_number'), route = get('route');
      var line = au ? (num + ' ' + route).trim() : '';
      if (!line) line = r.main || (num + ' ' + route).trim();
      if (line) street.value = line;
      if (au && unit && !unit.value) {
        var sub = get('subpremise');
        if (sub) { unit.value = sub; fire(unit); }
      }

      var cityName = get('locality') || get('postal_town') || get('sublocality_level_1') ||
        get('sublocality') || get('administrative_area_level_3') || get('administrative_area_level_2');
      // City-states often come back with no locality at all.
      if (!cityName && /^(SG|HK|MO|MC|GI|VA)$/.test(iso())) cityName = get('country');
      city.value = cityName || get('neighborhood');

      if (au) {
        var state = get('administrative_area_level_1', true).toUpperCase();
        regionSel.value = state;
        if (regionSel.value !== state) regionSel.value = '';
        fire(regionSel);
      } else {
        regionTxt.value = get('administrative_area_level_1');
        fire(regionTxt);
      }
      postcode.value = get('postal_code');
      fire(street); fire(city); fire(postcode);
      if (window.console && console.info) console.info('[cidv-address] filled from Google: ' + [street.value, city.value, au ? regionSel.value : regionTxt.value, postcode.value, country.value].join(', '));
    }

    lookup = createLookup(street, fill);
    country.addEventListener('change', function () {
      regionTxt.value = ''; // a region typed for the previous country no longer applies
      applyCountry();
    });
    applyCountry();

    window.cidvAddress = {
      version: '1.1.0',
      status: function () { return { mode: status.mode, lastError: status.lastError, country: country.value }; }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
