/* KoToPo — moteur du site (aucune dépendance) */
(function () {
  "use strict";
  var I18N = window.KTP.i18n;
  var ARCH = window.KTP_ARCHIVES || [];
  /* signature de la refonte (Bay, 2026) */
  var SIGN = '<span class="sig" title="Refonte du site : Bay, 2026"><span class="sr">Refonte du site : </span>' +
    '<svg class="sig-swash" viewBox="0 0 120 22" aria-hidden="true"><path d="M4 15 C 26 6, 58 4, 84 9 S 112 14, 117 7" /><path d="M10 18 C 40 12, 70 11, 98 15" /></svg>' +
    '<span class="sig-name" lang="fr">Bay</span></span>';
  /* bandeau « Suivez le KoToPo » : textes courts gardés ici plutôt que dans les 13 fichiers de langue */
  var FOLLOW = {
    fr: ["Suivez le KoToPo", "Programme du mois, soirées, photos : les nouvelles arrivent d’abord ici."],
    en: ["Follow KoToPo", "Monthly programme, evenings, photos: news lands here first."],
    es: ["Sigue al KoToPo", "Programa del mes, veladas, fotos: las novedades llegan primero aquí."],
    it: ["Segui il KoToPo", "Programma del mese, serate, foto: le novità arrivano prima qui."],
    eo: ["Sekvu KoToPo-n", "Monata programo, vesperoj, fotoj: la novaĵoj aperas unue ĉi tie."],
    ca: ["Segueix el KoToPo", "Programa del mes, vetllades, fotos: les novetats arriben primer aquí."],
    nl: ["Volg KoToPo", "Maandprogramma, avonden, foto’s: het nieuws verschijnt hier eerst."],
    ko: ["KoToPo를 팔로우하세요", "이달의 프로그램, 저녁 모임, 사진: 소식은 여기에서 가장 먼저 전해집니다."],
    ar: ["تابعوا KoToPo", "برنامج الشهر والأمسيات والصور: الأخبار تصل هنا أولاً."],
    ru: ["Подписывайтесь на KoToPo", "Программа месяца, вечера, фото: новости появляются здесь первыми."],
    zh: ["关注 KoToPo", "每月节目、晚间活动、照片：最新消息首先在这里发布。"],
    de: ["Folge dem KoToPo", "Monatsprogramm, Abende, Fotos: Neuigkeiten gibt es hier zuerst."],
    id: ["Ikuti KoToPo", "Program bulanan, acara malam, foto: kabar terbaru muncul di sini lebih dulu."]
  };
  var LANGS = ["fr", "eo", "ar", "ca", "es", "en", "ko", "zh", "nl", "ru", "it", "de", "id"];
  var STORE_KEY = "ktp-lang";
  var IMG = "images/";

  /* ── données indépendantes de la langue ── */
  var BUBBLE_STYLE = {
    fr: { bg: "#1D6B62", fg: "#F6F0E0", ring: "rgba(246,240,224,.55)" },
    eo: { bg: "#2E7B49", fg: "#F6F0E0", ring: "rgba(246,240,224,.55)" },
    ar: { bg: "#D3AC55", fg: "#2A0A11", ring: "rgba(42,10,17,.35)" },
    ca: { bg: "#D4842A", fg: "#2A0A11", ring: "rgba(42,10,17,.35)" },
    es: { bg: "#A8303F", fg: "#F3DFA8", ring: "rgba(243,223,168,.5)" },
    en: { bg: "#5E2A5C", fg: "#F3DFA8", ring: "rgba(243,223,168,.5)" },
    ko: { bg: "#2B4C7E", fg: "#F3DFA8", ring: "rgba(243,223,168,.5)" },
    zh: { bg: "#B8472A", fg: "#F6F0E0", ring: "rgba(246,240,224,.55)" },
    nl: { bg: "#EE8A3C", fg: "#2A0A11", ring: "rgba(42,10,17,.35)" },
    ru: { bg: "#3D5A6C", fg: "#F3DFA8", ring: "rgba(243,223,168,.5)" },
    it: { bg: "#5E7D3A", fg: "#F6F0E0", ring: "rgba(246,240,224,.55)" },
    de: { bg: "#2B2526", fg: "#E2BE66", ring: "rgba(226,190,102,.5)" },
    id: { bg: "#7FC3B8", fg: "#102020", ring: "rgba(16,32,32,.35)" }
  };
  var GHOSTS = ["Comment vas-tu ?", "What’s up?", "Com anem?", "Hoe gaat het?", "¿Qué tal?", "잘 지내요?", "كيف حالك؟", "Як справи?",
    "Hur mår du?", "Kiel vi fartas?", "元気ですか？", "Apa kabar?", "Come stai?", "Как дела?", "你好吗？", "حالت چطوره؟", "Wie geht’s?",
    "Como vai você?", "Ce faci?", "Jak się masz?", "Com estàs?", "Hvernig hefur þú það?", "Ki manière?", "Kaixo!", "Salam!", "Merhaba!", "Jambo!", "Γεια σου!"];
  /* programme : lu depuis programme.js (modifiable sans toucher au code) */
  var PROG = window.KTP_PROGRAMME || {};
  var DAYKEYS = { lundi: "mon", mardi: "tue", mercredi: "wed", jeudi: "thu" };
  var FREQ = { "chaque semaine": "weekly", "1er": "first", "dernier": "last", "1er et 3e": "w13", "2e": "w2", "2e et 4e": "w24", "3e": "w3" };
  function norm(s) { return String(s || "").toLowerCase().replace(/&/g, " et ").replace(/1re|1ère|premier/g, "1er").replace(/\s+/g, " ").trim(); }
  var SCHEDULE = {};
  Object.keys(DAYKEYS).forEach(function (jour) {
    SCHEDULE[DAYKEYS[jour]] = (PROG[jour] || []).map(function (r) {
      var f = FREQ[norm(r.quand)] || null;
      if (!f && window.console) console.warn("programme.js : « quand » non reconnu →", r.quand);
      return [r.langue || "", r.bonjour || "", f, r.nom || "", r.quand || ""];
    });
  });
  var CLOSED = (PROG.fermetures || []).map(String);
  var PDFS = (function () {
    var all = (PROG.pdf || []).filter(function (x) { return x && /^\d{4}-\d{2}$/.test(x[0]); })
      .map(function (x) { return { key: x[0], url: x[1] }; }).sort(function (a, b) { return a.key < b.key ? -1 : 1; });
    var d = new Date(), cur = d.getFullYear() + "-" + pad(d.getMonth() + 1);
    var keep = all.filter(function (x) { return x.key >= cur; });
    return keep.length ? keep : all.slice(-1);
  })();
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var GROUPS = [
    ["activites", ["programme", "rencontres", "musique", "bibliotheque", "jeux", "cours"]],
    ["nous", ["lieu", "association", "participer", "visite"]],
    ["plus", ["histoire", "partenaires", "mentions"]]
  ];
  var PAGE_IMAGES = {
    rencontres: ["LanguesEtCulture.jpg", "gxeneralavido.gif"],
    musique: ["MusiquesDuMonde.jpg", "Concert.gif", "harpe.gif"],
    bibliotheque: ["espacedocu.jpg", "esperantistajlibroj.gif"],
    jeux: ["BarJeux.gif", "Go.gif", "crocauxjeux.jpg"],
    cours: ["LanguesEtCulture.jpg", "guillaume.gif"],
    lieu: ["bar1.jpg", "bar2.jpg", "bar3.jpg", "bar4.jpg", "bar5.jpg", "mezzanine1.gif"],
    association: ["presentation.jpg", "panoramika.gif"],
    participer: ["salle.gif", "Repas.gif"],
    mentions: ["facade.gif"]
  };
  var ALBUM = ["facade.gif", "panoramika.gif", "gxeneralavido.gif", "Bar.gif", "BarJeux.gif", "mezzanine1.gif", "Concert.gif",
    "harpe.gif", "Go.gif", "Repas.gif", "repas2.gif", "salle.gif", "esperantistajlibroj.gif", "guillaume.gif"];
  var PARTNERS = [
    { id: "eife", name: "École Interculturelle de Français (E.I.F.E.)", url: "http://www.eife2f.com/", logo: "eife.png" },
    { id: "eolyon", name: "Espéranto Lyon", url: "https://esperantolyon.org/" },
    { id: "eofrance", name: "Espéranto-France", url: "https://esperanto-france.org/" },
    { id: "eojeunes", name: "Espéranto-Jeunes", url: "https://esperanto-jeunes.org/fr/" },
    { id: "sat", name: "SAT-Amikaro", url: "http://esperanto-sat.info/" },
    { id: "eurokka", name: "Eurokka · Vinilkosmo", url: "http://artista.ikso.net/eurokka/" },
    { id: "ikurso", name: "iKurso", url: "https://ikurso.esperanto-france.org/" },
    { id: "horizons", name: "Horizons", url: "http://www.association-horizons.com" },
    { id: "croc", name: "Croc’aux Jeux", url: "https://www.instagram.com/ludotheque_croc_aux_jeux/", logo: "crocauxjeux.jpg" },
    { id: "mundolingua", name: "Mundolingua · Musée des langues", url: "http://www.mundolingua.org" },
    { id: "zola", name: "L’association pour le cinéma · Le Zola", url: "https://www.lezola.com/infos-pratiques/lassociation-pour-le-cinema/" },
    { id: "lyonculture", name: "Ville de Lyon · Sortir et découvrir", url: "https://www.lyon.fr/sortir-et-decouvrir" },
    { id: "passemural", name: "Passe-mural", url: "http://passe-mural.fr/" },
    { id: "noos", name: "Noos informatique", url: "http://www.noos.ch/" }
  ];
  var INST = [
    { name: "Métropole de Lyon", url: "https://www.grandlyon.com/", logo: "Logo_Metropole_Lyon.png" },
    { name: "Ville de Lyon", url: "https://www.lyon.fr/", logo: "Logo_Ville_de_Lyon.png" }
  ];
  var LINKS = {
    insta: "https://www.instagram.com/kotopolyon/", fb: "https://www.facebook.com/kotopolyon",
    osm: "http://www.openstreetmap.org/node/2340205232", join: "https://www.helloasso.com/associations/mille-et-une-langues"
  };
  var EMAIL = "info@kotopo.net", PHONE = "04 72 07 75 49";

  /* ── état ── */
  var lang = null, pending = null, splashOn = false, raf = 0;
  try { var s = localStorage.getItem(STORE_KEY); if (LANGS.indexOf(s) >= 0) lang = s; } catch (e) {}
  try { var q = new URLSearchParams(location.search).get("lang"); if (LANGS.indexOf(q) >= 0) lang = q; } catch (e) {}

  /* ── utilitaires ── */
  function get(obj, path) { return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj); }
  function t(path) { var v = get(I18N[lang || "fr"], path); return v === undefined ? get(I18N.fr, path) : v; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function href(u) { return u.charAt(0) === "#" ? 'href="' + esc(u) + '"' : 'href="' + esc(u) + '" target="_blank" rel="noopener"'; }
  function md(s) {
    return esc(s)
      .replace(/\[!([^\]]+)\]\(([^)]+)\)/g, function (_, a, u) { return '<a class="btn btn-inline" ' + href(u) + ">" + a + " " + arrow() + "</a>"; })
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, a, u) { return "<a " + href(u) + ">" + a + "</a>"; })
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }
  function arrow() { return '<span aria-hidden="true">' + (isRtl() ? "←" : "→") + "</span>"; }
  function isRtl() { return t("meta.dir") === "rtl"; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function word() { return 'K<i>o</i>T<i>o</i>P<i>o</i>'; }
  function stamp(src, cls, cap) {
    return '<div class="stamp-wrap ' + (cls || "") + '"><figure class="stamp" style="margin:0"><img src="' + IMG + src + '" alt="" loading="lazy">' +
      (cap ? "<figcaption>" + cap + "</figcaption>" : "") + "</figure></div>";
  }
  var ICON = {
    insta: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>',
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M13.6 21.5v-7.7h2.6l.4-3h-3V8.9c0-.9.3-1.5 1.5-1.5h1.6V4.7c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6v7.7z"/></svg>',
    chev: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3.2 3 15.8 0 19M12 2.5c-3 3.2-3 15.8 0 19"/></svg>',
    burger: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 5l14 14M19 5L5 19"/></svg>'
  };
  function postmark() {
    return '<div class="postmark" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="pm" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1 -88 0"/></defs>' +
      '<circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      '<text font-family="Space Mono, monospace" font-size="9.5" letter-spacing="2.6" fill="currentColor"><textPath href="#pm">KOTOPO · LYON 1ER · MILLE ET UNE LANGUES ·</textPath></text>' +
      '<text x="60" y="57" text-anchor="middle" font-family="Gloock, serif" font-size="19" fill="currentColor">1999</text>' +
      '<text x="60" y="73" text-anchor="middle" font-family="Space Mono, monospace" font-size="7" letter-spacing="1.5" fill="currentColor">14 R. LEYNAUD</text></svg></div>';
  }

  /* ── coquille : en-tête + pied ── */
  function renderHeader() {
    var navHtml = GROUPS.map(function (g, i) {
      return '<div class="nav-group"><button class="nav-btn" id="nb-' + g[0] + '" aria-expanded="false" aria-controls="dd-' + g[0] + '">' +
        esc(t("ui.groups." + g[0])) + ICON.chev + '</button><div class="drop" id="dd-' + g[0] + '" hidden>' +
        g[1].map(function (r) { return '<a href="#' + r + '" data-r="' + r + '">' + esc(t("ui.nav." + r)) + "</a>"; }).join("") + "</div></div>";
    }).join("");
    $("#sign").innerHTML = '<div class="wrap sign-in">' +
      '<a class="plaque" href="#accueil" aria-label="KoToPo — ' + esc(t("ui.nav.accueil")) + '"><b>' + word() + "</b><span>" + esc(t("ui.tagline")) + "</span></a>" +
      '<nav class="nav" aria-label="Navigation">' + navHtml + "</nav>" +
      '<div class="actions"><a class="btn btn-gold" ' + href(LINKS.join) + ">" + esc(t("ui.join")) + "</a>" +
      '<a class="soc-ico" ' + href(LINKS.insta) + ' aria-label="Instagram">' + ICON.insta + '</a><a class="soc-ico" ' + href(LINKS.fb) + ' aria-label="Facebook">' + ICON.fb + '</a>' +
      '<a class="btn btn-ghost lang-btn" href="#langues" title="' + esc(t("ui.changeLang")) + '">' + ICON.globe + '<span class="lbl">' + (lang || "fr").toUpperCase() + "</span></a>" +
      '<button class="btn btn-ghost burger" id="burger" aria-label="' + esc(t("ui.menu")) + '">' + ICON.burger + "</button></div></div>";

    $("#mnav").innerHTML = '<div class="mnav-top"><span class="plaque"><b>' + word() + '</b></span><button class="btn btn-ghost" id="mclose">' + ICON.x + esc(t("ui.close")) + "</button></div>" +
      '<a href="#accueil" data-r="accueil">' + esc(t("ui.nav.accueil")) + "</a>" +
      GROUPS.map(function (g) {
        return "<h2>" + esc(t("ui.groups." + g[0])) + "</h2>" + g[1].map(function (r) { return '<a href="#' + r + '" data-r="' + r + '">' + esc(t("ui.nav." + r)) + "</a>"; }).join("");
      }).join("") + '<h2>' + esc(t("ui.changeLang")) + '</h2><a href="#langues">' + ICON.globe.replace("<svg", '<svg style="width:22px;height:22px;display:inline;vertical-align:-3px"') + " " + esc(t("meta.name")) + "</a>";

    GROUPS.forEach(function (g) {
      var b = $("#nb-" + g[0]), d = $("#dd-" + g[0]);
      b.addEventListener("click", function (e) { e.stopPropagation(); var open = b.getAttribute("aria-expanded") === "true"; closeDrops(); if (!open) { b.setAttribute("aria-expanded", "true"); d.hidden = false; } });
    });
    $("#burger").addEventListener("click", function () { $("#mnav").hidden = false; document.body.style.overflow = "hidden"; $("#mclose").focus(); });
    $("#mclose").addEventListener("click", closeMnav);
  }
  function closeDrops() { document.querySelectorAll(".nav-btn").forEach(function (b) { b.setAttribute("aria-expanded", "false"); }); document.querySelectorAll(".drop").forEach(function (d) { d.hidden = true; }); }
  function closeMnav() { $("#mnav").hidden = true; document.body.style.overflow = ""; }
  document.addEventListener("click", function (e) { if (!e.target.closest(".nav-group")) closeDrops(); });

  function renderFooter() {
    var fw = FOLLOW[lang] || FOLLOW.fr;
    $("#foot").innerHTML = '<div class="wrap"><section class="follow" aria-labelledby="follow-t"><div class="follow-txt"><h2 id="follow-t">' + esc(fw[0]) + "</h2><p>" + esc(fw[1]) + "</p></div>" +
      '<div class="follow-links"><a class="soc soc-ig" ' + href(LINKS.insta) + ">" + ICON.insta + '<span><b>Instagram</b><small>@kotopolyon</small></span></a>' +
      '<a class="soc soc-fb" ' + href(LINKS.fb) + ">" + ICON.fb + '<span><b>Facebook</b><small>KoToPo Lyon</small></span></a></div></section>' +
      '<div class="foot-grid">' +
      '<div><div class="big">' + word() + '</div><p style="margin-top:.8rem;max-width:34ch">' + esc(t("ui.footerNote")) + "</p>" +
      "</div>" +
      "<div><h2>" + esc(t("ui.address")) + "</h2><p>14 rue Leynaud<br>69001 Lyon</p><p style=\"margin-top:.5rem\">" + esc(t("ui.metro")) + " · " + esc(t("ui.metroVal")) + "</p>" +
      '<p style="margin-top:.5rem"><a href="tel:+33472077549" style="display:inline">' + PHONE + '</a><br><a href="mailto:' + EMAIL + '" style="display:inline">' + EMAIL + "</a></p></div>" +
      "<div><h2>" + esc(t("ui.hours")) + "</h2><p>" + esc(t("ui.hoursVal")) + '</p><p style="margin-top:.5rem">' + esc(t("ui.hoursVal2")) + "</p></div>" +
      "<div><h2>" + esc(t("ui.groups.plus")) + "</h2>" + ["visite", "participer", "histoire", "partenaires", "mentions"].map(function (r) { return '<a href="#' + r + '">' + esc(t("ui.nav." + r)) + "</a>"; }).join("") + "</div>" +
      '</div><div class="legal"><span>© Mille et une langues · 1997 – ' + new Date().getFullYear() + ' · Siret 424 360 626 00016</span><a href="#mentions">' + esc(t("ui.nav.mentions")) + '</a>' + SIGN + "</div></div>";
  }

  function ticker() {
    var items = GHOSTS.concat(GHOSTS).map(function (g) { return "<span>" + esc(g) + "</span>"; }).join("");
    return '<div class="ticker" aria-hidden="true"><div class="ticker-track">' + items + "</div></div>";
  }
  function infoTicket() {
    return '<dl class="ticket">' +
      '<div><dt class="mono">' + esc(t("ui.address")) + "</dt><dd>14 rue Leynaud, Lyon 1er<small>" + esc(t("ui.metro")) + " " + esc(t("ui.metroVal")) + "</small></dd></div>" +
      '<div><dt class="mono">' + esc(t("ui.phone")) + '</dt><dd><a href="tel:+33472077549">' + PHONE + "</a></dd></div>" +
      '<div><dt class="mono">' + esc(t("ui.email")) + '</dt><dd><a href="mailto:' + EMAIL + '">' + EMAIL + '</a><button class="copy" data-copy="' + EMAIL + '">' + esc(t("ui.copy")) + "</button></dd></div>" +
      '<div><dt class="mono">' + esc(t("ui.hours")) + "</dt><dd>" + esc(t("ui.hoursVal")) + "<small>" + esc(t("ui.hoursVal2")) + "</small></dd></div></dl>";
  }

  /* ── « Ce soir au KoToPo » ── */
  function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function greetAttrs(c) { return (c === "lsf" || c === "sc" || !c ? "" : ' lang="' + esc(c) + '"') + (c === "fa" ? ' dir="rtl"' : ' dir="ltr"'); }
  function langName(e) { return t("langNames." + e[0]) || e[3] || e[0]; }
  function monthLabel(key) {
    var y = key.slice(0, 4), m = +key.slice(5, 7) - 1, n = t("now");
    return n && n.months ? fmt(n.month, { m: n.months[m], y: y }) : key;
  }
  function occurs(f, date) {
    var d = date.getDate(), n = Math.ceil(d / 7), last = d + 7 > new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    return f === "weekly" || (f === "first" && n === 1) || (f === "last" && last) || (f === "w13" && (n === 1 || n === 3)) ||
      (f === "w2" && n === 2) || (f === "w24" && (n === 2 || n === 4)) || (f === "w3" && n === 3);
  }
  function nextMeet() {
    var now = new Date();
    for (var i = 0; i < 35; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      if (i === 0 && now.getHours() >= 22) continue; // trop tard pour ce soir
      var k = ["", "mon", "tue", "wed", "thu"][d.getDay()];
      if (!k || CLOSED.indexOf(d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())) >= 0) continue;
      var ev = (SCHEDULE[k] || []).filter(function (e) { return e[2] && occurs(e[2], d); });
      if (ev.length) return { i: i, d: d, k: k, ev: ev };
    }
    return null;
  }
  function tonight() {
    var m = nextMeet(), n = t("now");
    if (!m || !n) return "";
    var label = m.i === 0 ? n.tonight : m.i === 1 ? n.tomorrow : n.next;
    var date = fmt(n.date, { wd: t("days." + m.k), d: m.d.getDate(), m: n.monthsOf[m.d.getMonth()] });
    return '<section class="slate-wrap"><div class="wrap"><div class="slate' + (m.i === 0 ? " live" : "") + '">' +
      '<div class="slate-head"><span class="mono">' + esc(date) + "</span><h2>" + esc(label) + "</h2></div>" +
      '<ul class="slate-list">' + m.ev.map(function (e) {
        return '<li><span class="greet"' + greetAttrs(e[0]) + ">" + esc(e[1]) + '</span><span class="lname">' + esc(langName(e)) +
          '</span><span class="hr mono">' + esc(fmt(n.hour, { h: e[2] === "weekly" ? 19 : 20 })) + "</span></li>";
      }).join("") + "</ul>" +
      '<a class="slate-link mono" href="#programme">' + esc(n.see) + " " + arrow() + "</a></div></div></section>";
  }

  /* ── pages ── */
  function hero(k, title, lead, side, extra) {
    return '<section class="hero"><div class="wrap"><div class="hero-grid' + (side ? "" : " solo") + '"><div>' +
      '<div class="kicker mono">' + esc(k) + "</div><h1>" + md(title) + "</h1>" + (lead ? '<p class="lead">' + md(lead) + "</p>" : "") + (extra || "") +
      "</div>" + (side || "") + "</div></div></section>";
  }

  function pageHome() {
    var h = t("home");
    var colors = ["c1", "c2", "c3", "c4", "c5", "c6"];
    var side = '<div style="position:relative;max-width:520px;justify-self:center;width:100%">' + stamp("kotopo-poursite1.JPG", "tilt-r", "<span>KoToPo</span><span>14 rue Leynaud</span>") + postmark() + "</div>";
    return tonight() + '<section class="hero"><div class="wrap"><div class="hero-grid"><div>' +
      '<div class="kicker mono">' + esc(h.kicker) + "</div><h1>" + esc(h.title) + '</h1><p class="lead">' + esc(h.lead) + "</p>" +
      '<div class="hero-cta"><a class="btn btn-wood" href="#programme">' + esc(h.ctaProg) + " " + arrow() + '</a><a class="btn btn-line" href="#visite">' + esc(h.ctaVisit) + "</a></div>" +
      "</div>" + side + "</div>" + infoTicket() + "</div></section>" + ticker() +
      '<section class="block"><div class="wrap"><div class="block-head"><h2>' + esc(h.isTitle) + "</h2><p>" + esc(h.isSub) + '</p></div><div class="signs">' +
      h.spaces.map(function (s, i) {
        return '<a class="enamel ' + colors[i] + '" href="#' + s.to + '"><span class="mono"><span>' + esc(t("ui.nav." + s.to)) + "</span>" + arrow() + "</span><h3>" + esc(s.t) + "</h3></a>";
      }).join("") + "</div></div></section>" +
      '<section class="block"><div class="wrap split"><div><h2 style="font-size:var(--step-3);margin-bottom:1.5rem">' + esc(h.progTitle) + '</h2><ul class="checklist">' +
      h.prog.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ul><div class="hero-cta"><a class="btn btn-wood" href="#programme">' + esc(h.ctaProg) + " " + arrow() + "</a></div></div>" +
      '<div class="stamp-pair">' + stamp("LanguesEtCulture.jpg", "tilt-l") + stamp("ProduitsDuMonde.jpg", "tilt-r") + stamp("Concert.gif", "tilt-r") + stamp("BarJeux.gif", "tilt-l") + "</div></div></section>" +
      '<section class="block"><div class="wrap split"><div class="stamp-pair">' + stamp("MusiquesDuMonde.jpg", "tilt-r") + stamp("presentation.jpg", "tilt-l") + "</div>" +
      '<div class="sec"><div class="kicker mono">Mille et une langues</div><h2 style="font-size:var(--step-3)">' + esc(h.assoTitle) + "</h2>" +
      h.asso.map(function (p) { return "<p>" + md(p) + "</p>"; }).join("") +
      '<div class="hero-cta" style="margin-top:.6rem"><a class="btn btn-wood" href="#association">' + esc(h.assoMore) + " " + arrow() + '</a><a class="btn btn-line" ' + href(LINKS.insta) + '>Instagram</a><a class="btn btn-line" ' + href(LINKS.fb) + ">Facebook</a></div></div></div></section>";
  }

  function pageGeneric(route) {
    var p = t("pages." + route);
    var imgs = PAGE_IMAGES[route] || [];
    var group = GROUPS.filter(function (g) { return g[1].indexOf(route) >= 0; })[0];
    var secs = p.sections.map(function (s) {
      var cls = "sec" + (s.box ? " box" : "") + (s.quote ? " quote" : "");
      var body = (s.p || []).map(function (x) { return "<p>" + md(x) + "</p>"; }).join("");
      var list = s.ul ? "<ul>" + s.ul.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + "</ul>" : "";
      var order = (s.p && s.ul && !s.quote) ? list + body : body + list;
      return '<section class="' + cls + '"><h2>' + md(s.h) + (s.tag ? '<span class="tag">' + esc(s.tag) + "</span>" : "") + "</h2>" + order + "</section>";
    }).join("");
    var aside = '<aside class="aside">' + imgs.map(function (src, i) { return stamp(src, i % 2 ? "tilt-r" : "tilt-l"); }).join("") +
      (group ? '<div class="aside-card"><h3>' + esc(t("ui.groups." + group[0])) + "</h3>" + group[1].filter(function (r) { return r !== route; })
        .map(function (r) { return '<a href="#' + r + '">' + esc(t("ui.nav." + r)) + "</a>"; }).join("") + "</div>" : "") + "</aside>";
    return hero(p.kicker, p.title, p.lead) + (route === "bibliotheque" ? catalogueBlock() : "") + '<div class="wrap page-body"><div class="prose">' + secs + "</div>" + aside + "</div>";
  }

  function pageProgramme() {
    var p = t("programme");
    var days = ["mon", "tue", "wed", "thu"];
    var side = '<div style="max-width:380px;justify-self:center;width:100%">' + stamp("gxeneralavido.gif", "tilt-r") + "</div>";
    return hero(p.kicker, p.title, p.lead, side, '<ul class="facts">' + p.facts.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>") +
      '<section class="block"><div class="wrap"><div class="block-head"><h2>' + esc(p.pdfTitle) + '</h2></div><div class="tickets">' +
      PDFS.map(function (d) {
        return '<a class="pdf" ' + href(d.url) + '><div class="stub">PDF · ' + d.key + '</div><div class="body"><span class="mono">' + esc(p.pdfLabel) + "</span><strong>" + esc(monthLabel(d.key)) + "</strong></div></a>";
      }).join("") + "</div></div></section>" +
      '<section class="block"><div class="wrap"><div class="block-head"><h2>' + esc(p.weekTitle) + '</h2><p>' + md(p.weekLead) + '</p></div><div class="week">' +
      days.map(function (d) {
        return '<div class="day"><h3>' + esc(t("days." + d)) + "<small>" + SCHEDULE[d].length + '</small></h3><ul>' + SCHEDULE[d].map(function (e) {
          return '<li class="' + (e[2] || "") + '"><span class="greet"' + greetAttrs(e[0]) + ">" + esc(e[1]) + '</span><span class="lname">' + esc(langName(e)) + '</span><span class="when">' + esc(e[2] ? t("freq." + e[2]) : e[4]) + "</span></li>";
        }).join("") + "</ul></div>";
      }).join("") + '</div><p class="note">' + esc(p.weekNote) + "</p></div></section>" +
      '<section class="block"><div class="wrap"><div class="block-head"><h2>' + esc(p.otherTitle) + '</h2></div><div class="others">' +
      p.other.map(function (o) { return '<div class="other"><h3>' + esc(o.t) + "</h3><p>" + esc(o.d) + '</p><span class="when">' + esc(o.w) + "</span></div>"; }).join("") +
      "</div></div></section>" +
      '<section class="block"><div class="wrap split"><div class="sec"><h2 style="font-size:var(--step-3)">' + esc(p.showsTitle) + "</h2>" + p.shows.map(function (x) { return "<p>" + md(x) + "</p>"; }).join("") + "</div>" +
      '<div class="stamp-pair">' + stamp("Concert.gif", "tilt-l") + stamp("harpe.gif", "tilt-r") + "</div></div></section>";
  }

  function pageVisite() {
    var v = t("visite");
    return hero(v.kicker, v.title, v.lead) + '<div class="wrap visit"><div><dl class="card-list">' +
      '<div><dt class="mono">' + esc(t("ui.address")) + "</dt><dd>14 rue Leynaud · 69001 Lyon</dd></div>" +
      '<div><dt class="mono">' + esc(t("ui.metro")) + "</dt><dd>" + esc(t("ui.metroVal")) + "</dd></div>" +
      '<div><dt class="mono">' + esc(t("ui.phone")) + '</dt><dd><a href="tel:+33472077549">' + PHONE + "</a></dd></div>" +
      '<div><dt class="mono">' + esc(v.writeUs) + '</dt><dd><a href="mailto:' + EMAIL + '">' + EMAIL + '</a><button class="copy" data-copy="' + EMAIL + '">' + esc(t("ui.copy")) + "</button></dd></div>" +
      '<div><dt class="mono">' + esc(t("ui.hours")) + "</dt><dd>" + esc(t("ui.hoursVal")) + '<br><span style="color:var(--ink-soft);font-size:.95rem">' + esc(t("ui.hoursVal2")) + "</span></dd></div>" +
      '<div><dt class="mono">' + esc(v.siret) + "</dt><dd>424 360 626 00016</dd></div></dl>" +
      '<p style="margin-top:1.4rem">' + esc(v.facebook) + '</p><div class="socials"><a class="btn btn-line" ' + href(LINKS.insta) + '>Instagram</a><a class="btn btn-line" ' + href(LINKS.fb) + ">Facebook</a></div></div>" +
      '<div><h2 style="font-size:var(--step-2);margin-bottom:1rem">' + esc(v.mapTitle) + "</h2>" + stamp("plan.jpg", "tilt-r", "<span>14 rue Leynaud</span><span>Lyon 1er</span>") +
      '<div class="hero-cta"><a class="btn btn-wood" ' + href(LINKS.osm) + ">" + esc(v.mapLink) + " " + arrow() + "</a></div>" +
      '<div style="margin-top:2rem;max-width:420px">' + stamp("kotopo-poursite1.JPG", "tilt-l") + "</div></div></div>";
  }

  function pagePartenaires() {
    var p = t("partenaires");
    return hero(p.kicker, p.title, null) + '<section class="block"><div class="wrap"><div class="block-head"><h2>' + esc(p.culturalTitle) + '</h2></div><div class="partners">' +
      PARTNERS.map(function (x) {
        return '<article class="partner">' + (x.logo ? '<img src="' + IMG + x.logo + '" alt="' + esc(x.name) + '" loading="lazy">' : "") + "<h3>" + esc(x.name) + "</h3><p>" + esc(p.items[x.id] || "") +
          '</p><a class="mono" ' + href(x.url) + ">" + esc(t("ui.website")) + " " + arrow() + "</a></article>";
      }).join("") + '</div></div></section><section class="block"><div class="wrap"><div class="block-head"><h2>' + esc(p.instTitle) + "</h2><p>" + esc(p.instLead) + '</p></div><div class="inst">' +
      INST.map(function (x) { return "<a " + href(x.url) + '><img src="' + IMG + x.logo + '" alt="' + esc(x.name) + '"></a>'; }).join("") + "</div></div></section>";
  }

  var histState = { y: "all", k: "all" };
  function pageHistoire() {
    var h = t("histoire");
    return hero(h.kicker, h.title, h.lead) +
      '<section class="block"><div class="wrap"><div class="block-head"><h2>' + esc(h.galleryTitle) + '</h2></div><div class="album">' +
      ALBUM.map(function (src, i) { return '<button data-zoom="' + src + '" aria-label="' + esc(h.galleryTitle) + " " + (i + 1) + '">' + stamp(src) + "</button>"; }).join("") +
      '</div></div></section><section class="block"><div class="wrap"><div class="block-head"><h2>' + esc(h.archiveTitle) + "</h2><p>" + esc(h.archiveNote) + "</p></div>" +
      '<div id="hfilters"></div><div class="timeline" id="timeline"></div><p class="note">' + esc(h.gap) + "</p></div></section>";
  }
  function drawHistory() {
    var h = t("histoire"), box = $("#timeline"); if (!box) return;
    var kinds = {}; ARCH.forEach(function (y) { y.ev.forEach(function (e) { kinds[e.k] = (kinds[e.k] || 0) + 1; }); });
    var kindList = Object.keys(kinds).sort(function (a, b) { return kinds[b] - kinds[a]; });
    $("#hfilters").innerHTML = '<div class="years" role="group">' + ["all"].concat(ARCH.map(function (y) { return String(y.y); })).map(function (y) {
      return '<button class="chip" data-y="' + y + '" aria-pressed="' + (histState.y === y) + '">' + (y === "all" ? esc(h.all) : y) + "</button>";
    }).join("") + '</div><div class="years" role="group">' + ["all"].concat(kindList).map(function (k) {
      return '<button class="chip" data-k="' + esc(k) + '" aria-pressed="' + (histState.k === k) + '">' + (k === "all" ? esc(h.all) : esc(t("types." + k) || k) + " · " + kinds[k]) + "</button>";
    }).join("") + "</div>";
    box.innerHTML = ARCH.filter(function (y) { return histState.y === "all" || String(y.y) === histState.y; }).map(function (y) {
      var ev = y.ev.filter(function (e) { return histState.k === "all" || e.k === histState.k; });
      if (!ev.length) return "";
      return '<div class="year"><h3>' + y.y + '</h3><ul class="events" lang="fr">' + ev.map(function (e) {
        return '<li><span class="d">' + esc(e.d) + '</span><span><span class="k k-' + esc(e.k.split(" ")[0]) + '" lang="' + lang + '">' + esc(t("types." + e.k) || e.k) + "</span>" + esc(e.t) + "</span></li>";
      }).join("") + "</ul></div>";
    }).join("");
  }

  /* ───────── Catalogue de la bibliothèque : recherche dans data/catalogue.json (chargé à la demande) ───────── */
  var CAT_UI = {
    fr: { h: "Chercher un livre", lead: "{n} ouvrages de notre catalogue. Tapez un titre, un auteur ou une langue.", ph: "Titre, auteur, langue…", shelf: "Rayon", lng: "Langue", all: "Tous", res: "{n} ouvrages", one: "1 ouvrage", none: "Aucun livre trouvé. Essayez un autre mot, ou demandez au bar !", more: "Afficher plus", cote: "Cote", load: "Chargement du catalogue…", err: "Le catalogue n’a pas pu être chargé.", note: "D’après le catalogue de la bibliothèque. Demandez au bar si un livre est disponible.", reset: "Effacer",
      shelves: { "L.1": "Littérature", "L.2": "Jeunesse", "L.3": "CD et DVD", M: "Méthodes de langue", D: "Dictionnaires", K: "Linguistique", C: "Civilisations", G: "Voyages et atlas" } },
    en: { h: "Find a book", lead: "{n} titles in our catalogue. Type a title, an author or a language.", ph: "Title, author, language…", shelf: "Section", lng: "Language", all: "All", res: "{n} titles", one: "1 title", none: "No book found. Try another word, or ask at the bar!", more: "Show more", cote: "Shelf mark", load: "Loading the catalogue…", err: "The catalogue could not be loaded.", note: "From the library catalogue. Ask at the bar whether a book is available.", reset: "Clear",
      shelves: { "L.1": "Literature", "L.2": "Children", "L.3": "CDs and DVDs", M: "Language courses", D: "Dictionaries", K: "Linguistics", C: "Cultures", G: "Travel and atlases" } },
    es: { h: "Buscar un libro", lead: "{n} obras en nuestro catálogo. Escribe un título, un autor o un idioma.", ph: "Título, autor, idioma…", shelf: "Sección", lng: "Idioma", all: "Todos", res: "{n} obras", one: "1 obra", none: "Ningún libro encontrado. Prueba otra palabra o pregunta en la barra.", more: "Ver más", cote: "Signatura", load: "Cargando el catálogo…", err: "No se pudo cargar el catálogo.", note: "Según el catálogo de la biblioteca. Pregunta en la barra si un libro está disponible.", reset: "Borrar",
      shelves: { "L.1": "Literatura", "L.2": "Infantil", "L.3": "CD y DVD", M: "Métodos de idiomas", D: "Diccionarios", K: "Lingüística", C: "Culturas", G: "Viajes y atlas" } },
    it: { h: "Cerca un libro", lead: "{n} opere nel nostro catalogo. Scrivi un titolo, un autore o una lingua.", ph: "Titolo, autore, lingua…", shelf: "Sezione", lng: "Lingua", all: "Tutti", res: "{n} opere", one: "1 opera", none: "Nessun libro trovato. Prova un’altra parola o chiedi al bar!", more: "Mostra altri", cote: "Collocazione", load: "Caricamento del catalogo…", err: "Impossibile caricare il catalogo.", note: "Dal catalogo della biblioteca. Chiedi al bar se un libro è disponibile.", reset: "Cancella",
      shelves: { "L.1": "Letteratura", "L.2": "Ragazzi", "L.3": "CD e DVD", M: "Corsi di lingua", D: "Dizionari", K: "Linguistica", C: "Culture", G: "Viaggi e atlanti" } },
    eo: { h: "Serĉi libron", lead: "{n} verkoj en nia katalogo. Tajpu titolon, aŭtoron aŭ lingvon.", ph: "Titolo, aŭtoro, lingvo…", shelf: "Breto", lng: "Lingvo", all: "Ĉiuj", res: "{n} verkoj", one: "1 verko", none: "Neniu libro trovita. Provu alian vorton aŭ demandu ĉe la drinkejo!", more: "Montri pli", cote: "Signo", load: "Ŝargado de la katalogo…", err: "La katalogo ne ŝargiĝis.", note: "Laŭ la katalogo de la biblioteko. Demandu ĉe la drinkejo, ĉu libro disponeblas.", reset: "Viŝi",
      shelves: { "L.1": "Literaturo", "L.2": "Por infanoj", "L.3": "KD kaj DVD", M: "Lingvaj metodoj", D: "Vortaroj", K: "Lingvistiko", C: "Kulturoj", G: "Vojaĝoj kaj atlasoj" } },
    ca: { h: "Cercar un llibre", lead: "{n} obres al nostre catàleg. Escriu un títol, un autor o una llengua.", ph: "Títol, autor, llengua…", shelf: "Secció", lng: "Llengua", all: "Tots", res: "{n} obres", one: "1 obra", none: "Cap llibre trobat. Prova una altra paraula o pregunta a la barra!", more: "Mostra’n més", cote: "Signatura", load: "Carregant el catàleg…", err: "No s’ha pogut carregar el catàleg.", note: "Segons el catàleg de la biblioteca. Pregunta a la barra si un llibre està disponible.", reset: "Esborra",
      shelves: { "L.1": "Literatura", "L.2": "Infantil", "L.3": "CD i DVD", M: "Mètodes de llengua", D: "Diccionaris", K: "Lingüística", C: "Cultures", G: "Viatges i atles" } },
    nl: { h: "Een boek zoeken", lead: "{n} werken in onze catalogus. Typ een titel, een auteur of een taal.", ph: "Titel, auteur, taal…", shelf: "Afdeling", lng: "Taal", all: "Alle", res: "{n} werken", one: "1 werk", none: "Geen boek gevonden. Probeer een ander woord of vraag het aan de bar!", more: "Meer tonen", cote: "Plaatsnummer", load: "Catalogus laden…", err: "De catalogus kon niet worden geladen.", note: "Volgens de bibliotheekcatalogus. Vraag aan de bar of een boek beschikbaar is.", reset: "Wissen",
      shelves: { "L.1": "Literatuur", "L.2": "Kinderboeken", "L.3": "Cd’s en dvd’s", M: "Taalmethodes", D: "Woordenboeken", K: "Taalkunde", C: "Culturen", G: "Reizen en atlassen" } },
    ko: { h: "책 찾기", lead: "도서 목록에 {n}권이 있습니다. 제목, 저자 또는 언어를 입력하세요.", ph: "제목, 저자, 언어…", shelf: "분류", lng: "언어", all: "전체", res: "{n}권", one: "1권", none: "찾는 책이 없습니다. 다른 단어로 찾거나 바에 물어보세요!", more: "더 보기", cote: "청구기호", load: "목록을 불러오는 중…", err: "목록을 불러오지 못했습니다.", note: "도서관 목록 기준입니다. 대출 가능 여부는 바에 문의하세요.", reset: "지우기",
      shelves: { "L.1": "문학", "L.2": "어린이", "L.3": "CD·DVD", M: "어학 교재", D: "사전", K: "언어학", C: "문화", G: "여행·지도" } },
    ar: { h: "ابحث عن كتاب", lead: "{n} كتابًا في فهرسنا. اكتب عنوانًا أو اسم مؤلف أو لغة.", ph: "العنوان، المؤلف، اللغة…", shelf: "القسم", lng: "اللغة", all: "الكل", res: "{n} كتابًا", one: "كتاب واحد", none: "لم يُعثر على أي كتاب. جرّب كلمة أخرى أو اسأل في البار!", more: "عرض المزيد", cote: "رمز الرف", load: "جارٍ تحميل الفهرس…", err: "تعذّر تحميل الفهرس.", note: "وفق فهرس المكتبة. اسأل في البار إن كان الكتاب متاحًا.", reset: "مسح",
      shelves: { "L.1": "أدب", "L.2": "كتب الأطفال", "L.3": "أقراص CD وDVD", M: "مناهج تعلّم اللغات", D: "قواميس", K: "لسانيات", C: "ثقافات", G: "سفر وأطالس" } },
    ru: { h: "Найти книгу", lead: "{n} изданий в нашем каталоге. Введите название, автора или язык.", ph: "Название, автор, язык…", shelf: "Раздел", lng: "Язык", all: "Все", res: "Найдено: {n}", one: "Найдено: 1", none: "Ничего не найдено. Попробуйте другое слово или спросите в баре!", more: "Показать ещё", cote: "Шифр", load: "Загрузка каталога…", err: "Не удалось загрузить каталог.", note: "По каталогу библиотеки. О наличии книги спросите в баре.", reset: "Очистить",
      shelves: { "L.1": "Литература", "L.2": "Детские книги", "L.3": "CD и DVD", M: "Учебники языка", D: "Словари", K: "Лингвистика", C: "Культуры", G: "Путешествия и атласы" } },
    zh: { h: "查找图书", lead: "目录中共有 {n} 本书。输入书名、作者或语言。", ph: "书名、作者、语言…", shelf: "类别", lng: "语言", all: "全部", res: "{n} 本", one: "1 本", none: "没有找到图书。换个词试试，或到吧台询问！", more: "显示更多", cote: "索书号", load: "正在加载目录…", err: "目录加载失败。", note: "依据图书馆目录。图书是否可借，请到吧台询问。", reset: "清除",
      shelves: { "L.1": "文学", "L.2": "儿童读物", "L.3": "CD 和 DVD", M: "语言教材", D: "词典", K: "语言学", C: "文化", G: "旅行与地图" } },
    de: { h: "Ein Buch suchen", lead: "{n} Werke in unserem Katalog. Tippe einen Titel, einen Autor oder eine Sprache.", ph: "Titel, Autor, Sprache…", shelf: "Bereich", lng: "Sprache", all: "Alle", res: "{n} Werke", one: "1 Werk", none: "Kein Buch gefunden. Versuch ein anderes Wort oder frag an der Bar!", more: "Mehr anzeigen", cote: "Signatur", load: "Katalog wird geladen…", err: "Der Katalog konnte nicht geladen werden.", note: "Laut Bibliothekskatalog. Frag an der Bar, ob ein Buch verfügbar ist.", reset: "Löschen",
      shelves: { "L.1": "Literatur", "L.2": "Kinderbücher", "L.3": "CDs und DVDs", M: "Sprachkurse", D: "Wörterbücher", K: "Linguistik", C: "Kulturen", G: "Reisen und Atlanten" } },
    id: { h: "Cari buku", lead: "{n} judul di katalog kami. Ketik judul, penulis, atau bahasa.", ph: "Judul, penulis, bahasa…", shelf: "Rak", lng: "Bahasa", all: "Semua", res: "{n} judul", one: "1 judul", none: "Buku tidak ditemukan. Coba kata lain atau tanyakan di bar!", more: "Tampilkan lagi", cote: "Nomor rak", load: "Memuat katalog…", err: "Katalog tidak dapat dimuat.", note: "Menurut katalog perpustakaan. Tanyakan di bar apakah buku tersedia.", reset: "Hapus",
      shelves: { "L.1": "Sastra", "L.2": "Buku anak", "L.3": "CD dan DVD", M: "Kursus bahasa", D: "Kamus", K: "Linguistik", C: "Budaya", G: "Perjalanan dan atlas" } }
  };
  var SHELF_ORDER = ["L.1", "M", "D", "C", "G", "L.2", "K", "L.3"];
  /* codes du catalogue → codes ISO, pour nommer les langues dans la langue du visiteur */
  var CAT_ISO = { ALL: "de", ANG: "en", ENG: "en", ARA: "ar", BUL: "bg", CAT: "ca", CHI: "zh", COR: "ko", ESP: "eo", GRE: "el", HIS: "es", ITA: "it", JAP: "ja", NEE: "nl", POL: "pl", POR: "pt", ROU: "ro", RUS: "ru", SUE: "sv", TCH: "cs", SLO: "sk", TUR: "tr", FIN: "fi", FRA: "fr", HON: "hu", UKR: "uk", CRO: "hr", HIN: "hi", LAT: "la", VIE: "vi", KHM: "km", NOR: "no", OCC: "oc", HEB: "he", BEN: "bn", IND: "id", ROM: "rom" };
  var cat = { data: null, q: "", shelf: "", lng: "", limit: 60, loading: false };
  function cu() { return CAT_UI[lang] || CAT_UI.fr; }
  function shelfOf(b) { var t = b[0]; return /^D\./.test(t) ? "D" : /^G\./.test(t) ? "G" : t; }
  function isLangShelf(s) { return s === "L.1" || s === "L.2" || s === "L.3" || s === "M" || s === "D" || s === "K"; }
  var dnCache = {};
  function langLabel(code) {
    var iso = CAT_ISO[code]; if (!iso) return code;
    try {
      var dn = dnCache[lang] || (dnCache[lang] = new Intl.DisplayNames([lang || "fr"], { type: "language" }));
      var n = dn.of(iso); return n && n !== iso ? n.charAt(0).toLocaleUpperCase(lang) + n.slice(1) : code;
    } catch (e) { return code; }
  }
  function fold(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function catalogueBlock() {
    var u = cu();
    return '<section class="block cat" id="catalogue" aria-labelledby="cat-h"><div class="wrap">' +
      '<div class="cat-head"><div><h2 id="cat-h">' + esc(u.h) + '</h2><p id="cat-lead">' + esc(u.load) + "</p></div>" +
      '<label class="cat-search"><span class="sr">' + esc(u.ph) + '</span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>' +
      '<input id="cat-q" type="search" autocomplete="off" placeholder="' + esc(u.ph) + '"><button type="button" id="cat-x" class="cat-x" hidden>' + esc(u.reset) + "</button></label></div>" +
      '<div class="cat-filters"><div class="cat-shelves" id="cat-shelves" role="group" aria-label="' + esc(u.shelf) + '"></div>' +
      '<label class="cat-lang"><span>' + esc(u.lng) + '</span><select id="cat-l"><option value="">' + esc(u.all) + "</option></select></label></div>" +
      '<p class="cat-count" id="cat-count" aria-live="polite"></p><ol class="cat-list" id="cat-list"></ol>' +
      '<div class="cat-foot"><button type="button" class="btn btn-line" id="cat-more" hidden>' + esc(u.more) + '</button><p class="note">' + esc(u.note) + "</p></div></div></section>";
  }
  function initCatalogue() {
    if (!$("#catalogue")) return;
    if (cat.data) return setupCatalogue();
    if (window.KTP_CATALOGUE) { cat.data = window.KTP_CATALOGUE; return setupCatalogue(); }
    if (cat.loading) return; cat.loading = true;
    var s = document.createElement("script"); s.src = "catalogue.js";
    s.onload = function () { cat.loading = false; cat.data = window.KTP_CATALOGUE || []; if (current === "bibliotheque") setupCatalogue(); };
    s.onerror = function () { cat.loading = false; var l = $("#cat-lead"); if (l) l.textContent = cu().err; };
    document.head.appendChild(s);
  }
  function setupCatalogue() {
    var u = cu(), D = cat.data;
    D.forEach(function (b) { if (b.kl !== lang) { b.kl = lang; b.s = shelfOf(b); b.k = fold(b[1] + " " + b[2] + " " + b[3] + " " + b[4] + " " + (isLangShelf(b.s) ? langLabel(b[3]) : "")); } });
    $("#cat-lead").textContent = u.lead.replace("{n}", D.length.toLocaleString(lang));
    var counts = {}; D.forEach(function (b) { counts[b.s] = (counts[b.s] || 0) + 1; });
    $("#cat-shelves").innerHTML = ['<button type="button" class="chip" data-s="">' + esc(u.all) + "</button>"].concat(SHELF_ORDER.filter(function (s) { return counts[s]; }).map(function (s) {
      return '<button type="button" class="chip" data-s="' + s + '">' + esc(u.shelves[s]) + " <small>" + counts[s] + "</small></button>";
    })).join("");
    var lc = {}; D.forEach(function (b) { if (isLangShelf(b.s) && CAT_ISO[b[3]]) lc[b[3]] = (lc[b[3]] || 0) + 1; });
    $("#cat-l").innerHTML = '<option value="">' + esc(u.all) + "</option>" + Object.keys(lc).map(function (c) { return [langLabel(c), c]; })
      .sort(function (a, b) { return a[0].localeCompare(b[0], lang); }).map(function (x) { return '<option value="' + x[1] + '">' + esc(x[0]) + " (" + lc[x[1]] + ")</option>"; }).join("");
    $("#cat-q").value = cat.q; $("#cat-l").value = cat.lng;
    var timer;
    $("#cat-q").addEventListener("input", function (e) { clearTimeout(timer); timer = setTimeout(function () { cat.q = e.target.value; cat.limit = 60; drawCatalogue(); }, 120); });
    $("#cat-x").addEventListener("click", function () { cat.q = ""; $("#cat-q").value = ""; cat.limit = 60; drawCatalogue(); $("#cat-q").focus(); });
    $("#cat-l").addEventListener("change", function (e) { cat.lng = e.target.value; cat.limit = 60; drawCatalogue(); });
    $("#cat-shelves").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (!b) return; cat.shelf = b.getAttribute("data-s"); cat.limit = 60; drawCatalogue(); });
    $("#cat-more").addEventListener("click", function () { cat.limit += 120; drawCatalogue(); });
    drawCatalogue();
  }
  function drawCatalogue() {
    var u = cu(), terms = fold(cat.q).split(/\s+/).filter(Boolean);
    var hits = cat.data.filter(function (b) {
      if (cat.shelf && b.s !== cat.shelf) return false;
      if (cat.lng && b[3] !== cat.lng) return false;
      for (var i = 0; i < terms.length; i++) if (b.k.indexOf(terms[i]) < 0) return false;
      return true;
    });
    document.querySelectorAll("#cat-shelves [data-s]").forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-s") === cat.shelf)); });
    $("#cat-x").hidden = !cat.q;
    $("#cat-count").textContent = hits.length === 1 ? u.one : u.res.replace("{n}", hits.length.toLocaleString(lang));
    $("#cat-list").innerHTML = hits.length ? hits.slice(0, cat.limit).map(function (b) {
      var place = isLangShelf(b.s) ? langLabel(b[3]) : b[3];
      return '<li><div class="cat-main"><b lang="">' + esc(b[2]) + "</b>" + (b[1] ? '<span class="cat-au">' + esc(b[1]) + "</span>" : "") + "</div>" +
        '<div class="cat-meta">' + (place ? '<span class="cat-tag">' + esc(place) + "</span>" : "") + '<span class="cat-shelf">' + esc(u.shelves[b.s] || "") + "</span>" +
        (b[4] ? '<span class="cat-cote" title="' + esc(u.cote) + '">' + esc(b[4]) + "</span>" : "") + "</div></li>";
    }).join("") : '<li class="cat-none">' + esc(u.none) + "</li>";
    $("#cat-more").hidden = hits.length <= cat.limit;
  }

  var ROUTES = {
    accueil: pageHome, programme: pageProgramme, visite: pageVisite, partenaires: pagePartenaires, histoire: pageHistoire,
    rencontres: pageGeneric, musique: pageGeneric, bibliotheque: pageGeneric, jeux: pageGeneric, cours: pageGeneric,
    lieu: pageGeneric, association: pageGeneric, participer: pageGeneric, mentions: pageGeneric
  };

  var current = null;
  function renderPage(route, keepScroll) {
    if (!ROUTES[route]) route = "accueil";
    current = route;
    $("#main").innerHTML = ROUTES[route](route);
    if (route === "histoire") drawHistory();
    if (route === "bibliotheque") initCatalogue();
    document.querySelectorAll("[data-r]").forEach(function (a) { a.toggleAttribute("aria-current", a.getAttribute("data-r") === route); if (a.hasAttribute("aria-current")) a.setAttribute("aria-current", "page"); });
    document.querySelectorAll(".nav-btn").forEach(function (b) {
      var g = GROUPS.filter(function (x) { return "nb-" + x[0] === b.id; })[0];
      b.classList.toggle("is-current", !!g && g[1].indexOf(route) >= 0);
    });
    document.title = (route === "accueil" ? "KoToPo · " + t("ui.tagline") : t("ui.nav." + route) + " · KoToPo");
    closeDrops(); closeMnav();
    if (!keepScroll) window.scrollTo(0, 0);
  }

  function applyLang(code, persist) {
    lang = code;
    if (persist !== false) try { localStorage.setItem(STORE_KEY, code); } catch (e) {}
    var root = document.documentElement;
    root.lang = code; root.dir = I18N[code].meta.dir || "ltr";
    renderHeader(); renderFooter();
  }

  /* ── délégation : copier, zoom, filtres ── */
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-copy]");
    if (c) {
      var v = c.getAttribute("data-copy"), done = function () { c.textContent = t("ui.copied"); setTimeout(function () { c.textContent = t("ui.copy"); }, 1600); };
      try { navigator.clipboard.writeText(v).then(done, function () { selectText(c.previousElementSibling); }); } catch (err) { selectText(c.previousElementSibling); }
      return;
    }
    var z = e.target.closest("[data-zoom]");
    if (z) {
      var lb = document.createElement("div"); lb.className = "lightbox"; lb.setAttribute("role", "dialog");
      lb.innerHTML = '<img src="' + IMG + z.getAttribute("data-zoom") + '" alt="">';
      lb.addEventListener("click", function () { lb.remove(); }); document.body.appendChild(lb); return;
    }
    var y = e.target.closest("[data-y]"); if (y) { histState.y = y.getAttribute("data-y"); drawHistory(); return; }
    var k = e.target.closest("[data-k]"); if (k) { histState.k = k.getAttribute("data-k"); drawHistory(); return; }
    var link = e.target.closest('a[href^="#"]');
    if (link && link.getAttribute("href") === "#" + current && !splashOn) { e.preventDefault(); window.scrollTo(0, 0); closeMnav(); }
  });
  function selectText(el) { if (!el) return; var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeDrops(); closeMnav(); var lb = $(".lightbox"); if (lb) lb.remove(); if (splashOn && lang) hideSplash(); }
  });

  /* ── Splash : les langues flottantes ── */
  var QUICK = ["fr", "en"]; // toujours visibles, fixes sous le logo
  function bubbleHtml(c, extra) {
    var st = BUBBLE_STYLE[c], m = I18N[c].meta;
    return '<button class="bubble' + extra + (c === lang ? " is-current" : "") + '" data-lang="' + c + '" style="--bg:' + st.bg + ";--fg:" + st.fg + ";--ring:" + st.ring + '" aria-label="' + esc(m.enter) + '">' +
      '<span class="bubble-in"><span class="code">' + c + '</span><span class="nm' + (m.name.length > 8 ? " long" : "") + '" lang="' + c + '">' + esc(m.name) + '</span><span class="hi" lang="' + c + '" dir="' + m.dir + '">' + esc(m.hello) + "</span></span></button>";
  }
  function showSplash() {
    splashOn = true;
    var sp = $("#splash"); sp.hidden = false; document.body.style.overflow = "hidden";
    var W = sp.clientWidth, H = sp.clientHeight;
    var ghosts = "";
    for (var i = 0; i < 22; i++) {
      var g = GHOSTS[i % GHOSTS.length];
      ghosts += '<span class="ghost" style="left:' + (Math.random() * 92).toFixed(1) + "%;top:" + (Math.random() * 92).toFixed(1) + "%;font-size:" + (14 + Math.random() * 26).toFixed(0) +
        "px;--o:" + (0.06 + Math.random() * 0.12).toFixed(2) + ";--dur:" + (9 + Math.random() * 10).toFixed(1) + "s;--delay:-" + (Math.random() * 18).toFixed(1) + 's">' + esc(g) + "</span>";
    }
    var flips = LANGS.map(function (c, i) { return '<span lang="' + c + '" dir="' + I18N[c].meta.dir + '" class="' + (i ? "in" : "") + '">' + esc(I18N[c].meta.choose) + "</span>"; }).join("");
    sp.innerHTML = '<div class="ghosts" aria-hidden="true">' + ghosts + '</div>' +
      '<div class="splash-center"><div class="mark">' + word() + '</div><div class="quick">' + QUICK.map(function (c) { return bubbleHtml(c, " fixed"); }).join("") + '</div><div class="sub">' + esc(I18N[lang || "fr"].splash.sub) + '</div><div class="flip" aria-hidden="true">' + flips + "</div></div>" +
      '<h1 class="sr">' + esc(I18N.fr.meta.choose) + " · Choose your language</h1>" +
      '<div role="group" aria-label="Langues · Languages">' + LANGS.filter(function (c) { return QUICK.indexOf(c) < 0; }).map(function (c) { return bubbleHtml(c, ""); }).join("") + "</div>" +
      '<div class="splash-hint">' + esc(I18N[lang || "fr"].splash.hint) + "</div>";
    flipLoop(sp);
    startBubbles(sp, W, H);
    sp.querySelectorAll(".bubble").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = b.getBoundingClientRect(); choose(b.getAttribute("data-lang"), r.left + r.width / 2, r.top + r.height / 2, BUBBLE_STYLE[b.getAttribute("data-lang")].bg);
      });
    });
    var first = sp.querySelector(".bubble.is-current") || sp.querySelector(".bubble"); if (first) first.focus({ preventScroll: true });
  }
  var flipTimer = 0;
  function flipLoop(sp) {
    clearInterval(flipTimer);
    var spans = sp.querySelectorAll(".flip span"), i = 0;
    flipTimer = setInterval(function () {
      var cur = spans[i], nxt = spans[(i + 1) % spans.length];
      cur.className = "out"; nxt.className = "in"; void nxt.offsetWidth; nxt.className = "";
      setTimeout(function () { if (cur.className === "out") cur.className = "in"; }, 650);
      i = (i + 1) % spans.length;
    }, 2200);
  }
  function startBubbles(sp, W, H) {
    cancelAnimationFrame(raf);
    var els = Array.prototype.slice.call(sp.querySelectorAll(".bubble:not(.fixed)"));
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var mark = sp.querySelector(".splash-center");
    // taille des bulles : on répartit ~30 % de la surface libre entre toutes les langues
    var base = 2 * Math.sqrt(W * H * 0.3 / (els.length * Math.PI));
    base = Math.max(W < 520 ? 66 : 84, Math.min(138, base));
    var mouse = { x: -9999, y: -9999 }, hover = null;
    var cr; // zone centrale à éviter
    function measure() {
      W = sp.clientWidth; H = sp.clientHeight;
      var m = mark.querySelector(".mark").getBoundingClientRect(), f = mark.getBoundingClientRect();
      var w = Math.max(m.width, Math.min(f.width, 300));
      cr = { x1: W / 2 - w / 2 - 6, x2: W / 2 + w / 2 + 6, y1: f.top - 6, y2: f.bottom + 6 };
    }
    measure();
    var B = els.map(function (el, i) {
      var size = base * (0.9 + ((i * 37) % 7) / 7 * 0.2);
      el.style.setProperty("--size", size.toFixed(0) + "px");
      var a = -Math.PI / 2 + (i / els.length) * Math.PI * 2 + 0.25, ring = i % 2 ? 0.74 : 1;
      var rx = Math.min(W * 0.4, W / 2 - size / 2 - 10) * ring, ry = Math.min(H * 0.38, H / 2 - size / 2 - 40) * ring;
      return { el: el, r: size / 2, x: W / 2 + Math.cos(a) * rx, y: H / 2 + Math.sin(a) * ry,
        vx: Math.cos(a + 1.7) * 0.35, vy: Math.sin(a + 1.7) * 0.35, ph: Math.random() * 6.28 };
    });
    function place() { B.forEach(function (b) { b.el.style.transform = "translate3d(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px,0)"; }); }
    function relax(n) { for (var k = 0; k < n; k++) step(1, 0, true); }
    function step(dt, tm, still) {
      B.forEach(function (b) {
        if (!still) {
          if (b === hover) { b.vx *= 0.85; b.vy *= 0.85; }
          else {
            b.vx += Math.sin(tm * 0.0006 + b.ph) * 0.004 * dt; b.vy += Math.cos(tm * 0.0005 + b.ph * 1.3) * 0.004 * dt;
            var dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy), R = b.r + 90;
            if (d < R && d > 0.1) { var f = (R - d) / R * 0.35 * dt; b.vx += dx / d * f; b.vy += dy / d * f; }
            var sp2 = Math.sqrt(b.vx * b.vx + b.vy * b.vy), max = 1.6, min = 0.22;
            if (sp2 > max) { b.vx *= max / sp2; b.vy *= max / sp2; } else if (sp2 < min && sp2 > 0) { b.vx *= 1.02; b.vy *= 1.02; }
            b.vx *= 0.995; b.vy *= 0.995;
          }
          b.x += b.vx * dt; b.y += b.vy * dt;
        }
        var m = 8, top = 8;
        if (b.x < b.r + m) { b.x = b.r + m; b.vx = Math.abs(b.vx); } if (b.x > W - b.r - m) { b.x = W - b.r - m; b.vx = -Math.abs(b.vx); }
        if (b.y < b.r + top) { b.y = b.r + top; b.vy = Math.abs(b.vy); } if (b.y > H - b.r - 34) { b.y = H - b.r - 34; b.vy = -Math.abs(b.vy); }
        // repousser hors de la zone du logo
        var cx = Math.max(cr.x1, Math.min(b.x, cr.x2)), cy = Math.max(cr.y1, Math.min(b.y, cr.y2));
        var ddx = b.x - cx, ddy = b.y - cy, dd = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dd < b.r) {
          if (dd < 0.01) { ddx = 0; ddy = b.y < H / 2 ? -1 : 1; dd = 1; }
          var push = b.r - dd; b.x += ddx / dd * push; b.y += ddy / dd * push;
          var dot = (b.vx * ddx + b.vy * ddy) / dd; if (dot < 0) { b.vx -= 2 * dot * ddx / dd; b.vy -= 2 * dot * ddy / dd; }
        }
      });
      for (var i = 0; i < B.length; i++) for (var j = i + 1; j < B.length; j++) {
        var a = B[i], c = B[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.sqrt(dx * dx + dy * dy), min2 = a.r + c.r + 6;
        if (d < min2 && d > 0.01) {
          var nx = dx / d, ny = dy / d, o = (min2 - d) / 2;
          a.x -= nx * o; a.y -= ny * o; c.x += nx * o; c.y += ny * o;
          if (!still) { var rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (rv < 0) { a.vx += rv * nx; a.vy += rv * ny; c.vx -= rv * nx; c.vy -= rv * ny; } }
        }
      }
    }
    relax(160); place();
    sp.onpointermove = function (e) { mouse.x = e.clientX; mouse.y = e.clientY; };
    sp.onpointerleave = function () { mouse.x = mouse.y = -9999; };
    els.forEach(function (el, i) {
      el.onpointerenter = function () { hover = B[i]; }; el.onpointerleave = function () { if (hover === B[i]) hover = null; };
      el.onfocus = function () { hover = B[i]; }; el.onblur = function () { if (hover === B[i]) hover = null; };
    });
    window.onresize = function () { if (!splashOn) return; measure(); relax(20); place(); };
    if (reduce) return;
    var last = performance.now();
    (function loop(now) {
      var dt = Math.min(3, (now - last) / 16.67); last = now;
      step(dt, now, false); place();
      if (splashOn) raf = requestAnimationFrame(loop);
    })(last);
  }
  function choose(code, x, y, color) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var w = $("#wipe");
    w.style.setProperty("--x", x + "px"); w.style.setProperty("--y", y + "px"); w.style.background = color;
    w.className = "wipe"; w.hidden = false; void w.offsetWidth; w.className = "wipe go";
    setTimeout(function () {
      applyLang(code);
      var target = pending || (location.hash && location.hash !== "#langues" ? location.hash.slice(1) : "accueil");
      pending = null;
      hideSplash(true);
      renderPage(target);
      if (location.hash.slice(1) !== target) location.hash = target;
      w.className = "wipe fade"; setTimeout(function () { w.hidden = true; w.className = "wipe"; }, 480);
    }, reduce ? 0 : 720);
  }
  function hideSplash(silent) {
    splashOn = false; cancelAnimationFrame(raf); clearInterval(flipTimer);
    var sp = $("#splash"); sp.hidden = true; sp.innerHTML = ""; document.body.style.overflow = "";
    if (!silent && location.hash === "#langues") { location.hash = current || "accueil"; }
  }

  /* ── routeur ── */
  function route() {
    var h = location.hash.slice(1);
    if (h === "langues") { if (!splashOn) showSplash(); return; }
    if (!lang) { pending = ROUTES[h] ? h : null; if (!splashOn) showSplash(); return; }
    if (splashOn) hideSplash(true);
    if (h !== current) renderPage(h || "accueil");
  }
  window.addEventListener("hashchange", route);

  /* ── démarrage ── */
  var chosen = lang;
  applyLang(chosen || "fr", false);
  lang = chosen;
  var startHash = location.hash.slice(1);
  renderPage(ROUTES[startHash] ? startHash : "accueil", true);
  if (!startHash || startHash === "langues" || !lang) { pending = ROUTES[startHash] ? startHash : null; showSplash(); }
})();
