/* Samtykke til informasjonskapsler. Ingen sporing lastes før gjesten har sagt ja.
   Kilden ligger i website-mirrors/_samtykke. Endre der og kjør bygg.py. */
(function () {
  var C = {"bg": "#ffeed8", "fg": "#382410", "linje": "#dccfc5", "radius": "14px", "knappradius": "999px", "font": "'Montserrat',Helvetica,Arial,sans-serif", "tittelfont": "'Cormorant',Georgia,serif", "tittelvekt": 500, "toppMobil": "92px", "plassPC": "bottom:20px", "gtm": "GTM-KX4V5JK5", "ga": [], "aw": [], "begge": [], "gtmStat": true, "stat": "Microsoft Clarity"};
  var NOKKEL = 'samtykke-v1', ET_AAR = 365 * 864e5;
  var en = document.documentElement.lang.indexOf('en') === 0;
  var harStat = !!C.stat;
  // Oppe på forsiden og Om oss (knappene og overskriften er nede), nede på undersidene (overskriften er oppe).
  var forside = /^\/((en|om-oss)\/?)?(index\.html)?$/.test(location.pathname);
  var T = en ? {
    tittel: 'A small question', tekst: harStat
      ? 'We would like to use cookies for statistics and ad measurement. Is that okay?'
      : 'We would like to use cookies to see which ads work. Is that okay?',
    ja: 'Yes, that’s fine', nei: 'No thanks', velg: 'Choose', lagre: 'Save my choice',
    stat: 'Statistics', statT: 'How the site is used (' + C.stat.replace(' og ', ' and ') + ')', ads: 'Ads', adsT: 'Which ads lead to bookings and orders (Google Ads)',
    kart: 'Show map', kartT: 'The map is loaded from Google.', region: 'Cookies'
  } : {
    tittel: 'Et lite spørsmål', tekst: harStat
      ? 'Vi vil gjerne bruke informasjonskapsler til statistikk og annonsemåling, så siden blir bedre for deg. Er det greit?'
      : 'Vi vil gjerne bruke informasjonskapsler til å se hvilke annonser som virker. Er det greit?',
    ja: 'Ja, det er greit', nei: 'Nei takk', velg: 'Velg selv', lagre: 'Lagre valget',
    stat: 'Statistikk', statT: 'Hvordan siden brukes (' + C.stat + ')', ads: 'Annonser', adsT: 'Hvilke annonser som gir bookinger og bestillinger (Google Ads)',
    kart: 'Vis kart', kartT: 'Kartet hentes fra Google.', region: 'Informasjonskapsler'
  };

  function les() {
    try {
      var v = JSON.parse(localStorage.getItem(NOKKEL));
      if (v && Date.now() - v.tid < ET_AAR) return v;
    } catch (e) {}
    return null;
  }
  var lastet = false;
  window.samtykkeTil = function (hva) { var v = les(); return !!(v && v[hva]); };

  function skript(src) {
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/' + src;
    document.head.appendChild(s);
  }
  function start(v) {
    if (lastet || !(v.ads || v.stat)) return;
    lastet = true;
    window.dataLayer = window.dataLayer || [];
    // Må ligge først i køen, ellers ser ikke Tag Manager den.
    // Uten ja til statistikk stoppes Clarity. Uten ja til annonser stoppes Google Ads-taggene.
    if (!v.stat) window.dataLayer.unshift({ 'gtm.blocklist': ['nonGoogleScripts', 'sandboxedScripts', 'customPixels'] });
    if (!v.ads) window.dataLayer.unshift({ 'gtm.blocklist': ['awct', 'gclidw', 'googtag', 'sp', 'awud'] });
    window.gtag = function () { window.dataLayer.push(arguments); };
    var a = v.ads ? 'granted' : 'denied', s = v.stat ? 'granted' : 'denied';
    window.gtag('consent', 'default', { ad_storage: a, ad_user_data: a, ad_personalization: a, analytics_storage: s });
    window.gtag('js', new Date());
    var tagger = (v.stat ? C.ga : []).concat(v.ads ? C.aw : [], v.ads && v.stat ? C.begge : []);
    tagger.forEach(function (id) { window.gtag('config', id); });
    if (tagger.length) skript('gtag/js?id=' + tagger[0]);
    if (v.ads || C.gtmStat) {
      window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      skript('gtm.js?id=' + C.gtm);
    }
  }
  function slettKapsler() {
    var deler = location.hostname.split('.'), dom = [''];
    for (var i = 0; i < deler.length - 1; i++) dom.push('; domain=.' + deler.slice(i).join('.'));
    document.cookie.split('; ').forEach(function (c) {
      var n = c.split('=')[0];
      if (/^(_ga|_gcl|_gid|_gat|_cl|_uet|CLID)/.test(n)) dom.forEach(function (d) { document.cookie = n + '=; path=/; max-age=0' + d; });
    });
    try { Object.keys(localStorage).forEach(function (k) { if (/^(_gcl|_cl|_ga)/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
  }
  function lagre(ads, stat) {
    var v = { ads: ads, stat: harStat && stat, tid: Date.now() };
    try { localStorage.setItem(NOKKEL, JSON.stringify(v)); } catch (e) {}
    lukk();
    if (lastet) { slettKapsler(); location.reload(); return; }
    if (!ads || !stat) slettKapsler();
    start(v);
  }

  var boks = null, tilbake = null;
  function lukk() {
    if (!boks) return;
    var b = boks; boks = null; b.classList.remove('vis');
    setTimeout(function () { b.remove(); }, 300);
    if (tilbake) { tilbake.focus(); tilbake = null; }
  }
  function apne(fraLenke) {
    if (boks) return;
    var v = les() || {};
    boks = document.createElement('section');
    boks.className = 'sam'; boks.setAttribute('aria-label', T.region); boks.tabIndex = -1;
    boks.innerHTML = '<p class="sam-t">' + T.tittel + '</p><p>' + T.tekst + '</p>' +
      (harStat ? '<div class="sam-v" hidden>' +
        '<label><input type="checkbox" name="stat"' + (v.stat ? ' checked' : '') + '><span><b>' + T.stat + '</b>' + T.statT + '</span></label>' +
        '<label><input type="checkbox" name="ads"' + (v.ads ? ' checked' : '') + '><span><b>' + T.ads + '</b>' + T.adsT + '</span></label>' +
        '<button type="button" class="sam-k" data-g="lagre">' + T.lagre + '</button></div>' : '') +
      '<div class="sam-r"><button type="button" class="sam-k" data-g="nei">' + T.nei + '</button><button type="button" class="sam-k" data-g="ja">' + T.ja + '</button></div>' +
      (harStat ? '<p class="sam-l"><button type="button" data-g="velg" aria-expanded="false">' + T.velg + '</button></p>' : '');
    boks.addEventListener('click', function (e) {
      var g = e.target.getAttribute('data-g');
      if (g === 'ja') lagre(true, true);
      if (g === 'nei') lagre(false, false);
      if (g === 'lagre') lagre(boks.querySelector('[name=ads]').checked, boks.querySelector('[name=stat]').checked);
      if (g === 'velg') { var d = boks.querySelector('.sam-v'); d.hidden = !d.hidden; e.target.setAttribute('aria-expanded', String(!d.hidden)); }
    });
    document.body.appendChild(boks);
    boks.offsetWidth; boks.classList.add('vis');
    if (fraLenke) boks.focus();
  }

  var css = document.createElement('style');
  css.textContent = '.sam{position:fixed;right:20px;' + C.plassPC + ';z-index:180;box-sizing:border-box;width:min(360px,calc(100vw - 24px));padding:20px 22px ' + (harStat ? '14px' : '22px') + ';' +
    'background:' + C.bg + ';color:' + C.fg + ';border:1px solid ' + C.linje + ';border-radius:' + C.radius + ';box-shadow:0 14px 40px -12px rgba(0,0,0,.35);' +
    'font-family:' + C.font + ';font-size:15px;line-height:1.5;letter-spacing:0;text-align:left;opacity:0;transform:translateY(10px);transition:opacity .3s,transform .3s}' +
    '.sam.vis{opacity:1;transform:none}.sam:focus{outline:none}.sam p{margin:0 0 14px;font-size:15px;line-height:1.5;color:inherit;max-width:none}' +
    '.sam .sam-t{font-family:' + C.tittelfont + ';font-size:20px;line-height:1.2;font-weight:' + C.tittelvekt + ';margin-bottom:6px}' +
    '.sam-r{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.sam-k{box-sizing:border-box;min-height:44px;padding:8px 10px;border:1px solid ' + C.fg + ';border-radius:' + C.knappradius + ';background:transparent;color:' + C.fg + ';font:600 14px/1.2 ' + C.font + ';cursor:pointer;transition:background .2s,color .2s}' +
    '.sam-k:hover{background:' + C.fg + ';color:' + C.bg + '}' +
    '.sam .sam-l{display:flex;gap:18px;justify-content:center;margin:6px 0 0}.sam-l button{display:inline-flex;align-items:center;min-height:36px;padding:0;border:0;background:none;color:inherit;font:400 13px/1 ' + C.font + ';text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.sam-v{display:grid;gap:12px;margin:0 0 12px;padding:12px 0;border-block:1px solid ' + C.linje + '}.sam-v[hidden]{display:none}' +
    '.sam-v label{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.4;cursor:pointer}.sam-v b{display:block;font-size:14px}.sam-v input{flex:none;width:18px;height:18px;margin:2px 0 0;accent-color:' + C.fg + '}' +
    '.sam :focus-visible{outline:2px solid ' + C.fg + ';outline-offset:2px}' +
    '.sam-kart{box-sizing:border-box;width:100%;height:100%;min-height:240px;padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;border:0;background:' + C.bg + ';color:' + C.fg + ';font:400 14px/1.45 ' + C.font + ';text-align:center;cursor:pointer;filter:none}.sam-kart b{font-size:17px;text-decoration:underline;text-underline-offset:4px}' +
    '@media(max-width:820px){.sam{left:12px;right:12px;width:auto;' + (C.toppMobil && forside ? 'top:' + C.toppMobil + ';bottom:auto' : 'top:auto;bottom:calc(' + (C.bunnMobil || '12px') + ' + env(safe-area-inset-bottom))') + ';padding:14px 14px ' + (harStat ? '4px' : '14px') + '}.sam p{font-size:14px;line-height:1.4;margin-bottom:10px}.sam .sam-t{display:none}.sam .sam-l{margin:0}}' +
    '@media(prefers-reduced-motion:reduce){.sam{transition:none}}@media print{.sam{display:none}}';
  document.head.appendChild(css);

  function klar() {
    document.querySelectorAll('iframe[data-kart]').forEach(function (f) {
      var k = document.createElement('button'); k.type = 'button'; k.className = 'sam-kart ' + f.className;
      k.innerHTML = '<b>' + T.kart + '</b><span>' + T.kartT + '</span>';
      f.style.display = 'none'; f.parentNode.insertBefore(k, f);
      k.addEventListener('click', function () { f.src = f.getAttribute('data-kart'); f.style.display = ''; k.remove(); });
    });
    document.querySelectorAll('[data-samtykke]').forEach(function (l) {
      l.addEventListener('click', function (e) { e.preventDefault(); tilbake = l; apne(true); });
    });
    if (!les()) setTimeout(function () { if (!les()) apne(false); }, 900);
  }
  var valg = les(); if (valg) start(valg);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', klar); else klar();
})();
