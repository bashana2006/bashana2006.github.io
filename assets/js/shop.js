/* ==========================================================================
   Shop page: product grid, product view, cart drawer, ordering, scroll motion.
   Products and settings live in products.js.

   Scroll motion (skipped when the visitor prefers reduced motion):
   - Opening: the word SHOP rises and stretches through Archivo's width axis;
     as you scroll away it condenses again.
   - Designs: each image opens from a window, and the middle column drifts at its own speed.
   - Made to order: slides over the design grid like a card, which recedes beneath it.
   - Project names stretch as they reach the middle of the screen.
   - How ordering works: the line draws across and the numerals widen.
   ========================================================================== */
(() => {
  'use strict';

  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const animate = hasGsap && !reduce;
  const S = window.SHOP;

  if (!S) { console.error('products.js did not load'); return; }

  const maxWidthAxis = () => (innerWidth > 860 ? 125 : 78);
  const minWidthAxis = 62;
  const money = (n) => S.currency + ' ' + Number(n).toLocaleString('en-US');
  const byId = Object.fromEntries(S.products.map((p) => [p.id, p]));
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let lenis = null;
  if (animate && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ------------------------------------------------------------------
     Cart (kept in localStorage when the browser allows it)
     ------------------------------------------------------------------ */
  const KEY = 'bm-shop-cart';
  const load = () => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter((id) => byId[id]) : []; }
    catch (e) { return []; }
  };
  let cart = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* private mode: cart lasts for this visit */ } };
  const inCart = (id) => cart.includes(id);
  const total = () => cart.reduce((n, id) => n + (byId[id].price || 0), 0);

  /* ------------------------------------------------------------------
     Render products and made-to-order rows
     ------------------------------------------------------------------ */
  const grid = $('#grid');
  grid.innerHTML = S.products.map((p) => `
    <article class="pcard" data-id="${esc(p.id)}">
      <button class="pcard__imgbtn" type="button" data-open="${esc(p.id)}" aria-label="View ${esc(p.title)}">
        <img src="${esc(p.img)}" alt="${esc(p.alt)}" width="1200" height="1200" loading="lazy">
      </button>
      <div class="pcard__meta">
        <h3 class="pcard__title"><button class="pcard__open" type="button" data-open="${esc(p.id)}">${esc(p.title)}</button></h3>
        <p class="pcard__price">${p.price ? money(p.price) : 'Ask for price'}</p>
      </div>
      <p class="pcard__series">${esc(p.series || '')}</p>
      <p class="pcard__fmt">${esc(p.format || '')}</p>
      <button class="btn" type="button" data-add="${esc(p.id)}"><span>Add to cart</span></button>
    </article>`).join('');

  const customList = $('#customList');
  customList.innerHTML = S.custom.map((c) => `
    <li class="proj">
      <span class="proj__rule"></span>
      <h3 class="proj__name stretch" data-stretch>${esc(c.name)}</h3>
      <p class="proj__desc">Quote on request.</p>
      <a class="proj__link" href="mailto:${esc(S.email)}?subject=${encodeURIComponent('Quote request: ' + c.name)}" data-quote="${esc(c.name)}" target="_blank" rel="noopener">Request a quote</a>
    </li>`).join('');

  const wa = (text) => 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(text);
  $$('[data-quote]').forEach((a) => {
    a.href = wa('Hi Bashana, I would like a quote for: ' + a.dataset.quote + '.\n\nHere is what I need:\n');
  });
  $('#deliveryNote').textContent = S.deliveryNote;
  $('#stepNote').textContent = S.deliveryNote;

  /* ------------------------------------------------------------------
     Layers: product view, cart drawer, menu
     ------------------------------------------------------------------ */
  const backdrop = $('#backdrop');
  const layers = { view: $('#view'), cart: $('#drawer') };
  const order = []; // open layers, last is on top
  const lastFocus = {};
  let menuOpen = false;

  function syncLock() {
    const locked = order.length > 0 || menuOpen;
    if (lenis) (locked ? lenis.stop() : lenis.start());
    else doc.style.overflow = locked ? 'hidden' : '';
    backdrop.classList.toggle('is-on', order.length > 0);
    $('#top').inert = order.length > 0;
    $('#bar').inert = order.length > 0;
  }
  function openLayer(name) {
    if (order.includes(name)) return;
    const el = layers[name];
    lastFocus[name] = document.activeElement;
    order.push(name);
    el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    syncLock();
    setTimeout(() => { const f = $('[data-close]', el); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function closeLayer(name) {
    const i = order.indexOf(name);
    if (i < 0) return;
    order.splice(i, 1);
    const el = layers[name];
    el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true');
    syncLock();
    const back = lastFocus[name];
    setTimeout(() => { if (back && document.contains(back) && !$('#bar').inert) back.focus({ preventScroll: true }); }, 60);
  }
  $$('[data-close]').forEach((b) => b.addEventListener('click', () => closeLayer(b.closest('.view') ? 'view' : 'cart')));
  backdrop.addEventListener('click', () => { if (order.length) closeLayer(order[order.length - 1]); });

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (order.length) closeLayer(order[order.length - 1]);
      else if (menuOpen) { setMenu(false); $('#menuBtn').focus(); }
    }
    if (e.key === 'Tab' && order.length) { // keep focus inside the top layer
      const el = layers[order[order.length - 1]];
      const f = $$('a[href], button:not([disabled]), input, textarea', el).filter((n) => n.offsetParent !== null && !n.hidden);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  const menuBtn = $('#menuBtn');
  function setMenu(open) {
    menuOpen = open;
    doc.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    $('.menu-btn__text', menuBtn).textContent = open ? 'Close' : 'Menu';
    syncLock();
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  $$('[data-menu-close]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); setMenu(false); }));

  /* ------------------------------------------------------------------
     Cart UI
     ------------------------------------------------------------------ */
  const countEl = $('#cartCount');
  const linesEl = $('#cartLines');
  const nameEl = $('#orderName');
  const noteEl = $('#orderNote');
  const waBtn = $('#orderWa');
  const mailBtn = $('#orderMail');
  const toastEl = $('#toast');
  let toastTimer;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2200);
  }

  function orderText() {
    const lines = cart.map((id) => { const p = byId[id]; return '• ' + (p.series ? p.series + ': ' : '') + p.title + (p.price ? ' (' + money(p.price) + ')' : ''); });
    const note = noteEl.value.trim();
    return 'Hi Bashana, I would like to order from your shop:\n\n' + lines.join('\n') +
      '\n\nTotal: ' + money(total()) + '\nName: ' + nameEl.value.trim() + (note ? '\nNote: ' + note : '');
  }
  function refreshLinks() {
    const empty = cart.length === 0;
    [waBtn, mailBtn].forEach((b) => b.setAttribute('aria-disabled', String(empty)));
    const text = orderText();
    waBtn.href = wa(text);
    mailBtn.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent('Shop order from ' + (nameEl.value.trim() || 'a customer')) + '&body=' + encodeURIComponent(text);
  }

  function renderCart(bump) {
    countEl.textContent = cart.length;
    if (bump) { countEl.classList.remove('is-bump'); void countEl.offsetWidth; countEl.classList.add('is-bump'); }
    $('#cartEmpty').hidden = cart.length > 0;
    linesEl.innerHTML = cart.map((id) => {
      const p = byId[id];
      return `<li>
        <img src="${esc(p.img)}" alt="" width="72" height="72">
        <div><p class="lines__title">${esc(p.title)}</p><p class="lines__sub">${esc(p.series || '')}</p></div>
        <div><p class="lines__price">${p.price ? money(p.price) : 'Ask'}</p><button class="lines__remove" type="button" data-remove="${esc(id)}" aria-label="Remove ${esc(p.title)}">Remove</button></div>
      </li>`;
    }).join('');
    $('#cartTotal').textContent = money(total());
    $$('[data-add]').forEach((b) => {
      const on = inCart(b.dataset.add);
      b.classList.toggle('is-in', on);
      $('span', b).textContent = on ? 'In your cart' : 'Add to cart';
    });
    syncViewButton();
    refreshLinks();
  }

  function add(id) {
    if (inCart(id)) { openLayer('cart'); return; }
    cart.push(id); save(); renderCart(true);
    toast('Added: ' + byId[id].title);
  }
  function remove(id) { cart = cart.filter((x) => x !== id); save(); renderCart(false); }

  grid.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) { if (inCart(addBtn.dataset.add)) openLayer('cart'); else add(addBtn.dataset.add); return; }
    const openBtn = e.target.closest('[data-open]');
    if (openBtn) openView(openBtn.dataset.open);
  });
  linesEl.addEventListener('click', (e) => { const r = e.target.closest('[data-remove]'); if (r) remove(r.dataset.remove); });
  $('#cartBtn').addEventListener('click', () => openLayer('cart'));
  [nameEl, noteEl].forEach((el) => el.addEventListener('input', () => { refreshLinks(); if (nameEl.value.trim()) $('#nameErr').hidden = true; }));

  // Ordering needs a name, so the message says who it is from.
  [waBtn, mailBtn].forEach((b) => b.addEventListener('click', (e) => {
    if (!cart.length) { e.preventDefault(); return; }
    if (!nameEl.value.trim()) {
      e.preventDefault();
      $('#nameErr').hidden = false;
      nameEl.focus();
    }
  }));
  $('#orderForm').addEventListener('submit', (e) => e.preventDefault());

  /* ------------------------------------------------------------------
     Product view
     ------------------------------------------------------------------ */
  let viewId = null;
  function openView(id) {
    const p = byId[id]; if (!p) return;
    viewId = id;
    const img = $('#viewImg'); img.src = p.img; img.alt = p.alt;
    $('#viewSeries').textContent = p.series || '';
    $('#viewTitle').textContent = p.title;
    $('#viewPrice').textContent = p.price ? money(p.price) : 'Ask for price';
    $('#viewBlurb').textContent = p.blurb || '';
    $('#viewFormat').textContent = p.format || '';
    $('#viewUse').textContent = S.useNote || '';
    $('#viewAsk').href = wa('Hi Bashana, I have a question about the design "' + p.title + '"' + (p.series ? ' (' + p.series + ')' : '') + '.');
    const pay = $('#viewPay');
    if (p.payLink) { pay.href = p.payLink; pay.hidden = false; } else pay.hidden = true;
    syncViewButton();
    $('#view').scrollTop = 0;
    openLayer('view');
  }
  function syncViewButton() {
    if (!viewId) return;
    const b = $('#viewAdd');
    b.textContent = inCart(viewId) ? 'In your cart. View cart' : 'Add to cart';
    b.classList.toggle('is-in', inCart(viewId));
  }
  $('#viewAdd').addEventListener('click', () => {
    if (inCart(viewId)) { closeLayer('view'); setTimeout(() => openLayer('cart'), 350); }
    else add(viewId);
  });

  /* ------------------------------------------------------------------
     Scroll progress, fitting, words
     ------------------------------------------------------------------ */
  const progress = $('#progress');
  const updateProgress = () => {
    const max = doc.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', updateProgress, { passive: true });

  function fit(el, inners) {
    const prevW = el.style.getPropertyValue('--w');
    el.style.setProperty('--w', maxWidthAxis());
    el.style.setProperty('--fs', '100px');
    const widest = Math.max(...inners.map((i) => i.getBoundingClientRect().width));
    el.style.setProperty('--fs', (100 * el.clientWidth / widest * 0.995) + 'px');
    if (prevW) el.style.setProperty('--w', prevW);
  }
  const word = $('#shopWord');
  const mail = $('#contactMail');
  const refit = () => { fit(word, $$('.line__in', word)); fit(mail, $$('.line__in', mail)); };

  renderCart(false);

  /* ------------------------------------------------------------------
     Reduced motion or no libraries: stop at a fully visible page
     ------------------------------------------------------------------ */
  const loader = $('#loader');
  if (!animate) {
    if (loader) loader.remove();
    document.fonts.ready.then(refit);
    addEventListener('resize', refit);
    updateProgress();
    return;
  }

  /* ------------------------------------------------------------------
     Motion
     ------------------------------------------------------------------ */
  function opening() {
    if (lenis) lenis.stop();
    gsap.set('#shopWord .line__in', { yPercent: 110 });
    gsap.set('.shop-hero__foot > *', { opacity: 0, y: 24 });
    gsap.set(word, { '--w': minWidthAxis });
    gsap.timeline({ onComplete: () => { loader.remove(); syncLock(); } })
      .to(loader, { yPercent: -100, duration: 0.95, ease: 'power4.inOut', delay: 0.2 })
      .to('#shopWord .line__in', { yPercent: 0, duration: 1.3, ease: 'power4.out' }, '-=0.4')
      .to(word, { '--w': maxWidthAxis(), duration: 2.2, ease: 'power3.inOut' }, '<')
      .to('.shop-hero__foot > *', { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, '-=1.2');
  }

  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 861px)', mob: '(max-width: 860px)' }, (ctx) => {
    const { desk } = ctx.conditions;

    $$('.sec-title .mask > span').forEach((s) => {
      gsap.from(s, { yPercent: 115, duration: 1.2, ease: 'power4.out',
        scrollTrigger: { trigger: s.closest('.sec-title'), start: 'top 90%', once: true } });
    });

    /* Hero: condense the word as the page scrolls away */
    refit();
    gsap.fromTo('#shopHeroInner', { yPercent: 0 }, { yPercent: -14, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '#shopHero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo(word, { '--w': maxWidthAxis() }, { '--w': 78, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '#shopHero', start: 'top top', end: 'bottom 20%', scrub: true } });

    /* Designs: windows open, middle column drifts */
    $$('.pcard').forEach((card, i) => {
      const clip = $('.pcard__imgbtn', card), img = $('img', card);
      gsap.fromTo(clip, { clipPath: 'inset(26% 28% 26% 28%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: card, start: 'top 95%', end: 'top 45%', scrub: true } });
      gsap.fromTo(img, { scale: 1.5 }, { scale: 1, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top 95%', end: 'top 35%', scrub: true } });
    });
    if (desk) {
      gsap.utils.toArray('.pcard:nth-child(3n + 2)').forEach((card) => {
        gsap.fromTo(card, { y: 70 }, { y: -70, ease: 'none',
          scrollTrigger: { trigger: '#grid', start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }

    /* Made to order slides over the grid */
    const coverEnd = () => '+=' + innerHeight;
    ScrollTrigger.create({ trigger: '#designs', start: 'bottom bottom', end: coverEnd, pin: true, pinSpacing: false, invalidateOnRefresh: true });
    gsap.to('#grid', { scale: 0.92, transformOrigin: '50% 100%', ease: 'none',
      scrollTrigger: { trigger: '#designs', start: 'bottom bottom', end: coverEnd, scrub: true, invalidateOnRefresh: true } });

    /* Project names: reserve height at the widest, then stretch on scroll */
    $$('.proj__name').forEach((n) => {
      n.style.minHeight = '';
      const prev = n.style.getPropertyValue('--w');
      n.style.setProperty('--w', desk ? 112 : 84);
      n.style.minHeight = n.offsetHeight + 'px';
      if (prev) n.style.setProperty('--w', prev); else n.style.removeProperty('--w');
    });
    $$('.proj').forEach((row) => {
      const st = { trigger: row, start: 'top 92%', end: 'top 42%', scrub: true };
      gsap.fromTo($('.proj__name', row), { '--w': minWidthAxis }, { '--w': desk ? 112 : 84, ease: 'none', scrollTrigger: st });
      gsap.fromTo($('.proj__rule', row), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: st });
    });

    /* Steps */
    gsap.fromTo('#stepsFill', { scaleX: 0 }, { scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: '#steps', start: 'top 80%', end: 'bottom 70%', scrub: true } });
    $$('.step__n').forEach((n) => {
      gsap.fromTo(n, { '--w': minWidthAxis }, { '--w': desk ? 125 : 90, ease: 'none',
        scrollTrigger: { trigger: n, start: 'top 95%', end: 'top 45%', scrub: true } });
    });

    /* Footer */
    gsap.fromTo('#contactInner', { yPercent: -10 }, { yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'top 10%', scrub: true } });
    gsap.set(mail, { '--w': minWidthAxis });
    gsap.to(mail, { '--w': maxWidthAxis(), ease: 'none',
      scrollTrigger: { trigger: mail, start: 'top 96%', end: 'top 50%', scrub: true } });
  });

  let resizeTimer;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { refit(); ScrollTrigger.refresh(); }, 160);
  });
  document.fonts.ready.then(() => { refit(); ScrollTrigger.refresh(); opening(); updateProgress(); });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
