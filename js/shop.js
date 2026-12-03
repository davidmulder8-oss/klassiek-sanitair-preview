/* Klassiek Sanitair, webshop-preview.
   Winkelmand, verlanglijst, filters en zoeken werken in de browser (localStorage).
   Betalen wordt gekoppeld bij livegang. */
(function () {
  const D = window.SHOP;
  const SITE = "https://klassieksanitair.nl";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const qs = new URLSearchParams(location.search);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  /* ---------- Iconen (lucide, lijn 1.5) ---------- */
  const P = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    menu: '<path d="M4 8h16M4 16h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    left: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8M16 17H8M10 9H8"/>',
    back: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    park: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
    coffee: '<path d="M10 2v2M14 2v2M6 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>',
    filter: '<path d="M3 6h18M7 12h10M10 18h4"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    store: '<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
  };
  const ic = (n, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

  /* ---------- Merklogo's (eenkleurig, huisstijl) ---------- */
  const BRANDS = [
    ["Heritage", "img/brands/heritage.png", /heritage/i],
    ["St. James", "img/brands/st-james.svg", /st\.? ?james/i],
    ["Aqua Prestige", "img/brands/aqua-prestige.png", /aqua ?prestige/i],
    ["Windsor", "", /windsor/i],
    ["Herzbach", "img/brands/herzbach.png", /herzbach/i]
  ];
  const brandMark = ([name, src]) => src ? `<img class="blogo" src="${src}" alt="${name}" loading="lazy">` : `<span class="bword">${name}</span>`;
  const brandsIn = text => BRANDS.filter(b => b[2].test(text || ""));

  /* ---------- Gegevens ---------- */
  const NAMES = {
    "klassieke-wastafel-en-douchekranen": "Kranen",
    "heritage-vrijstaand-bad": "Baden",
    "heritage-toiletten-en-wastafels": "Toiletten en wastafels",
    "klassieke-badmeubels": "Badmeubels",
    "klassieke-engelse-keukenkraan": "Keukenkranen",
    "klassieke-radiatoren": "Radiatoren",
    "klassieke-spiegels-en-verlichting": "Spiegels en verlichting",
    "heritage-accessoires": "Accessoires",
    "heritage-onderdelen": "Onderdelen",
    "uitverkoopopruiming": "Uitverkoop",
    "douchegordijn-houders": "Douchegordijnhouders",
    "klassieke-toiletten-van-duobloc-tot-toilet-met-hooghangend-reservoir": "Klassieke toiletten",
    "tradtional": "Traditional kranen",
    "hartlebury-heritage-kranen-serie-van-heritage": "Hartlebury kranen",
    "glastonbury-granley-kranen-serie-van-heritage": "Glastonbury (Granley) kranen",
    "victorian-kranen-van-aqua-prestige-klassieke-engelse-kranen": "Victorian kranen",
    "classica": "Classica accessoires",
    "cartagena": "Cartagena accessoires",
    "holborn-accessoires-chroom": "Holborn accessoires",
    "klassieke-badmeubels-tot-100cm-breed": "Tot 100 cm breed",
    "klassieke-badmeubels-tot-150cm-breed": "Tot 150 cm breed",
    "klassieke-badmeubels-breder-dan-150cm": "Breder dan 150 cm",
    "klassieke-keukenkranen-engelse-keukenkranen": "Keukenkranen",
    "douchemengkranen-regendouches": "Douchesets",
    "heritage-gietijzeren-baden": "Gietijzeren baden",
    "duroxiet-baden-van-aqua-prestige": "Duroxiet baden",
    "heritage-toiletonderdelen-engels-toilet-onderdelen": "Toiletonderdelen",
    "heritage-kraan-onderdelen": "Heritage kraanonderdelen",
    "aqua-prestige-kraan-onderdelen": "Aqua Prestige kraanonderdelen",
    "aqua-prestige-colonial-kranen": "Colonial kranen",
    "wastafel-onderdelen-en-toebehoren": "Wastafelonderdelen"
  };
  const ORDER = ["klassieke-wastafel-en-douchekranen", "heritage-vrijstaand-bad", "heritage-toiletten-en-wastafels", "klassieke-badmeubels",
    "klassieke-engelse-keukenkraan", "klassieke-radiatoren", "klassieke-spiegels-en-verlichting", "heritage-accessoires",
    "douchegordijn-houders", "heritage-onderdelen", "uitverkoopopruiming"];
  const catBySlug = {}, catById = {};
  D.cats.forEach(c => { c.label = NAMES[c.slug] || (/^dawl/.test(c.slug) ? "Dawlish (Dorchester) kranen" : c.name); catBySlug[c.slug] = c; catById[c.id] = c; c.kids = []; });
  D.cats.forEach(c => { if (c.parent && catById[c.parent]) catById[c.parent].kids.push(c); });

  const products = D.products.filter(p => p.price > 0 && p.imgs.length);
  products.forEach(p => {
    const m = p.name.match(/^(KLS\s?\d{3,5})\s+(.*)$/);
    p.code = m ? m[1].replace(/\s/, "") : null;
    p.title = m ? m[2] : p.name;
    p.title = p.title.charAt(0).toUpperCase() + p.title.slice(1);
  });
  const bySlug = Object.fromEntries(products.map(p => [p.slug, p]));
  const byId = Object.fromEntries(products.map(p => [p.id, p]));
  const descOf = c => { let o = [c.slug]; c.kids.forEach(k => o = o.concat(descOf(k))); return o; };
  const inCatCache = {};
  function inCat(slug) {
    if (inCatCache[slug]) return inCatCache[slug];
    const c = catBySlug[slug]; if (!c) return [];
    const set = new Set(descOf(c));
    return (inCatCache[slug] = products.filter(p => p.cats.some(s => set.has(s))));
  }
  const tops = ORDER.map(s => catBySlug[s]).filter(c => c && inCat(c.slug).length);
  const kidsOf = c => c.kids.filter(k => inCat(k.slug).length);
  function topOf(slug) { let c = catBySlug[slug]; while (c && c.parent && catById[c.parent]) c = catById[c.parent]; return c; }
  products.forEach(p => {
    p.hay = norm([p.name, p.code, ...p.cats.map(s => catBySlug[s] ? catBySlug[s].label : "")].join(" "));
    const c = p.cats.map(s => catBySlug[s]).find(Boolean); p.catLabel = c ? c.label : "";
  });
  const eur = n => "€ " + n.toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const onSale = p => p.sale && p.regular > p.price;
  const plain = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  /* ---------- SEO per pagina ---------- */
  function seo({ title, desc, path, image, ld }) {
    if (title) document.title = title;
    const meta = (sel, attr, val) => { let m = $(sel); if (!m) { m = document.createElement("meta"); const [k, v] = sel.match(/\[(.+?)="(.+?)"\]/).slice(1); m.setAttribute(k, v); document.head.appendChild(m); } m.setAttribute(attr, val); };
    if (desc) { meta('meta[name="description"]', "content", desc); meta('meta[property="og:description"]', "content", desc); }
    if (title) meta('meta[property="og:title"]', "content", title);
    if (image) meta('meta[property="og:image"]', "content", SITE + "/" + image);
    if (path) {
      let l = $('link[rel="canonical"]'); if (!l) { l = document.createElement("link"); l.rel = "canonical"; document.head.appendChild(l); }
      l.href = SITE + "/" + path; meta('meta[property="og:url"]', "content", SITE + "/" + path);
    }
    (ld || []).forEach(obj => { const s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(obj); document.head.appendChild(s); });
  }
  const crumbsLd = items => ({ "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + "/" + path })) });

  /* ---------- Winkelmand en verlanglijst ---------- */
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); updateCounts(true); }
  };
  const cart = () => store.get("ks-cart");
  const wish = () => store.get("ks-wish");
  const cartItems = () => Object.entries(cart()).map(([id, n]) => ({ p: byId[id], n })).filter(x => x.p);
  const cartTotal = () => cartItems().reduce((a, x) => a + x.p.price * x.n, 0);
  function addToCart(id, n = 1) { const c = cart(); c[id] = (c[id] || 0) + n; store.set("ks-cart", c); openMini(id); }
  function setQty(id, n) { const c = cart(); if (n <= 0) delete c[id]; else c[id] = Math.min(99, n); store.set("ks-cart", c); }
  function toggleWish(id) { const w = wish(); if (w[id]) delete w[id]; else w[id] = 1; store.set("ks-wish", w); return !!w[id]; }
  function updateCounts(bump) {
    const n = cartItems().reduce((a, x) => a + x.n, 0), w = Object.keys(wish()).length;
    $$("[data-cart-count]").forEach(el => { el.textContent = n; el.toggleAttribute("data-zero", !n); if (bump && n) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); } });
    $$("[data-cart-total]").forEach(el => { el.textContent = n ? eur(cartTotal()) : "Winkelmand"; });
    $$("[data-wish-count]").forEach(el => { el.textContent = w; el.toggleAttribute("data-zero", !w); });
    $$("[data-wish]").forEach(b => b.setAttribute("aria-pressed", !!wish()[b.dataset.wish]));
  }

  /* Mini-winkelmand die van rechts inschuift */
  function miniHtml(hl) {
    const items = cartItems(), total = cartTotal();
    if (!items.length) return `<div class="mini-empty"><p>Je winkelmand is nog leeg</p><a class="btn btn-dark" href="winkel.html">Bekijk de collectie</a></div>`;
    return `<div class="mini-lines">${items.map(({ p, n }) => `
      <div class="mline${p.id == hl ? " hl" : ""}">
        <a class="ph" href="product.html?p=${p.slug}"><img src="${p.imgs[0]}" alt=""></a>
        <div class="mid">${p.code ? `<span class="plate">${p.code}</span>` : ""}<a class="nm" href="product.html?p=${p.slug}">${esc(p.title)}</a>
          <div class="qty sm"><button type="button" data-set="${p.id}" data-n="${n - 1}" aria-label="Minder">${ic("minus")}</button><span class="num">${n}</span><button type="button" data-set="${p.id}" data-n="${n + 1}" aria-label="Meer">${ic("plus")}</button></div></div>
        <div class="end"><span class="num">${eur(p.price * n)}</span><button class="rm" type="button" data-set="${p.id}" data-n="0" aria-label="Verwijderen">${ic("trash")}</button></div>
      </div>`).join("")}</div>
      <div class="mini-foot">
        <div class="row"><span>Subtotaal incl. btw</span><b class="num">${eur(total)}</b></div>
        <p>Verzendkosten zie je bij het afrekenen. Ophalen in de showroom kan op afspraak.</p>
        <a class="btn btn-dark" href="afrekenen.html">${ic("lock")} Afrekenen</a>
        <a class="btn btn-line" href="winkelmand.html">Bekijk winkelmand</a>
      </div>`;
  }
  function openMini(hl) {
    const m = $("#mini"); $("#mini .body").innerHTML = miniHtml(hl);
    m.classList.add("open"); document.documentElement.classList.add("locked");
    setTimeout(() => $("#mini .x").focus({ preventScroll: true }), 50);
  }
  function closeMini() { $("#mini").classList.remove("open"); document.documentElement.classList.remove("locked"); }

  /* ---------- Zoeken met suggesties ---------- */
  function search(q, limit) {
    const toks = norm(q).split(/\s+/).filter(Boolean); if (!toks.length) return [];
    const r = products.filter(p => toks.every(t => p.hay.includes(t)));
    const s = norm(q);
    r.sort((a, b) => (norm(b.title).startsWith(s) - norm(a.title).startsWith(s)) || ((b.code && norm(b.code) === s) - (a.code && norm(a.code) === s)));
    return limit ? r.slice(0, limit) : r;
  }
  function suggestHtml(q) {
    const all = search(q), list = all.slice(0, 6);
    const cats = D.cats.filter(c => inCat(c.slug).length && norm(c.label).includes(norm(q))).slice(0, 4);
    if (!list.length && !cats.length) return `<div class="sg-empty">Geen resultaten voor “${esc(q)}”. Zoek op een productnaam, serie of KLS-nummer.</div>`;
    return `${cats.length ? `<div class="sg-cats">${cats.map(c => `<a href="winkel.html?cat=${c.slug}">${esc(c.label)} <span>${inCat(c.slug).length}</span></a>`).join("")}</div>` : ""}
      ${list.map((p, i) => `<a class="sg-item" href="product.html?p=${p.slug}" data-i="${i}"><img src="${p.imgs[0]}" alt=""><span class="t">${p.code ? `<span class="plate">${p.code}</span> ` : ""}${esc(p.title)}<small>${esc(p.catLabel)}</small></span><span class="num">${eur(p.price)}</span></a>`).join("")}
      ${all.length ? `<a class="sg-all" href="winkel.html?q=${encodeURIComponent(q)}">Toon alle ${all.length} resultaten ${ic("arrow")}</a>` : ""}`;
  }
  function wireSearch(form) {
    const input = $("input", form), panel = $(".suggest", form);
    let idx = -1;
    const show = () => { const v = input.value.trim(); if (v.length < 2) { panel.hidden = true; return; } panel.innerHTML = suggestHtml(v); panel.hidden = false; idx = -1; };
    input.addEventListener("input", show);
    input.addEventListener("focus", show);
    input.addEventListener("keydown", e => {
      const items = $$(".sg-item", panel); if (panel.hidden || !items.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); idx = (idx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items.forEach((a, i) => a.classList.toggle("act", i === idx));
      } else if (e.key === "Enter" && idx >= 0) { e.preventDefault(); location.href = items[idx].href; }
      else if (e.key === "Escape") panel.hidden = true;
    });
    document.addEventListener("click", e => { if (!form.contains(e.target)) panel.hidden = true; });
  }

  /* ---------- Kop en voet ---------- */
  const page = document.body.dataset.page;
  function header() {
    const navTops = tops.filter(c => c.slug !== "douchegordijn-houders");
    const curCat = qs.get("cat") && topOf(qs.get("cat"));
    const searchForm = cls => `<form class="sbox ${cls}" action="winkel.html" role="search" autocomplete="off">
      ${ic("search")}<label class="sr" for="q-${cls}">Zoeken</label>
      <input id="q-${cls}" name="q" type="search" placeholder="Zoek product of KLS-nummer" value="${esc(qs.get("q") || "")}">
      <div class="suggest" hidden></div></form>`;
    return `
    <a class="skip" href="#main">Naar de inhoud</a>
    <div class="topline"><div class="wrap">
      <a class="call" href="tel:+31651605118"><span class="ring">${ic("phone")}</span><span>Advies van André en Hannah</span><b>06 51 60 51 18</b></a>
      <ul class="usps"><li>Retour binnen 14 werkdagen</li><li>Showroom op afspraak</li><li>Prijzen inclusief btw</li></ul>
      <span class="r"><a href="over-ons.html">Showroom</a><a href="contact.html">Contact</a></span>
    </div><span class="lace" aria-hidden="true"></span></div>
    <header class="hdr">
      <div class="wrap bar">
        <div class="left">
          <button class="tool menu-btn" type="button" aria-label="Menu" data-drawer>${ic("menu")}</button>
          ${searchForm("desk")}
        </div>
        <a class="logo" href="index.html" aria-label="Klassiek Sanitair, naar de homepage"><img src="img/logo-ink.png" alt="Klassiek Sanitair" width="504" height="450"></a>
        <div class="tools">
          <button class="tool search-btn" type="button" aria-label="Zoeken" data-search>${ic("search")}</button>
          <a class="tool" href="verlanglijst.html" aria-label="Verlanglijst">${ic("heart")}<span class="count" data-wish-count data-zero>0</span></a>
          <a class="tool cartbtn" href="winkelmand.html" aria-label="Winkelmand" data-mini>${ic("bag")}<span class="tot num" data-cart-total>Winkelmand</span><span class="count" data-cart-count data-zero>0</span></a>
        </div>
      </div>
      <nav class="catnav" aria-label="Collectie"><div class="wrap">
        ${navTops.map(c => `<a href="winkel.html?cat=${c.slug}" data-mega="${c.slug}"${curCat === c ? ' aria-current="page"' : ""}${c.slug === "uitverkoopopruiming" ? ' class="sale"' : ""}>${esc(c.label)}</a>`).join("")}
      </div></nav>
      <div class="mega" id="mega"><div class="wrap" id="mega-in"></div></div>
      <div class="search" id="search"><div class="wrap">${searchForm("mob")}</div></div>
    </header>
    <div class="drawer" id="drawer"><div class="bg" data-close></div><div class="pane" role="dialog" aria-label="Menu">
      <div class="top"><img src="img/logo-ink.png" alt="Klassiek Sanitair"><button class="tool" type="button" aria-label="Sluiten" data-close>${ic("x")}</button></div>
      ${tops.map(c => `<details><summary>${esc(c.label)} ${ic("down")}</summary><ul>
        <li><a href="winkel.html?cat=${c.slug}">Alles in ${esc(c.label.toLowerCase())}</a></li>
        ${kidsOf(c).map(k => `<li><a href="winkel.html?cat=${k.slug}">${esc(k.label)}</a></li>`).join("")}</ul></details>`).join("")}
      <div class="plain"><a href="over-ons.html">Showroom</a><a href="contact.html">Contact</a><a href="verlanglijst.html">Verlanglijst</a></div>
      <p class="contact">Op afspraak · <a href="tel:+31651605118">06 51 60 51 18</a></p>
    </div></div>
    <aside class="mini" id="mini" aria-label="Winkelmand"><div class="bg" data-mini-close></div><div class="pane" role="dialog" aria-label="Winkelmand">
      <div class="head"><h2>Winkelmand</h2><button class="tool x" type="button" aria-label="Sluiten" data-mini-close>${ic("x")}</button></div>
      <div class="body"></div></div></aside>
    <div class="pt" aria-hidden="true"></div>`;
  }
  function megaHtml(c) {
    const kids = kidsOf(c), img = (inCat(c.slug)[0] || {}).imgs;
    return `<div class="mega-cols">
        <div><h3><a href="winkel.html?cat=${c.slug}">${esc(c.label)}</a></h3><p>${inCat(c.slug).length} producten</p>
          <a class="link" href="winkel.html?cat=${c.slug}">Alles bekijken ${ic("arrow")}</a></div>
        <ul>${kids.length ? kids.map(k => `<li><a href="winkel.html?cat=${k.slug}">${esc(k.label)} <span>${inCat(k.slug).length}</span></a></li>`).join("")
          : inCat(c.slug).slice(0, 8).map(p => `<li><a href="product.html?p=${p.slug}">${esc(p.title)}</a></li>`).join("")}</ul>
        <a class="mega-pic" href="winkel.html?cat=${c.slug}">${img ? `<img src="${img[0]}" alt="">` : ""}</a>
      </div>`;
  }
  function footer() {
    return `<footer class="ftr">
      <div class="scallop" aria-hidden="true"><svg preserveAspectRatio="none"><defs><pattern id="sc" width="40" height="20" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="20" fill="currentColor"/></pattern></defs><rect width="100%" height="100%" fill="url(#sc)"/></svg></div>
      <div class="wrap">
        <div class="cta">
          <div><span class="kicker">Langskomen</span><h2 class="rv">Zie het in het echt,<br>de koffie staat klaar</h2></div>
          <div class="acts"><a class="btn btn-gold" href="tel:+31651605118">${ic("phone")} Bel voor een afspraak</a><a class="btn btn-line-light" href="contact.html">Stuur een bericht</a></div>
        </div>
        <div class="cols">
          <div><img class="flogo" src="img/logo-cream.png" alt="Klassiek Sanitair" width="504" height="450">
            <p class="about">Klassiek, Engels en landelijk sanitair van Heritage, Aqua Prestige en Windsor. Een familiebedrijf, onderdeel van Nuvelstijn Badkamers.</p></div>
          <div><h4>Collectie</h4><ul>${tops.slice(0, 8).map(c => `<li><a href="winkel.html?cat=${c.slug}">${esc(c.label)}</a></li>`).join("")}</ul></div>
          <div><h4>Klantenservice</h4><ul>
            <li><a href="contact.html">Contact</a></li><li><a href="retourbeleid.html">Retourbeleid</a></li><li><a href="cookies.html">Cookies en privacy</a></li>
            <li><a href="https://klassieksanitair.nl/wp-content/uploads/2021/05/Algemene-voorwaarden-Nuvelstijn-Badkamers.pdf" target="_blank" rel="noopener">Algemene voorwaarden</a></li>
            <li><a href="winkel.html?cat=heritage-onderdelen">Onderdelen zoeken</a></li><li><a href="winkelmand.html">Winkelmand</a></li><li><a href="verlanglijst.html">Verlanglijst</a></li></ul></div>
          <div><h4>Showroom</h4><ul>
            <li>Industrieweg 10</li><li>4283 GZ Giessen</li><li>Alleen op afspraak</li>
            <li><a href="tel:+31651605118">06 51 60 51 18</a></li><li><a href="mailto:info@klassieksanitair.nl">info@klassieksanitair.nl</a></li></ul></div>
        </div>
        <div class="base"><span>© ${new Date().getFullYear()} Nuvelstijn Badkamers · KvK 11053491 · btw NL002110960B47</span><span>Postadres: Maasdijk 251, 4261 AK Wijk en Aalburg</span></div>
      </div></footer>`;
  }

  /* ---------- Productkaart ---------- */
  function priceHtml(p) {
    return onSale(p) ? `<span class="price"><s>${eur(p.regular)}</s><span class="now-sale">${eur(p.price)}</span></span>` : `<span class="price">${eur(p.price)}</span>`;
  }
  function card(p, i = 0) {
    const alt = p.imgs[1];
    return `<article class="pcard rv" style="--d:${(i % 4) * 0.06}s">
      <div class="ph">${onSale(p) ? `<span class="tag">−${Math.round((1 - p.price / p.regular) * 100)}%</span>` : ""}
        <button class="heart" type="button" data-wish="${p.id}" aria-pressed="${!!wish()[p.id]}" aria-label="Bewaar ${esc(p.title)}">${ic("heart")}</button>
        <img src="${p.imgs[0]}" alt="${esc(p.title)}" loading="lazy" width="400" height="500"${alt ? ' class="has-alt"' : ""}>${alt ? `<img class="alt" src="${alt}" alt="" loading="lazy">` : ""}
        <button class="quick" type="button" data-add="${p.id}" ${p.stock ? "" : "disabled"}>${ic("bag")} ${p.stock ? "In winkelmand" : "Niet leverbaar"}</button></div>
      <div class="body">
        ${p.code ? `<span><span class="plate">${p.code}</span></span>` : `<span class="crumb">${esc(p.catLabel)}</span>`}
        <h3><a href="product.html?p=${p.slug}">${esc(p.title)}</a></h3>
        <div class="row">${priceHtml(p)}<button class="add" type="button" data-add="${p.id}" aria-label="${esc(p.title)} in winkelmand" ${p.stock ? "" : "disabled"}>${ic("plus")}</button></div>
      </div></article>`;
  }
  const catImage = c => { const own = inCat(c.slug); return own.length ? own[0].imgs[0] : c.img; };

  /* ---------- Pagina's ---------- */
  const R = {};

  R.home = () => {
    const rail = [
      ["klassieke-wastafel-en-douchekranen"], ["heritage-vrijstaand-bad"], ["heritage-toiletten-en-wastafels"],
      ["klassieke-badmeubels", "img/s/ensemble-cambridge.jpg"], ["klassieke-keukenkranen-engelse-keukenkranen"], ["klassieke-radiatoren"],
      ["klassieke-spiegels-en-verlichting"], ["heritage-accessoires"], ["douchegordijn-houders"], ["heritage-onderdelen"], ["uitverkoopopruiming"]
    ];
    let i = 0;
    $("#rail").innerHTML = rail.map(([s, photo]) => {
      const c = catBySlug[s]; if (!c) return ""; const n = inCat(s).length; if (!n) return "";
      const img = photo || catImage(c); if (!img) return "";
      i++;
      return `<a class="acard rv" style="--d:${Math.min(i, 5) * 0.07}s" href="winkel.html?cat=${s}">
        <div class="shape${photo ? " photo" : ""}"><img src="${img}" alt="${esc(c.label)}" loading="lazy" draggable="false"></div>
        <div class="meta"><h3>${esc(c.label)}</h3><span>${n} producten</span></div></a>`;
    }).join("");
    const best = ["heritage-flotteurkraan", "binnenwerk-voor-spoelgedeelte-hooghangend-reservoir", "kunststof-heveltje-voor-duobloc",
      "dik-rubber-tussen-duoblok-reservoir-en-toiletpot", "granley-binnenwerk", "keramische-hendel-spoelgedeelte",
      "binnenwerk-1-2-voor-traditional-mengkraan-aqua-prestige", "flotteurkraan-voor-hooghangend-reservoir",
      "victorian-thermostatisch-binnenwerk", "heritage-toiletzitting-sofclose-met-chroom-scharnieren"].map(s => bySlug[s]).filter(Boolean);
    $("#best").innerHTML = best.slice(0, 8).map(card).join("");
    const sale = [...new Set(inCat("uitverkoopopruiming").concat(products.filter(onSale)))];
    $("#sale").innerHTML = sale.slice(0, 4).map(card).join("");
    $("#sale-count").textContent = sale.length;
    $("#count-products").dataset.count = products.length;
  };

  R.shop = () => {
    const st = {
      cat: qs.get("cat") || "", q: (qs.get("q") || "").trim(), min: qs.get("min") || "", max: qs.get("max") || "",
      sale: qs.get("sale") === "1", stock: qs.get("stock") === "1", sort: qs.get("sort") || ""
    };
    const c = st.cat && catBySlug[st.cat];
    const top = c && topOf(st.cat);
    const label = c ? c.label : st.q ? `Zoekresultaten voor “${st.q}”` : "Alle producten";
    const path = "winkel.html" + (c ? `?cat=${c.slug}` : "");
    seo({
      title: c ? `${c.label} kopen · Klassiek Engels sanitair | Klassiek Sanitair` : st.q ? `Zoeken: ${st.q} | Klassiek Sanitair` : "Collectie klassiek Engels sanitair | Klassiek Sanitair",
      desc: c ? `${c.label} in klassieke Engelse stijl: ${inCat(c.slug).length} producten van Heritage, Aqua Prestige en Windsor. Prijzen incl. btw, retour binnen 14 werkdagen en advies van de eigenaar.` : "Klassieke kranen, baden, toiletten, badmeubels en onderdelen. Prijzen incl. btw, retour binnen 14 werkdagen.",
      path, ld: [crumbsLd([["Home", "index.html"], ["Collectie", "winkel.html"]].concat(c && top !== c ? [[top.label, `winkel.html?cat=${top.slug}`]] : []).concat(c ? [[c.label, path]] : []))]
    });
    if (st.q) { const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex, follow"; document.head.appendChild(m); }
    $("#crumbs").innerHTML = `<a href="index.html">Home</a><span>/</span><a href="winkel.html">Collectie</a>` +
      (c && top !== c ? `<span>/</span><a href="winkel.html?cat=${top.slug}">${esc(top.label)}</a>` : "") + (c ? `<span>/</span><span>${esc(c.label)}</span>` : "");
    $("#title").innerHTML = `<span class="ln"><span style="--i:0">${esc(label)}</span></span>`;
    $("#intro").textContent = c && c.desc ? c.desc : "";
    $("#intro").hidden = !(c && c.desc);
    const bs = c ? brandsIn(c.desc) : [];
    if (bs.length) $("#intro").insertAdjacentHTML("afterend", `<div class="brandrow rv" aria-label="Merken in deze collectie">${bs.map(b => `<a href="winkel.html?q=${encodeURIComponent(b[0])}" title="Alle producten van ${b[0]}">${brandMark(b)}</a>`).join("")}</div>`);

    const base = c ? inCat(st.cat) : products;
    const sideHtml = () => `
      <div class="fgroup"><h4>Collectie</h4><ul class="tree">${tops.map(t => `<li><a href="winkel.html?cat=${t.slug}"${t.slug === st.cat ? ' aria-current="page"' : ""}>${esc(t.label)}<span>${inCat(t.slug).length}</span></a>
        ${top === t && kidsOf(t).length ? `<ul>${kidsOf(t).map(k => `<li><a href="winkel.html?cat=${k.slug}"${k.slug === st.cat ? ' aria-current="page"' : ""}>${esc(k.label)}<span>${inCat(k.slug).length}</span></a></li>`).join("")}</ul>` : ""}</li>`).join("")}</ul></div>
      <div class="fgroup"><h4>Prijs</h4>
        <div class="ranges">${[["", "100", "Tot € 100"], ["100", "500", "€ 100 tot € 500"], ["500", "1000", "€ 500 tot € 1.000"], ["1000", "", "Vanaf € 1.000"]].map(([a, b, l]) =>
          `<button type="button" class="rbtn" data-range="${a}-${b}" aria-pressed="${st.min === a && st.max === b && (a || b) ? "true" : "false"}">${l}<span>${base.filter(p => (!a || p.price >= +a) && (!b || p.price < +b)).length}</span></button>`).join("")}</div>
        <form class="minmax" data-minmax><label><span class="sr">Minimaal</span><input type="number" min="0" inputmode="numeric" name="min" placeholder="Min" value="${esc(st.min)}"></label><span>tot</span><label><span class="sr">Maximaal</span><input type="number" min="0" inputmode="numeric" name="max" placeholder="Max" value="${esc(st.max)}"></label><button class="btn btn-line" type="submit">OK</button></form></div>
      <div class="fgroup"><h4>Toon alleen</h4>
        <label class="tgl"><input type="checkbox" data-flag="sale"${st.sale ? " checked" : ""}><span class="sw"></span>Aanbiedingen <span class="n">${base.filter(onSale).length}</span></label>
        <label class="tgl"><input type="checkbox" data-flag="stock"${st.stock ? " checked" : ""}><span class="sw"></span>Leverbaar <span class="n">${base.filter(p => p.stock).length}</span></label></div>
      <div class="fgroup help"><h4>Onderdeel niet gevonden?</h4><p>Mail een foto naar <a class="ilink" href="mailto:info@klassieksanitair.nl">info@klassieksanitair.nl</a> of bel 06 51 60 51 18, dan zoeken we het voor je uit</p></div>`;

    const kids = c ? (c.kids.length ? c.kids : (catById[c.parent] ? catById[c.parent].kids : [])) : [];
    const chips = $("#chips");
    if (kids.length) {
      const parent = c.kids.length ? c : catById[c.parent];
      chips.innerHTML = `<a class="chip" href="winkel.html?cat=${parent.slug}" aria-pressed="${parent === c}">Alles</a>` +
        kids.filter(k => inCat(k.slug).length).map(k => `<a class="chip" href="winkel.html?cat=${k.slug}" aria-pressed="${k === c}">${esc(k.label)}</a>`).join("");
    } else chips.remove();

    const grid = $("#grid"), sortSel = $("#sort");
    sortSel.value = st.sort;
    let shown = 24;
    function filtered() {
      let l = st.q ? search(st.q).filter(p => !c || base.includes(p)) : base.slice();
      if (st.min) l = l.filter(p => p.price >= +st.min);
      if (st.max) l = l.filter(p => p.price < +st.max);
      if (st.sale) l = l.filter(onSale);
      if (st.stock) l = l.filter(p => p.stock);
      if (st.sort === "low") l.sort((a, b) => a.price - b.price);
      if (st.sort === "high") l.sort((a, b) => b.price - a.price);
      if (st.sort === "name") l.sort((a, b) => a.title.localeCompare(b.title, "nl"));
      if (st.sort === "new") l.sort((a, b) => b.id - a.id);
      return l;
    }
    function syncUrl() {
      const u = new URLSearchParams();
      ["cat", "q", "min", "max", "sort"].forEach(k => st[k] && u.set(k, st[k]));
      if (st.sale) u.set("sale", "1"); if (st.stock) u.set("stock", "1");
      history.replaceState(null, "", "winkel.html" + (u.toString() ? "?" + u : ""));
    }
    function active() {
      const a = [];
      if (st.q) a.push(["q", `Zoekterm: ${st.q}`]);
      if (st.min || st.max) a.push(["price", st.min && st.max ? `${eur(+st.min)} tot ${eur(+st.max)}` : st.min ? `Vanaf ${eur(+st.min)}` : `Tot ${eur(+st.max)}`]);
      if (st.sale) a.push(["sale", "Aanbiedingen"]);
      if (st.stock) a.push(["stock", "Leverbaar"]);
      return a;
    }
    function draw(keep) {
      const l = filtered();
      $("#side").innerHTML = sideHtml(); $("#fpane").innerHTML = sideHtml();
      const a = active();
      $("#active").innerHTML = a.length ? a.map(([k, t]) => `<button type="button" class="afil" data-clear="${k}">${esc(t)} ${ic("x")}</button>`).join("") + `<button type="button" class="clearall" data-clear="all">Alles wissen</button>` : "";
      $("#fcount").textContent = a.length ? `(${a.length})` : "";
      $("#count").textContent = `${l.length} ${l.length === 1 ? "product" : "producten"}`;
      if (!keep) shown = 24;
      grid.innerHTML = l.slice(0, shown).map(card).join("");
      $("#empty").hidden = !!l.length;
      $("#more").hidden = l.length <= shown;
      $("#more-txt").textContent = `${Math.min(shown, l.length)} van ${l.length} producten`;
      $("#fshow").textContent = `Toon ${l.length} producten`;
      syncUrl(); observe(); updateCounts();
    }
    const root = document.body;
    root.addEventListener("click", e => {
      const r = e.target.closest("[data-range]");
      if (r) { const [a, b] = r.dataset.range.split("-"); const on = r.getAttribute("aria-pressed") === "true"; st.min = on ? "" : a; st.max = on ? "" : b; draw(); return; }
      const cl = e.target.closest("[data-clear]");
      if (cl) { const k = cl.dataset.clear; if (k === "all") Object.assign(st, { q: "", min: "", max: "", sale: false, stock: false }); else if (k === "price") st.min = st.max = ""; else st[k] = k === "q" ? "" : false; draw(); return; }
      if (e.target.closest("[data-fopen]")) { $("#fdrawer").classList.add("open"); document.documentElement.classList.add("locked"); }
      if (e.target.closest("[data-fclose]")) { $("#fdrawer").classList.remove("open"); document.documentElement.classList.remove("locked"); }
    });
    root.addEventListener("change", e => { const f = e.target.closest("[data-flag]"); if (f) { st[f.dataset.flag] = f.checked; draw(); } });
    root.addEventListener("submit", e => { const f = e.target.closest("[data-minmax]"); if (!f) return; e.preventDefault(); st.min = f.min.value; st.max = f.max.value; draw(); });
    sortSel.addEventListener("change", () => { st.sort = sortSel.value; draw(); });
    $("#more button").addEventListener("click", () => { shown += 24; draw(true); });
    draw();
  };

  R.product = () => {
    const p = bySlug[qs.get("p")] || products[0];
    const c = p.cats.map(s => catBySlug[s]).find(Boolean), top = c && topOf(c.slug);
    const d = plain(p.desc);
    const path = `product.html?p=${p.slug}`;
    seo({
      title: `${p.title}${p.code ? " " + p.code : ""} | Klassiek Sanitair`,
      desc: (d && d.length > 40 ? d.slice(0, 140).replace(/\s\S*$/, "") + "…" : `${p.title} voor ${eur(p.price)} incl. btw.`) + " Retour binnen 14 werkdagen.",
      path, image: p.imgs[0],
      ld: [{
        "@context": "https://schema.org", "@type": "Product", name: p.title, image: p.imgs.map(i => SITE + "/" + i),
        description: d || p.title, sku: p.code || String(p.id), category: c ? c.label : undefined,
        brand: /heritage|granley|dorchester|victoria/i.test(p.name + p.cats.join(" ")) ? { "@type": "Brand", name: "Heritage" } : undefined,
        offers: { "@type": "Offer", url: SITE + "/" + path, priceCurrency: "EUR", price: p.price.toFixed(2),
          availability: p.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", itemCondition: "https://schema.org/NewCondition",
          seller: { "@type": "Organization", name: "Klassiek Sanitair" } }
      }, crumbsLd([["Home", "index.html"]].concat(top ? [[top.label, `winkel.html?cat=${top.slug}`]] : []).concat(c && c !== top ? [[c.label, `winkel.html?cat=${c.slug}`]] : []).concat([[p.title, path]]))]
    });
    $("#crumbs").innerHTML = `<a href="index.html">Home</a><span>/</span>` + (top ? `<a href="winkel.html?cat=${top.slug}">${esc(top.label)}</a><span>/</span>` : "") +
      (c && c !== top ? `<a href="winkel.html?cat=${c.slug}">${esc(c.label)}</a><span>/</span>` : "") + `<span>${esc(p.title)}</span>`;
    $("#pd").innerHTML = `
      <div class="gallery rv"><div class="main" id="zoom">${onSale(p) ? `<span class="tag">−${Math.round((1 - p.price / p.regular) * 100)}%</span>` : ""}<img id="main" src="${p.imgs[0]}" alt="${esc(p.title)}" width="800" height="800"></div>
        ${p.imgs.length > 1 ? `<div class="thumbs">${p.imgs.map((s, i) => `<button type="button" data-src="${s}"${i ? "" : ' aria-current="true"'} aria-label="Foto ${i + 1}"><img src="${s}" alt=""></button>`).join("")}</div>` : ""}</div>
      <div class="info">
        <div class="rv">${p.code ? `<span class="plate">Art. ${p.code}</span>` : `<span class="kicker">${esc(c ? c.label : "Collectie")}</span>`}</div>
        <h1 class="lines" style="margin-top:${p.code ? 0 : 16}px"><span class="ln"><span style="--i:0">${esc(p.title)}</span></span></h1>
        <div class="rv" style="--d:.15s">
          <div class="price-big">${onSale(p) ? `<s>${eur(p.regular)}</s><span style="color:var(--sale)">${eur(p.price)}</span>` : eur(p.price)}</div>
          <div class="vat">Inclusief btw${onSale(p) ? ` · je bespaart ${eur(p.regular - p.price)}` : ""}</div>
          <div class="stock${p.stock ? "" : " out"}">${p.stock ? "Leverbaar" : "Tijdelijk niet leverbaar"}</div>
          <div class="buy" id="buyrow">
            <div class="qty"><button type="button" data-q="-1" aria-label="Minder">${ic("minus")}</button><input id="qty" type="number" min="1" max="99" value="1" aria-label="Aantal"><button type="button" data-q="1" aria-label="Meer">${ic("plus")}</button></div>
            <button class="btn btn-dark" type="button" id="buy" ${p.stock ? "" : "disabled"}>${ic("bag")} In winkelmand</button>
            <button class="wishbtn" type="button" data-wish="${p.id}" aria-pressed="${!!wish()[p.id]}" aria-label="Bewaren op verlanglijst">${ic("heart")}</button>
          </div>
          <ul class="assure">
            <li>${ic("back")} <span><b>Retour binnen 14 werkdagen</b> in onbeschadigde verpakking</span></li>
            <li>${ic("store")} <span><b>Ophalen of bekijken</b> in de showroom, op afspraak</span></li>
            <li>${ic("phone")} <span><b>Vragen over maat of montage?</b> Bel <a class="ilink" href="tel:+31651605118">06 51 60 51 18</a></span></li>
          </ul>
          ${p.desc ? `<details class="acc" open><summary>Omschrijving ${ic("plus")}</summary><div class="desc">${p.desc}</div></details>` : ""}
          <details class="acc"><summary>Specificaties ${ic("plus")}</summary><div class="desc"><table>
            ${p.code ? `<tr><th>Artikelnummer</th><td>${p.code}</td></tr>` : ""}<tr><th>Categorie</th><td>${esc(c ? c.label : "")}</td></tr>
            <tr><th>Prijs</th><td>${eur(p.price)} incl. btw</td></tr><tr><th>Levering</th><td>${p.stock ? "Leverbaar" : "Tijdelijk niet leverbaar"}</td></tr></table></div></details>
          <details class="acc"><summary>Verzenden en retour ${ic("plus")}</summary><div class="desc"><p>Retourneren kan binnen 14 werkdagen in onbeschadigde verpakking, naar Maasdijk 251, 4261 AK Wijk en Aalburg, of afgeven in de showroom. Lees het <a class="ilink" href="retourbeleid.html">retourbeleid</a>.</p></div></details>
        </div>
      </div>`;
    // vaste koopbalk zodra de knop uit beeld is
    const sticky = document.createElement("div"); sticky.className = "sticky-buy"; sticky.setAttribute("aria-hidden", "true");
    sticky.innerHTML = `<div class="wrap"><img src="${p.imgs[0]}" alt=""><div class="t"><b>${esc(p.title)}</b><span class="num">${eur(p.price)}</span></div><button class="btn btn-dark" type="button" data-add="${p.id}" tabindex="-1" ${p.stock ? "" : "disabled"}>${ic("bag")} In winkelmand</button></div>`;
    document.body.appendChild(sticky);
    new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top < 0; sticky.classList.toggle("on", on); sticky.setAttribute("aria-hidden", !on); }).observe($("#buyrow"));

    $$(".thumbs button").forEach(b => b.addEventListener("click", () => {
      const m = $("#main"); m.style.opacity = 0;
      setTimeout(() => { m.src = b.dataset.src; m.style.opacity = 1; }, 180);
      $$(".thumbs button").forEach(x => x.removeAttribute("aria-current")); b.setAttribute("aria-current", "true");
    }));
    const z = $("#zoom");
    if (finePointer) {
      z.addEventListener("mousemove", e => { const r = z.getBoundingClientRect(); z.style.setProperty("--zx", ((e.clientX - r.left) / r.width * 100) + "%"); z.style.setProperty("--zy", ((e.clientY - r.top) / r.height * 100) + "%"); });
      z.addEventListener("mouseenter", () => z.classList.add("zoom"));
      z.addEventListener("mouseleave", () => z.classList.remove("zoom"));
    }
    const qi = $("#qty");
    $$("[data-q]").forEach(b => b.addEventListener("click", () => { qi.value = Math.min(99, Math.max(1, (+qi.value || 1) + +b.dataset.q)); }));
    $("#buy").addEventListener("click", () => addToCart(p.id, Math.max(1, Math.min(99, +qi.value || 1))));
    const rel = (c ? inCat(c.slug) : products).filter(x => x !== p).slice(0, 4);
    $("#related").innerHTML = rel.map(card).join("");
    $("#related-sec").hidden = !rel.length;
    // recent bekeken
    let rec = []; try { rec = JSON.parse(localStorage.getItem("ks-recent")) || []; } catch (e) { }
    const recent = rec.filter(id => id !== p.id).map(id => byId[id]).filter(Boolean).slice(0, 4);
    $("#recent").innerHTML = recent.map(card).join(""); $("#recent-sec").hidden = !recent.length;
    localStorage.setItem("ks-recent", JSON.stringify([p.id].concat(rec.filter(id => id !== p.id)).slice(0, 12)));
  };

  R.cart = () => {
    seo({ title: "Winkelmand | Klassiek Sanitair", path: "winkelmand.html" });
    function draw() {
      const items = cartItems(), total = cartTotal(), count = items.reduce((a, x) => a + x.n, 0);
      $("#cart").innerHTML = items.length ? `
        <div><div class="lines">${items.map(({ p, n }, i) => `
          <div class="line" style="animation-delay:${i * 0.05}s">
            <a class="ph" href="product.html?p=${p.slug}"><img src="${p.imgs[0]}" alt=""></a>
            <div>${p.code ? `<span class="plate">${p.code}</span>` : ""}<h3><a href="product.html?p=${p.slug}">${esc(p.title)}</a></h3>
              <span class="price" style="color:var(--text-2);font-weight:400">${eur(p.price)} per stuk</span> · <button class="rm" type="button" data-set="${p.id}" data-n="0">Verwijderen</button></div>
            <div class="qty"><button type="button" data-set="${p.id}" data-n="${n - 1}" aria-label="Minder">${ic("minus")}</button><input value="${n}" readonly aria-label="Aantal"><button type="button" data-set="${p.id}" data-n="${n + 1}" aria-label="Meer">${ic("plus")}</button></div>
            <div class="sum">${eur(p.price * n)}</div>
          </div>`).join("")}</div>
          <a class="link" href="winkel.html" style="margin-top:24px">${ic("left")} Verder winkelen</a></div>
        <aside class="summary"><img src="img/logo-cream.png" alt="" style="width:72px;margin:0 auto">
          <h2>Overzicht</h2>
          <div class="row"><span>${count} ${count === 1 ? "artikel" : "artikelen"}</span><span>${eur(total)}</span></div>
          <div class="row"><span>Verzending</span><span>Bij afrekenen</span></div>
          <div class="row total"><span>Totaal incl. btw</span><span>${eur(total)}</span></div>
          <a class="btn btn-gold" href="afrekenen.html">${ic("lock")} Veilig afrekenen</a>
          <p class="note">Liever eerst advies? Bel <a href="tel:+31651605118">06 51 60 51 18</a> of mail <a href="mailto:info@klassieksanitair.nl">info@klassieksanitair.nl</a></p>
        </aside>` : `<div class="empty" style="grid-column:1/-1"><p>Je winkelmand is nog leeg</p><a class="btn btn-dark" href="winkel.html">Bekijk de collectie ${ic("arrow", "go")}</a></div>`;
    }
    $("#cart").addEventListener("click", e => { if (e.target.closest("[data-set]")) setTimeout(draw, 0); });
    document.addEventListener("ks:cart", draw);
    draw();
  };

  R.checkout = () => {
    seo({ title: "Afrekenen | Klassiek Sanitair", path: "afrekenen.html" });
    const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m);
    const items = cartItems(), total = cartTotal();
    if (!items.length) { $("#checkout").innerHTML = `<div class="empty" style="grid-column:1/-1"><p>Je winkelmand is leeg</p><a class="btn btn-dark" href="winkel.html">Bekijk de collectie</a></div>`; return; }
    $("#sum-lines").innerHTML = items.map(({ p, n }) => `<div class="cl"><span class="ph"><img src="${p.imgs[0]}" alt=""><i class="num">${n}</i></span><span class="t">${esc(p.title)}</span><span class="num">${eur(p.price * n)}</span></div>`).join("");
    $("#sum-sub").textContent = eur(total); $("#sum-tot").textContent = eur(total);
    const form = $("#coform");
    const setMode = () => { const pick = form.mode.value === "pickup"; $("#addr").hidden = pick; $$("#addr input").forEach(i => i.required = !pick && i.dataset.req === "1"); $("#sum-ship").textContent = pick ? "Ophalen, gratis" : "Volgt na adres"; };
    form.addEventListener("change", e => { if (e.target.name === "mode") setMode(); });
    setMode();
    form.addEventListener("submit", e => {
      e.preventDefault();
      $("#co-msg").hidden = false; $("#co-msg").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    });
  };

  R.wish = () => {
    seo({ title: "Verlanglijst | Klassiek Sanitair", path: "verlanglijst.html" });
    const draw = () => { const l = Object.keys(wish()).map(id => byId[id]).filter(Boolean); $("#grid").innerHTML = l.map(card).join(""); $("#empty").hidden = !!l.length; observe(); };
    document.addEventListener("ks:wish", draw); draw();
  };

  /* ---------- Beweging ---------- */
  let io;
  function observe() {
    if (reduced) { $$(".rv,.lines,.clip,.visual").forEach(el => el.classList.add("in")); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const t = e.target; io.unobserve(t);
      if (t.dataset.clipHost) t.querySelectorAll(":scope > .clip").forEach(c => c.classList.add("in"));
      t.classList.add("in");
    }), { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    $$(".rv:not(.in),.lines:not(.in),.visual:not(.in)").forEach(el => io.observe(el));
    $$(".clip:not(.in)").forEach(el => { const h = el.parentElement; h.dataset.clipHost = "1"; io.observe(h); });
  }
  function splitWords() { $$(".words").forEach(el => { el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(" "); }); }
  function counters() {
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, from = +(el.dataset.from || 0), t0 = performance.now(), dur = 1600;
      const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); };
      reduced ? (el.textContent = to) : requestAnimationFrame(step);
    }), { threshold: 0.4 });
    $$("[data-count]").forEach(el => cio.observe(el));
  }
  function scrollFx() {
    const hdr = $(".hdr"), par = $$("[data-parallax]"), words = $$(".words");
    let last = scrollY, ticking = false;
    function frame() {
      ticking = false;
      const y = scrollY, vh = innerHeight;
      hdr.classList.toggle("scrolled", y > 40);
      const busy = $("#mega").classList.contains("open") || $("#search").classList.contains("open") || $$(".suggest").some(s => !s.hidden);
      if (!busy) hdr.classList.toggle("hide", y > 500 && y > last + 2);
      if (y < last - 2) hdr.classList.remove("hide");
      last = y;
      if (reduced) return;
      par.forEach(el => {
        const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        el.style.transform = `translate3d(0, ${(-(r.top + r.height / 2 - vh / 2) / vh * parseFloat(el.dataset.parallax) * 100).toFixed(2)}%, 0)`;
      });
      words.forEach(el => {
        const r = el.getBoundingClientRect(), spans = el.children;
        const n = Math.round(Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35))) * spans.length);
        for (let i = 0; i < spans.length; i++) spans[i].classList.toggle("on", i < n);
      });
    }
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    frame();
  }
  function rails() {
    $$(".rail").forEach(rail => {
      const bar = rail.parentElement.querySelector(".progress i");
      const upd = () => { const max = rail.scrollWidth - rail.clientWidth, vis = rail.clientWidth / rail.scrollWidth; if (!bar) return; bar.style.width = (vis * 100) + "%"; bar.style.transform = `translateX(${(max ? rail.scrollLeft / max : 0) * (1 / vis - 1) * 100}%)`; };
      rail.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
      const step = () => rail.querySelector(".acard").getBoundingClientRect().width + 24;
      $$("[data-rail]").forEach(b => b.addEventListener("click", () => rail.scrollBy({ left: +b.dataset.rail * step(), behavior: "smooth" })));
      let down = false, sx = 0, sl = 0, moved = false;
      rail.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
      addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; rail.classList.add("drag"); } rail.scrollLeft = sl - dx; });
      addEventListener("pointerup", () => { if (!down) return; down = false; setTimeout(() => rail.classList.remove("drag"), 0); });
      rail.addEventListener("click", e => { if (moved) e.preventDefault(); }, true);
    });
  }
  function transitions() {
    const pt = $(".pt");
    if (sessionStorage.getItem("ks-pt") && !reduced) {
      sessionStorage.removeItem("ks-pt");
      pt.style.transform = "none";
      requestAnimationFrame(() => requestAnimationFrame(() => { pt.style.transition = "transform .7s cubic-bezier(.65,0,.35,1)"; pt.style.transform = "translateY(-100%)"; }));
    }
    document.addEventListener("click", e => {
      const a = e.target.closest("a[href]"); if (!a || reduced || e.defaultPrevented) return;
      const href = a.getAttribute("href");
      if (a.target || e.metaKey || e.ctrlKey || e.shiftKey || /^(https?:|mailto:|tel:|#)/.test(href) || href.includes("#")) return;
      e.preventDefault();
      sessionStorage.setItem("ks-pt", "1");
      pt.style.transition = "none"; pt.style.transform = "translateY(100%)";
      requestAnimationFrame(() => { pt.style.transition = "transform .45s cubic-bezier(.65,0,.35,1)"; pt.style.transform = "none"; });
      setTimeout(() => { location.href = href; }, 460);
    });
    addEventListener("pageshow", e => { if (e.persisted) { pt.style.transition = "none"; pt.style.transform = "translateY(100%)"; } });
  }
  function loader() {
    const l = $(".loader"); if (!l) return Promise.resolve();
    if (reduced || sessionStorage.getItem("ks-seen")) { l.remove(); return Promise.resolve(); }
    sessionStorage.setItem("ks-seen", "1"); sessionStorage.removeItem("ks-pt");
    return new Promise(res => setTimeout(() => { l.classList.add("done"); setTimeout(res, 350); setTimeout(() => l.remove(), 1200); }, 1100));
  }

  function wireChrome() {
    const mega = $("#mega"), megaIn = $("#mega-in"), search = $("#search");
    let mt;
    const closeMega = () => { mega.classList.remove("open"); $$("[data-mega]").forEach(a => a.classList.remove("on")); };
    if (finePointer) {
      $$("[data-mega]").forEach(a => a.addEventListener("mouseenter", () => {
        clearTimeout(mt); mt = setTimeout(() => { megaIn.innerHTML = megaHtml(catBySlug[a.dataset.mega]); $$("[data-mega]").forEach(x => x.classList.toggle("on", x === a)); mega.classList.add("open"); }, 90);
      }));
      $(".catnav").addEventListener("mouseleave", e => { if (!mega.contains(e.relatedTarget)) { clearTimeout(mt); closeMega(); } });
      mega.addEventListener("mouseleave", e => { if (!e.relatedTarget || !e.relatedTarget.closest(".catnav")) closeMega(); });
    }
    $$("form.sbox").forEach(wireSearch);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") { closeMega(); search.classList.remove("open"); $("#drawer").classList.remove("open"); closeMini(); const fd = $("#fdrawer"); if (fd) fd.classList.remove("open"); document.documentElement.classList.remove("locked"); }
      if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); const d = $("#q-desk"); (d && d.offsetParent ? d : $("#q-mob")).focus(); if (!d.offsetParent) search.classList.add("open"); }
    });
    $("[data-search]").addEventListener("click", () => { search.classList.toggle("open"); if (search.classList.contains("open")) setTimeout(() => $("#q-mob").focus(), 200); });
    $("[data-drawer]").addEventListener("click", () => $("#drawer").classList.add("open"));
    $$("[data-close]").forEach(b => b.addEventListener("click", () => $("#drawer").classList.remove("open")));
    $("[data-mini]").addEventListener("click", e => { if (page === "cart") return; e.preventDefault(); e.stopPropagation(); openMini(); });
    $$("[data-mini-close]").forEach(b => b.addEventListener("click", closeMini));
    $("#mini").addEventListener("click", e => {
      const s = e.target.closest("[data-set]"); if (!s) return;
      setQty(s.dataset.set, +s.dataset.n); $("#mini .body").innerHTML = miniHtml(); document.dispatchEvent(new Event("ks:cart"));
    });
    document.addEventListener("click", e => {
      const w = e.target.closest("[data-wish]");
      if (w) { e.preventDefault(); e.stopPropagation(); toggleWish(+w.dataset.wish); document.dispatchEvent(new Event("ks:wish")); return; }
      const b = e.target.closest("[data-add]"); if (!b || b.disabled) return;
      e.preventDefault(); e.stopPropagation(); addToCart(+b.dataset.add);
    });
  }

  /* ---------- Cookiemelding (alleen functionele opslag, geen tracking) ---------- */
  function cookieNotice() {
    try { if (localStorage.getItem("ks-cookie")) return; } catch (e) { return; }
    const el = document.createElement("div");
    el.className = "cookie"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Cookiemelding");
    el.innerHTML = `<p><b>Cookies</b>We gebruiken alleen functionele opslag, zodat je winkelmand en verlanglijst bewaard blijven. Geen tracking en geen advertentiecookies.</p>
      <div class="row"><button class="btn btn-gold" type="button" data-cookie-ok>Prima</button><a class="link" href="cookies.html">Meer over cookies</a></div>`;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add("on"), reduced ? 0 : 1200);
    el.querySelector("[data-cookie-ok]").addEventListener("click", () => {
      try { localStorage.setItem("ks-cookie", "1"); } catch (e) { }
      el.classList.remove("on"); setTimeout(() => el.remove(), 500);
    });
  }

  /* ---------- Start ---------- */
  $("#site-header").outerHTML = header();
  $("#site-footer").outerHTML = footer();
  if (!$("main").id) $("main").id = "main";
  $$("[data-ic]").forEach(el => el.outerHTML = ic(el.dataset.ic, el.dataset.cls || ""));
  wireChrome();
  updateCounts();
  if (R[page]) R[page]();
  splitWords();
  transitions();
  scrollFx();
  rails();
  loader().then(() => { observe(); counters(); cookieNotice(); });
})();
