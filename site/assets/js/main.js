/* Perticas — revamp landing */
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  if (hasGsap && !reduce) doc.classList.add('js');

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  // Anchor scroll: soft ease, duration by distance, nav frozen while it runs
  let autoScrolling = false;
  const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const scrollTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    const chapter = el.closest('.how') && el.matches('.chapter');
    const offset = chapter ? -(84 + ($('.chapters')?.offsetHeight || 44) + 20) : -96;
    const dist = Math.abs(el.getBoundingClientRect().top + offset);
    const duration = Math.min(2.4, Math.max(1.1, 0.8 + dist / 3500));
    nav.classList.remove('is-hidden');
    $('.chapters')?.classList.remove('nav-up');
    if (lenis) {
      autoScrolling = true;
      lenis.scrollTo(el, { offset, duration, easing: easeInOut, onComplete: () => { autoScrolling = false; lastY = window.scrollY; } });
    } else el.scrollIntoView({ behavior: 'smooth' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2 || !$(id)) return;
    e.preventDefault();
    closeMenu();
    scrollTo(id);
  }));

  /* ---------- Menu ---------- */
  const burger = $('.burger');
  function closeMenu() {
    document.body.classList.remove('menu-open');
    burger?.setAttribute('aria-expanded', 'false');
    $('#menu')?.setAttribute('aria-hidden', 'true');
    lenis?.start();
  }
  burger?.addEventListener('click', () => {
    const open = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    $('#menu').setAttribute('aria-hidden', String(!open));
    open ? lenis?.stop() : lenis?.start();
  });
  $$('#menu a').forEach(a => a.addEventListener('click', closeMenu));

  /* ---------- Nav: hide on scroll down, colour by section ---------- */
  const nav = $('#nav');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    const heroEnd = ($('#como')?.offsetTop ?? innerHeight) - 80;
    nav.classList.toggle('on-light', y > heroEnd - innerHeight * 0.6 && !document.body.classList.contains('menu-open'));
    if (autoScrolling) { lastY = y; }
    else if (Math.abs(y - lastY) > 12 || y < innerHeight * 1.2) {
      const hide = y > lastY && y > innerHeight * 1.2 && !document.body.classList.contains('menu-open');
      if (hide !== nav.classList.contains('is-hidden')) {
        nav.classList.toggle('is-hidden', hide);
        $('.chapters')?.classList.toggle('nav-up', hide);
      }
      lastY = y;
    }
    newsPillCheck(y);
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Newsletter pill ---------- */
  const pill = $('#newspill');
  const PILL_KEY = 'perticas_newsletter_notice_dismissed';
  let pillDismissed = false;
  try { pillDismissed = localStorage.getItem(PILL_KEY) === '1'; } catch (e) {}
  function newsPillCheck(y) {
    if (!pill || pillDismissed) return;
    const finalTop = $('.final').getBoundingClientRect().top;
    pill.classList.toggle('is-on', y > innerHeight * 1.4 && finalTop > innerHeight);
  }
  $('.np-close')?.addEventListener('click', () => {
    pillDismissed = true; pill.classList.remove('is-on');
    try { localStorage.setItem(PILL_KEY, '1'); } catch (e) {}
  });

  /* ---------- Word splitting ---------- */
  function splitWords(el) {
    const walk = (node, into) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) into.appendChild(document.createTextNode(' '));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; into.appendChild(s); }
          });
        } else if (n.nodeName === 'BR') {
          into.appendChild(n.cloneNode());
        } else {
          const clone = n.cloneNode(false);
          walk(n, clone);
          into.appendChild(clone);
        }
      });
    };
    const frag = document.createDocumentFragment();
    walk(el, frag);
    el.innerHTML = '';
    el.appendChild(frag);
    return $$('.w', el);
  }

  /* ---------- Hero tabs ---------- */
  const seg = $('.seg');
  const segPill = $('.seg-pill');
  const fly = $('.fly');
  let heroLanded = false;
  function setScreen(name) {
    $$('.seg button').forEach(b => { const on = b.dataset.screen === name; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); });
    $$('.phone-hero .screen').forEach(s => s.classList.toggle('is-on', s.dataset.screen === name));
    fly?.classList.toggle('is-off', name !== 'armario');
    updateSats();
    moveSegPill();
  }
  function updateSats() {
    const cur = $('.seg button.is-on')?.dataset.screen;
    $$('.sat-group').forEach(g => g.classList.toggle('is-on', g.dataset.screen === cur && (cur !== 'armario' || heroLanded)));
    $('.sats')?.classList.toggle('landed', heroLanded);
  }
  function moveSegPill() {
    const on = $('.seg button.is-on');
    if (!on || !segPill) return;
    segPill.style.width = on.offsetWidth + 'px';
    segPill.style.transform = `translateX(${on.offsetLeft}px)`;
  }
  let autoTimer = null, userTouched = false;
  $$('.seg button').forEach(b => b.addEventListener('click', () => { userTouched = true; clearInterval(autoTimer); setScreen(b.dataset.screen); }));
  function startAuto() {
    if (userTouched || autoTimer) return;
    const order = ['armario', 'looks', 'calendario'];
    autoTimer = setInterval(() => {
      const cur = $('.seg button.is-on')?.dataset.screen;
      setScreen(order[(order.indexOf(cur) + 1) % order.length]);
    }, 3800);
  }
  function stopAuto() { clearInterval(autoTimer); autoTimer = null; if (!userTouched) setScreen('armario'); }
  addEventListener('load', moveSegPill);
  document.fonts?.ready.then(moveSegPill);
  addEventListener('resize', moveSegPill);

  /* ---------- Hero pointer parallax ---------- */
  const stage = $('.hero-stage');
  if (stage && !reduce && matchMedia('(pointer:fine)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1;
      ty = (e.clientY - r.top) / r.height * 2 - 1;
    });
    const loop = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      stage.style.setProperty('--mx', cx.toFixed(3));
      stage.style.setProperty('--my', cy.toFixed(3));
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Compare slider ---------- */
  $$('[data-compare]').forEach(c => {
    const r = $('input', c);
    const set = () => c.style.setProperty('--c', r.value + '%');
    r.addEventListener('input', set); set();
  });

  /* ---------- Demos ---------- */
  const showStep = (demo, name) => $$('.demo-step', demo).forEach(s => s.classList.toggle('is-on', s.dataset.step === name));

  const ai = $('[data-demo="ai"]');
  if (ai) {
    $$('.opts', ai).forEach(group => group.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', group).forEach(x => x.classList.toggle('is-on', x === b));
    }));
    $('[data-go="generate"]', ai).addEventListener('click', () => {
      const kind = $('.opts button.is-on', ai)?.textContent || 'Casual';
      $('[data-kind]', ai).textContent = kind;
      showStep(ai, 'loading');
      setTimeout(() => showStep(ai, 'result'), 1700);
    });
    $('[data-go="reset"]', ai).addEventListener('click', () => showStep(ai, 'form'));
  }

  const pick = $('[data-demo="pick"]');
  if (pick) {
    const btns = $$('.pick-grid button', pick);
    const count = $('[data-count]', pick);
    const go = $('[data-go="build"]', pick);
    const update = () => {
      const n = btns.filter(b => b.getAttribute('aria-pressed') === 'true').length;
      count.textContent = n;
      go.disabled = n < 2;
      go.textContent = n < 2 ? 'Elige 2 o más' : 'Ver mi look';
    };
    btns.forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); update(); }));
    go.addEventListener('click', () => {
      const holder = $('[data-picked]', pick);
      holder.innerHTML = '';
      btns.filter(b => b.getAttribute('aria-pressed') === 'true').forEach(b => { const i = $('img', b).cloneNode(); i.alt = ''; holder.appendChild(i); });
      showStep(pick, 'loading');
      setTimeout(() => showStep(pick, 'result'), 1400);
    });
    $('[data-go="reset"]', pick).addEventListener('click', () => { btns.forEach(b => b.setAttribute('aria-pressed', 'false')); update(); showStep(pick, 'form'); });
    update();
  }

  /* ---------- Rails: horizontal swipe on phones, with tabs or dots ---------- */
  $$('[data-rail]').forEach(rail => {
    const items = () => [...rail.children].flatMap(c => c.matches('ol, ul') ? [...c.children] : [c]);
    const labels = rail.dataset.rail ? rail.dataset.rail.split('|') : null;
    const nav = document.createElement('div');
    nav.className = 'rail-nav' + (labels ? ' is-tabs' : '');
    const box = document.createElement('div');
    box.className = labels ? 'rail-tabs' : 'rail-dots';
    nav.appendChild(box);
    const btns = items().map((it, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      if (labels) b.textContent = labels[i] || i + 1;
      else b.setAttribute('aria-label', `Ver ${i + 1} de ${items().length}`);
      b.addEventListener('click', () => {
        const pad = parseFloat(getComputedStyle(rail).paddingLeft) || 0;
        rail.scrollTo({ left: it.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft - pad, behavior: 'smooth' });
      });
      box.appendChild(b);
      return b;
    });
    let pillEl = null;
    if (labels) { pillEl = document.createElement('span'); pillEl.className = 'rail-pill'; box.appendChild(pillEl); }
    const top = labels || rail.hasAttribute('data-rail-top');
    if (top) nav.classList.add('is-top');
    rail.parentNode.insertBefore(nav, top ? rail : rail.nextSibling);
    let cur = -1;
    const update = () => {
      const its = items();
      const max = rail.scrollWidth - rail.clientWidth;
      let idx = 0;
      if (max > 0 && rail.scrollLeft >= max - 4) idx = its.length - 1;
      else {
        const x0 = its[0].getBoundingClientRect().left;
        let best = Infinity;
        its.forEach((it, i) => { const d = Math.abs(it.getBoundingClientRect().left - x0 - rail.scrollLeft); if (d < best) { best = d; idx = i; } });
      }
      if (idx !== cur || pillEl) {
        cur = idx;
        btns.forEach((b, i) => { b.classList.toggle('is-on', i === idx); b.setAttribute('aria-current', String(i === idx)); });
        if (pillEl && btns[idx].offsetWidth) { pillEl.style.width = btns[idx].offsetWidth + 'px'; pillEl.style.transform = `translateX(${btns[idx].offsetLeft}px)`; }
      }
    };
    rail.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    document.fonts?.ready.then(update);
    update();
  });


  /* ---------- Videos: play only when visible ---------- */
  const vids = $$('video[data-autoplay]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting) { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } v.play().catch(() => {}); }
      else v.pause();
    }), { rootMargin: '200px 0px' });
    vids.forEach(v => io.observe(v));
  }

  /* ---------- Chapters sub-nav ---------- */
  const chapNav = $('.chapters');
  const chapLinks = $$('.chapters a');
  const chapPill = $('.chapters-pill');
  const setChapter = (id) => {
    chapLinks.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + id));
    const on = $('.chapters a.is-on');
    if (on && chapPill) { chapPill.style.width = on.offsetWidth + 'px'; chapPill.style.transform = `translateX(${on.offsetLeft - 4}px)`; chapPill.style.left = '4px'; }
  };
  document.fonts?.ready.then(() => setChapter('subir'));

  /* ---------- Final marquee: duplicate row ---------- */
  const row = $('.final-row');
  if (row) row.innerHTML += row.innerHTML;

  /* ---------- Newsletter (front only; ver README) ---------- */
  const form = $('#newsForm');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const msg = $('.news-msg');
    const email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'Escribe un email válido, por ejemplo tu@email.com.'; return; }
    if (form.website.value) return;
    msg.textContent = '¡Ya casi estás! ❤️ Revisa tu correo para confirmar la suscripción.';
    form.reset();
  });

  if (!hasGsap) { startAuto(); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (reduce) {
    setScreen('armario'); startAuto();
    $$('.step').forEach(s => s.classList.add('is-on'));
    return;
  }

  /* ---------- Generic reveals ---------- */
  $$('[data-split]').forEach(el => {
    const words = splitWords(el);
    gsap.fromTo(words, { yPercent: 40, opacity: 0, filter: 'blur(8px)' }, {
      yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger: 0.05,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      delay: el.closest('.hero') ? 0.2 : 0,
      clearProps: 'filter'
    });
  });
  $$('[data-blur]').forEach(el => {
    const words = splitWords(el);
    gsap.fromTo(words, { opacity: 0.08, filter: 'blur(10px)' }, {
      opacity: 1, filter: 'blur(0px)', stagger: 0.12, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 45%', scrub: true }
    });
  });
  $$('[data-fade]').forEach(el => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1.1, ease: 'expo.out',
      delay: el.closest('.hero') ? 0.55 + 0.12 * $$('[data-fade]', el.parentElement).indexOf(el) : 0.1,
      scrollTrigger: { trigger: el, start: 'top 92%', once: true }
    });
  });
  ScrollTrigger.batch('[data-card]', {
    start: 'top 90%', once: true,
    onEnter: b => gsap.fromTo(b, { opacity: 0, y: 60, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: 'expo.out', stagger: 0.12 })
  });

  /* ---------- Hero: zoom-out + garments fly into the wardrobe ---------- */
  const mm = gsap.matchMedia();
  const device = $('.hero-device');
  const tiles = $$('.tile');
  const slots = $$('.wardrobe .slot');

  // entrance (opacity/blur only: positions are measured for the fly-in)
  gsap.set(device, { xPercent: -50, x: 0, y: 0 });
  const tileRot = [-8, 6, -4, 9, 7, -6, 5, -9];
  tiles.forEach((t, i) => gsap.set(t, { rotation: tileRot[i] }));
  gsap.from('.phone-hero, .seg', { opacity: 0, filter: 'blur(12px)', duration: 1.4, ease: 'expo.out', delay: 0.5, stagger: 0.1, clearProps: 'filter' });
  gsap.from('.tile-in', { opacity: 0, duration: 1.2, ease: 'power2.out', stagger: 0.07, delay: 0.8 });

  const heroCopy = $('.hero-copy');

  // Keep floating garments clear of the headline, subtitle and CTA.
  // A tile that cannot fit beside the text is parked: hidden, its garment already in the wardrobe.
  // Phones: garments in a row between the CTA and the app, nothing over the text or the tabs
  function layoutTilesMobile() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const cta = $('.hero-ctas .btn');
    let y = 0, n = cta;
    while (n && n !== stage) { y += n.offsetTop; n = n.offsetParent; }
    const vis = tiles.filter(t => t.offsetWidth);
    if (!vis.length) return;
    const tw = vis[0].offsetWidth, th = vis[0].offsetHeight;
    const rowTop = y + cta.offsetHeight + 24;
    // symmetric fan: outer pieces lower and tilted outwards, so the row reads centred
    const fan = [-9, -3, 3, 9], arc = [12, 0, 0, 12];
    const side = 20, gap = (W - 2 * side - vis.length * tw) / Math.max(1, vis.length - 1);
    vis.forEach((t, i) => {
      t.style.right = 'auto';
      t.style.left = Math.round(side + i * (tw + gap)) + 'px';
      t.style.top = Math.round(rowTop + arc[i % 4]) + 'px';
      gsap.set(t, { rotation: fan[i % 4] });
    });
    // side pieces for the other tabs, measured at their phone scale
    let rowH = th + 12;
    $$('.sat').forEach(s => { if (s.offsetWidth) rowH = Math.max(rowH, s.offsetHeight * (SAT_ROW_W / s.offsetWidth) + 12); });
    mRow = { rowTop };
    device.style.top = Math.round(Math.min(rowTop + rowH + 22, H - 120)) + 'px';
    layoutSatsMobile();
  }
  // Phones: the tab's side pieces sit in the garment row before the scroll, then around the phone once it lands
  const SAT_ROW_W = 70, SAT_SIDE_W = 86;
  let mRow = null;
  function layoutSatsMobile() {
    if (innerWidth > 640 || !mRow) return;
    const W = stage.clientWidth;
    const phone = $('.phone-hero');
    const pw = phone.offsetWidth, ph = phone.offsetHeight;
    const pl = (W - pw) / 2, pt = device.offsetTop + phone.offsetTop + deviceShift();
    const spot = { l1: ['l', .1], l2: ['l', .5], r1: ['r', .04], r2: ['r', .44] };
    $$('.sat-group').forEach(g => {
      const sats = $$('.sat', g).filter(s => s.offsetWidth);
      const n = sats.length;
      const gap = Math.min(20, (W - 40 - n * SAT_ROW_W) / Math.max(1, n - 1));
      const x0 = (W - (n * SAT_ROW_W + (n - 1) * gap)) / 2;
      sats.forEach((s, i) => {
        s.style.right = 'auto';
        if (!heroLanded) {
          const sc = SAT_ROW_W / s.offsetWidth;
          s.style.scale = sc.toFixed(3);
          s.style.left = Math.round(x0 + i * (SAT_ROW_W + gap)) + 'px';
          s.style.top = Math.round(mRow.rowTop + (i === 0 || i === n - 1 ? 12 : 0)) + 'px';
        } else {
          const sc = SAT_SIDE_W / s.offsetWidth, w = SAT_SIDE_W;
          const [side, fy] = spot[[...s.classList].find(c => spot[c])] || ['l', .1];
          const x = side === 'l' ? Math.max(6, pl - w + 16) : Math.min(W - w - 6, pl + pw - 16);
          s.style.scale = sc.toFixed(3);
          s.style.left = Math.round(x) + 'px';
          s.style.top = Math.round(pt + ph * fy) + 'px';
        }
      });
    });
  }
  function layoutTiles() {
    tiles.forEach((t, i) => { t.style.left = t.style.top = t.style.right = ''; t.classList.remove('parked'); gsap.set(t, { rotation: tileRot[i] }); });
    $$('.sat').forEach(s => { s.style.left = s.style.top = s.style.right = s.style.scale = ''; });
    device.style.top = '';
    mRow = null;
    if (innerWidth <= 640) { layoutTilesMobile(); syncSlots(); return; }
    const sr = stage.getBoundingClientRect();
    const W = stage.clientWidth, pad = 30;
    const boxOf = (el, textOnly) => {
      let x = 0, y = 0, n = el;
      while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      let l = x, r = x + el.offsetWidth;
      if (textOnly) { const rg = document.createRange(); rg.selectNodeContents(el); const b = rg.getBoundingClientRect(); l = b.left - sr.left; r = b.right - sr.left; }
      return { l: l - pad, r: r + pad, t: y - pad, b: y + el.offsetHeight + pad };
    };
    const obs = [boxOf($('.hero-title'), true), boxOf($('.hero-sub'), true), boxOf($('.hero-ctas .btn'))];
    [...tiles, ...$$('.sat')].forEach(t => {
      t.style.left = t.style.top = t.style.right = '';
      t.classList.remove('parked');
      if (!t.offsetWidth) return;
      const w = t.offsetWidth, h = t.offsetHeight, top = t.offsetTop;
      let l = t.offsetLeft;
      const leftSide = l + w / 2 < W / 2;
      const o = obs.filter(ob => top < ob.b && top + h > ob.t);
      if (o.length) {
        if (leftSide) l = Math.min(l, Math.min(...o.map(x => x.l)) - w);
        else l = Math.max(l, Math.max(...o.map(x => x.r)));
        if (l < 8 || l + w > W - 8) { t.classList.add('parked'); return; }
      }
      if (l !== t.offsetLeft) { t.style.right = 'auto'; t.style.left = l + 'px'; }
    });
    syncSlots();
  }
  function syncSlots() {
    slots.forEach(s => s.classList.remove('is-waiting'));
    tiles.forEach(t => { if (!t.classList.contains('parked') && t.offsetWidth && !heroLanded) slots[+t.dataset.slot]?.classList.add('is-waiting'); });
  }
  layoutTiles();
  let tileTimer;
  const relayout = () => { layoutTiles(); ScrollTrigger.refresh(); };
  let layoutW = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === layoutW) return;
    layoutW = innerWidth;
    clearTimeout(tileTimer); tileTimer = setTimeout(relayout, 400);
  });
  document.fonts?.ready.then(relayout);
  function deviceShift() {
    // move the device so the phone ends centred in the viewport
    const r = device.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const cur = gsap.getProperty(device, 'y');
    const top = r.top - sr.top - cur;
    return Math.min(0, stage.clientHeight / 2 - (top + r.height / 2) + 20);
  }
  const target = (tile) => {
    const slot = slots[+tile.dataset.slot];
    const sr = stage.getBoundingClientRect();
    const sl = slot.getBoundingClientRect();
    const devY = gsap.getProperty(device, 'y');
    return {
      x: sl.left - sr.left - tile.offsetLeft,
      y: sl.top - sr.top - devY + deviceShift() - tile.offsetTop,
      s: sl.width / tile.offsetWidth
    };
  };

  const heroTl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.hero', start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.1),
      scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: self => {
        stage.style.setProperty('--p', Math.min(1, self.progress / 0.8).toFixed(3));
        heroCopy.style.pointerEvents = self.progress > 0.08 ? 'none' : '';
        const landed = self.progress > 0.82;
        if (landed !== heroLanded) {
          heroLanded = landed;
          layoutSatsMobile();
          syncSlots();
          gsap.set(tiles, { opacity: landed ? 0 : 1 });
          landed ? startAuto() : stopAuto();
          updateSats();
        }
      }
    }
  });
  heroTl
    .to('.hero-copy', { yPercent: -30, opacity: 0, duration: 0.3 }, 0)
    .to(device, { y: deviceShift, duration: 0.8 }, 0)
    .fromTo(stage, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: () => `inset(${innerWidth < 700 ? 8 : 14}px ${innerWidth < 700 ? 8 : 14}px ${innerWidth < 700 ? 8 : 14}px ${innerWidth < 700 ? 8 : 14}px round ${innerWidth < 700 ? 22 : 36}px)`, duration: 1 }, 0)
    .to('.hero-glow', { opacity: 0.4, scale: 1.2, duration: 1 }, 0);
  tiles.forEach((t, i) => {
    if (!t.offsetWidth) return;
    heroTl.to(t, {
      x: () => target(t).x, y: () => target(t).y, scale: () => target(t).s, rotation: 0,
      transformOrigin: '0 0', duration: 0.62, ease: 'power2.inOut'
    }, 0.06 + i * 0.016);
  });
  heroTl.to({}, { duration: 0.2 });

  /* ---------- Chapters nav visibility + active ---------- */
  ScrollTrigger.create({
    trigger: '.how', start: 'top 70px', end: 'bottom 160px',
    onToggle: s => chapNav.classList.toggle('is-on', s.isActive)
  });
  ['subir', 'crear', 'organizar'].forEach(id => ScrollTrigger.create({
    trigger: '#' + id, start: 'top 50%', end: 'bottom 50%',
    onToggle: s => s.isActive && setChapter(id)
  }));

  /* ---------- Upload steps highlight ---------- */
  mm.add('(min-width: 901px)', () => {
    const steps = $$('.step');
    steps.forEach((st, i) => ScrollTrigger.create({
      trigger: st, start: 'top 62%', end: 'bottom 40%',
      onEnter: () => st.classList.add('is-on'),
      onEnterBack: () => st.classList.add('is-on'),
      onLeave: () => { if (i < steps.length - 1) st.classList.remove('is-on'); },
      onLeaveBack: () => st.classList.remove('is-on')
    }));
  });

  /* ---------- Stacked panels ---------- */
  mm.add('(min-width: 901px)', () => {
    const panels = $$('.panel');
    panels.slice(0, -1).forEach((p, i) => {
      gsap.to(p, {
        scale: 0.92, opacity: 0.5, ease: 'none',
        scrollTrigger: { trigger: panels[i + 1], start: 'top bottom', end: 'top 20%', scrub: true }
      });
    });
  });

  // Phones: same stacking, each panel sticks as high as its own height allows
  mm.add('(max-width: 640px)', () => {
    const panels = $$('.panel');
    const topOf = p => Math.round(Math.max(12, Math.min(118, innerHeight - p.offsetHeight - 14)));
    let topsW = 0;
    const setTops = () => {
      if (innerWidth === topsW) return;
      topsW = innerWidth;
      panels.forEach(p => { p.style.top = topOf(p) + 'px'; });
    };
    setTops();
    window.addEventListener('resize', setTops);
    panels.slice(0, -1).forEach((p, i) => {
      gsap.to(p, {
        scale: 0.92, opacity: 0.5, ease: 'none',
        scrollTrigger: { trigger: panels[i + 1], start: 'top bottom', end: () => 'top ' + (topOf(panels[i + 1]) + 10) + 'px', scrub: true, invalidateOnRefresh: true }
      });
    });
    return () => {
      window.removeEventListener('resize', setTops);
      panels.forEach(p => { p.style.top = ''; });
    };
  });

  /* ---------- Testimonials horizontal pin ---------- */
  mm.add('(min-width: 901px)', () => {
    const track = $('.voices-track');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.voices-pin', start: 'center center', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 }
    });
  });

  /* ---------- Plans spotlight ---------- */
  $$('[data-spot]').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--x', (e.clientX - r.left) + 'px');
    c.style.setProperty('--y', (e.clientY - r.top) + 'px');
  }));

  /* ---------- Footer: content rises as the page lifts off ---------- */
  mm.add('(min-width: 641px)', () => {
    gsap.fromTo('.foot-in, .foot-base', { y: -90, opacity: 0.2 }, {
      y: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: '#page', start: 'bottom bottom', end: () => '+=' + Math.min($('.footer').offsetHeight, innerHeight), scrub: true, invalidateOnRefresh: true }
    });
  });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
