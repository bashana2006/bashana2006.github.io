/* ==========================================================================
   Bashana Mihindupriya, portfolio
   Scroll choreography (GSAP + ScrollTrigger, Lenis for smooth scrolling)

   1. Opening: signature draws in, curtain lifts, name rises.
   2. Hero (pinned): the name widens through Archivo's width axis while a
      circular iris opens onto the portrait.
   3. About: words fill in as you read. The section is then pinned and
      Services slides over it like a card.
   4. Services: three cards stack and recede as the next one arrives.
   5. Portfolio: every project name stretches as it reaches the middle of the screen.
   6. Celestia 25: the section pins and the campaign scrolls sideways as a film strip.
      The frame nearest the centre develops from black and white.
   7. Photography: frames open from a window, with parallax.
   8. Skills: outlined marquee whose speed and direction follow your scrolling.
   9. Experience: a timeline line draws itself.
  10. Contact: content slides up into place and the address widens.

   prefers-reduced-motion: none of the above runs, all content is visible.
   ========================================================================== */
(() => {
  'use strict';

  const doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const animate = hasGsap && !reduce;

  const maxWidthAxis = () => (innerWidth > 860 ? 125 : 78); // how wide the type is allowed to stretch
  const minWidthAxis = 62;                                   // Archivo's narrowest width

  let lenis = null;

  /* ---------- Smooth scroll ---------- */
  if (animate && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Menu and anchor navigation ---------- */
  const menuBtn = $('#menuBtn');
  const menuLabel = $('.menu-btn__text', menuBtn);
  let menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    doc.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Close' : 'Menu';
    if (lenis) (open ? lenis.stop() : lenis.start());
    else doc.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { setMenu(false); menuBtn.focus(); } });

  function goTo(id) {
    const target = $(id);
    if (!target) return;
    // pinned sections are wrapped in a spacer that holds their true place in the page
    const holder = target.parentElement && target.parentElement.classList.contains('pin-spacer') ? target.parentElement : target;
    const y = id === '#home' ? 0 : holder.getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(y, { duration: 2, easing: (t) => 1 - Math.pow(1 - t, 4), force: true });
    else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('[data-nav]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id[0] !== '#' || !$(id)) return;
      e.preventDefault();
      if (menuOpen) setMenu(false);
      goTo(id);
    });
  });

  /* ---------- Scroll progress ---------- */
  const progress = $('#progress');
  const updateProgress = () => {
    const max = doc.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- Type fitting ----------
     Sets a font-size so that `inners` (the widest line) fills its container
     when the width axis is at its maximum. Restores the current axis value after. */
  function fit(el, inners) {
    const prevW = el.style.getPropertyValue('--w');
    el.style.setProperty('--w', maxWidthAxis());
    el.style.setProperty('--fs', '100px');
    const widest = Math.max(...inners.map((i) => i.getBoundingClientRect().width));
    el.style.setProperty('--fs', (100 * el.clientWidth / widest * 0.995) + 'px');
    if (prevW) el.style.setProperty('--w', prevW);
  }
  const heroName = $('#heroName');
  const contactMail = $('#contactMail');
  const refit = () => {
    fit(heroName, $$('.line__in', heroName));
    fit(contactMail, $$('.line__in', contactMail));
  };

  /* ---------- Word-by-word text ---------- */
  $$('[data-scrub]').forEach((el) => {
    const text = el.textContent.trim();
    el.innerHTML = '<span class="sr-only">' + text + '</span>' +
      text.split(/\s+/).map((w) => '<span class="w" aria-hidden="true">' + w + '</span>').join(' ');
  });

  /* ---------- Reduced motion or missing libraries: show everything, stop here ---------- */
  if (!animate) {
    $$('.tl__item').forEach((i) => i.classList.add('is-on'));
    const fill = $('#tlFill'); if (fill) fill.style.transform = 'scaleY(1)';
    const loader = $('#loader'); if (loader) loader.remove();
    document.fonts.ready.then(refit);
    addEventListener('resize', refit);
    return;
  }

  /* ---------- Opening sequence ---------- */
  const loader = $('#loader');
  function opening() {
    if (lenis) lenis.stop();
    gsap.set('.line__in', { yPercent: 110 }); // hero name waits below its mask
    gsap.set(['.hero__foot > *', '#heroCue'], { opacity: 0, y: 24 });
    const tl = gsap.timeline({
      onComplete: () => {
        loader.remove();
        if (lenis && !menuOpen) lenis.start();
        if (location.hash.length > 1) goTo(location.hash); // arriving from another page, e.g. the shop menu
      },
    });
    tl.to('.loader__sig', { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'power2.inOut' })
      .to(loader, { yPercent: -100, duration: 1.05, ease: 'power4.inOut' }, '+=0.35')
      .to('.line__in', { yPercent: 0, duration: 1.2, stagger: 0.12, ease: 'power4.out' }, '-=0.5')
      .to(['.hero__foot > *', '#heroCue'], { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, '-=0.7');
  }

  /* ---------- Scroll choreography ---------- */
  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 861px)', mob: '(max-width: 860px)' }, (ctx) => {
    const { desk } = ctx.conditions;
    const wMax = desk ? 125 : 78;

    // Section titles rise out of a mask
    $$('.sec-title .mask > span').forEach((s) => {
      gsap.from(s, { yPercent: 115, duration: 1.2, ease: 'power4.out',
        scrollTrigger: { trigger: s.closest('.sec-title'), start: 'top 90%', once: true } });
    });

    /* 2. Hero: width axis + iris */
    refit();
    gsap.set(heroName, { '--w': minWidthAxis });
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '#home', start: 'top top', end: '+=260%', pin: true, scrub: true, anticipatePin: 1 },
    })
      .to('#heroCue', { opacity: 0, duration: 0.06 }, 0)
      .to(heroName, { '--w': wMax, duration: 0.5 }, 0)
      .fromTo('#heroIris', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(76% at 50% 50%)', duration: 0.55 }, 0.28)
      .fromTo('#heroPhoto', { scale: 1.45 }, { scale: 1, duration: 0.6 }, 0.28)
      .fromTo('#heroShade', { opacity: 0.15 }, { opacity: 0.55, duration: 0.2 }, 0.8);

    /* 3. About: words fill in, then Services slides over it */
    $$('[data-scrub]').forEach((el) => {
      gsap.fromTo($$('.w', el), { opacity: 0.14 }, {
        opacity: 1, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 84%', end: 'bottom 50%', scrub: true },
      });
    });
    const coverEnd = () => '+=' + innerHeight;
    ScrollTrigger.create({ trigger: '#about', start: 'bottom bottom', end: coverEnd, pin: true, pinSpacing: false, invalidateOnRefresh: true });
    gsap.to('#aboutInner', { scale: 0.9, transformOrigin: '50% 100%', ease: 'none',
      scrollTrigger: { trigger: '#about', start: 'bottom bottom', end: coverEnd, scrub: true, invalidateOnRefresh: true } });
    gsap.to('#aboutShade', { opacity: 0.8, ease: 'none',
      scrollTrigger: { trigger: '#about', start: 'bottom bottom', end: coverEnd, scrub: true, invalidateOnRefresh: true } });

    /* 4. Services: stacking cards */
    const cards = $$('.card');
    cards.forEach((card, i) => {
      gsap.fromTo($('.card__title', card), { '--w': minWidthAxis }, { '--w': desk ? 112 : 80, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top 95%', end: 'top 30%', scrub: true } });
      const next = cards[i + 1];
      if (!next) return;
      gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, { scale: 0.92, filter: 'brightness(0.55)', ease: 'none',
        scrollTrigger: { trigger: next, start: 'top 88%', end: 'top 22%', scrub: true } });
    });

    /* 5. Portfolio index: names stretch as they reach the middle of the screen */
    // Reserve each name's height at its widest so the stretching never moves the page.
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

    /* 6. Celestia 25: pinned sideways film strip */
    const track = $('#stripTrack');
    const frames = $$('.frame');
    const fill = $('#stripFill');
    const stripTitle = $('[data-stretch-strip]');
    const dist = () => Math.max(0, track.scrollWidth - doc.clientWidth);
    const develop = () => {
      const vw = doc.clientWidth;
      frames.forEach((f) => {
        const r = f.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - vw / 2) / (vw * 0.36);
        f.style.setProperty('--k', Math.max(0, 1 - d).toFixed(3));
      });
    };
    gsap.set(stripTitle, { '--w': minWidthAxis + 8 });
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '#celestia', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.5,
        anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (self) => {
          fill.style.transform = `scaleX(${self.progress})`;
          develop();
        },
        onRefresh: develop,
      },
    });
    gsap.to(stripTitle, { '--w': desk ? 118 : 78, ease: 'none',
      scrollTrigger: { trigger: '#celestia', start: 'top 60%', end: 'top top', scrub: true } });

    /* 7. Photography */
    $$('.ph').forEach((ph) => {
      gsap.fromTo($('.ph__clip', ph), { clipPath: 'inset(24% 26% 24% 26%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: ph, start: 'top 94%', end: 'top 32%', scrub: true } });
      gsap.fromTo($('.ph__img', ph), { scale: 1.45 }, { scale: 1, ease: 'none',
        scrollTrigger: { trigger: ph, start: 'top 94%', end: 'bottom 40%', scrub: true } });
    });
    gsap.fromTo('.ph--tall', { yPercent: desk ? 14 : 0 }, { yPercent: desk ? -14 : 0, ease: 'none',
      scrollTrigger: { trigger: '.photo__grid', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* 8. Skills marquee: speed and direction follow the scroll */
    const mq = $('#marqueeTrack');
    let x = 0, last = scrollY, vel = 0, visible = false;
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: '100px' });
    io.observe($('#marquee'));
    const tick = (time, dt) => {
      const y = scrollY; vel += ((y - last) - vel) * 0.1; last = y;
      if (!visible) return;
      const half = mq.scrollWidth / 2;
      x -= dt * 0.055 + vel * 0.6;
      x = -((((-x) % half) + half) % half);
      mq.style.transform = `translate3d(${x}px,0,0)`;
    };
    gsap.ticker.add(tick);

    /* 9. Experience: line draws, entries switch on */
    gsap.to('#tlFill', { scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '#timeline', start: 'top 62%', end: 'bottom 62%', scrub: true } });
    $$('.tl__item').forEach((item) => {
      ScrollTrigger.create({ trigger: item, start: 'top 64%', onEnter: () => item.classList.add('is-on'), onLeaveBack: () => item.classList.remove('is-on') });
    });

    /* 10. Contact */
    gsap.fromTo('#contactInner', { yPercent: -10 }, { yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'top 10%', scrub: true } });
    gsap.set(contactMail, { '--w': minWidthAxis });
    gsap.to(contactMail, { '--w': wMax, ease: 'none',
      scrollTrigger: { trigger: contactMail, start: 'top 96%', end: 'top 50%', scrub: true } });

    return () => { gsap.ticker.remove(tick); io.disconnect(); };
  });

  /* ---------- Start ---------- */
  let resizeTimer;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { refit(); ScrollTrigger.refresh(); }, 160);
  });

  document.fonts.ready.then(() => {
    refit();
    ScrollTrigger.refresh();
    opening();
  });
  // Images change nothing in the layout (sizes are reserved), but refresh once everything has loaded.
  addEventListener('load', () => ScrollTrigger.refresh());
})();
