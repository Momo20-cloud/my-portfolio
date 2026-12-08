(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  if (!hasGsap) root.classList.add('no-motion');
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Menu mobile ---------- */
  const toggle = $('.nav__toggle');
  const menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Barre de navigation ---------- */
  const nav = $('.nav');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 30);
    nav.classList.toggle('is-hidden', y > 400 && y > lastY && !menu.classList.contains('open'));
    lastY = y;
  }, { passive: true });

  /* ---------- Mots qui défilent ---------- */
  const items = $$('.rotator__item');
  let idx = 0;
  if (items.length > 1) {
    setInterval(() => {
      const cur = items[idx];
      idx = (idx + 1) % items.length;
      const next = items[idx];
      cur.classList.remove('is-active');
      cur.classList.add('is-out');
      next.classList.remove('is-out');
      next.classList.add('is-active');
      setTimeout(() => cur.classList.remove('is-out'), 700);
    }, 2400);
  }

  /* ---------- Formulaire → e-mail ---------- */
  const form = $('#form');
  const fe = form.elements;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = fe.name.value.trim();
    const msg = fe.message.value.trim();
    $$('.field', form).forEach((f) => f.classList.remove('is-error'));
    if (!name) fe.name.parentElement.classList.add('is-error');
    if (!msg) fe.message.parentElement.classList.add('is-error');
    if (!name || !msg) {
      $('#form-note').textContent = 'Indiquez votre nom et décrivez votre projet.';
      return;
    }
    const subject = `Projet : ${fe.type.value} (${name})`;
    const body = `Bonjour Mohamed,\n\n${msg}\n\n${name}`;
    window.location.href = `mailto:mohamedjichidev@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('#form-note').textContent = 'Votre messagerie s\'ouvre avec le message prêt à envoyer.';
  });

  /* ---------- Toile animée du haut de page ---------- */
  const canvas = $('.hero__canvas');
  const ctx = canvas.getContext('2d');
  /* Allégée : dégradés calculés une fois, ~30 images/s, pas de calcul hors écran */
  let W = 0, H = 0, dpr = 1, t = 0, mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5;
  let heroVisible = true, grads = [], lines = 16, last = 0;
  const STEP = 14;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 1;
    lines = W < 700 ? 10 : 16;
    grads = Array.from({ length: lines }, (_, i) => {
      const p = i / lines;
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, `rgba(124,92,255,${0.03 + p * 0.16})`);
      g.addColorStop(1, `rgba(45,226,230,${0.03 + p * 0.2})`);
      return g;
    });
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
    const pull = (my - 0.5) * 90;
    for (let i = 0; i < lines; i++) {
      const p = i / lines;
      ctx.strokeStyle = grads[i];
      ctx.beginPath();
      const base = H * (0.42 + p * 0.5);
      const amp = 18 + p * 26, lift = pull * (1 - p);
      for (let x = 0; x <= W + STEP; x += STEP) {
        const nx = x / W, d = nx - mx;
        const y = base
          + Math.sin(nx * 6 + t * 0.9 + p * 4) * amp
          + Math.sin(nx * 13 - t * 0.6 + p * 9) * 8
          + (d > -0.5 && d < 0.5 ? Math.exp(-(d * d) / 0.04) * lift : 0);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };
  const loop = (now) => {
    if (heroVisible && !document.hidden && now - last > 32) {
      t += 0.024; last = now; draw();
    }
    requestAnimationFrame(loop);
  };
  let rz;
  resize();
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { resize(); if (reduce) draw(); }, 150); });
  if (reduce) draw(); else requestAnimationFrame(loop);
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe($('.hero'));
  let heroRect = null;
  $('.hero').addEventListener('pointerenter', () => { heroRect = canvas.getBoundingClientRect(); });
  $('.hero').addEventListener('pointermove', (e) => {
    const r = heroRect || (heroRect = canvas.getBoundingClientRect());
    tx = (e.clientX - r.left) / r.width;
    ty = (e.clientY - r.top) / r.height;
  }, { passive: true });
  window.addEventListener('scroll', () => { heroRect = null; }, { passive: true });

  /* ---------- Sans GSAP : contenu visible et fin ---------- */
  if (!hasGsap) return;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  /* Découpe des titres en mots */
  $$('.split').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.textContent = '';
    words.forEach((w, i) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      inner.textContent = w;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- Préchargeur + entrée ---------- */
  const loader = $('.loader');
  const count = { v: 0 };
  gsap.set('.hero__title .word, .rotator', { yPercent: 110 });
  gsap.set('.hero-in', { y: 30, opacity: 0 });
  gsap.set('.floater', { opacity: 0, scale: 0.9, y: 40 });
  gsap.set('.nav', { yPercent: -100 });

  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
  intro
    .to('.loader .draw', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.15 }, 0)
    .to('.loader__dot', { opacity: 1, scale: 1.4, transformOrigin: 'center', duration: 0.3, yoyo: true, repeat: 1 }, 0.9)
    .to(count, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { $('.loader__count').textContent = Math.round(count.v); } }, 0)
    .to(loader, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, 1.45)
    .set(loader, { display: 'none' })
    .to('.nav', { yPercent: 0, duration: 0.8 }, 1.9)
    .to('.hero__title .word, .rotator', { yPercent: 0, duration: 1.1, stagger: 0.06 }, 1.75)
    .to('.hero-in', { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 2.1)
    .to('.floater', { opacity: 1, scale: 1, y: 0, duration: 1.2, stagger: 0.15 }, 2.2);

  /* Sécurité : la page n'est jamais bloquée derrière le préchargeur */
  setTimeout(() => { if (intro.progress() < 1) intro.progress(1); }, 4500);
  /* Visite suivante dans la même session : entrée plus courte */
  try {
    if (sessionStorage.getItem('mj-vu')) intro.seek(1.45);
    sessionStorage.setItem('mj-vu', '1');
  } catch (e) { /* stockage indisponible */ }

  /* Flottement + parallaxe souris des cartes */
  if (!reduce) $$('.floater').forEach((f, i) => {
    gsap.to(f, { y: '+=14', duration: 2.6 + i * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 3 });
  });
  if (finePointer && !reduce) {
    const hero = $('.hero');
    const movers = $$('.floater').map((f) => ({
      d: +f.dataset.depth,
      x: gsap.quickTo(f, 'x', { duration: 1, ease: 'power3' }),
      r: gsap.quickTo(f, 'rotation', { duration: 1, ease: 'power3' }),
    }));
    hero.addEventListener('pointermove', (e) => {
      const px = e.clientX / window.innerWidth - 0.5;
      movers.forEach((m) => { m.x(-px * m.d * 2); m.r(px * m.d * 0.08); });
    });
  }

  /* Le haut de page s'efface au défilement */
  if (!reduce) gsap.to('.hero__inner', {
    yPercent: 18, opacity: 0.2, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  /* ---------- Curseur ---------- */
  if (finePointer) {
    const cursor = $('.cursor');
    const label = $('.cursor__label');
    /* Suit la souris presque sans retard ; état mis à jour seulement s'il change */
    const cx = gsap.quickTo(cursor, 'x', { duration: 0.12, ease: 'power2' });
    const cy = gsap.quickTo(cursor, 'y', { duration: 0.12, ease: 'power2' });
    window.addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); }, { passive: true });
    let state = '';
    document.addEventListener('pointerover', (e) => {
      const lab = e.target.closest('[data-cursor]');
      const hov = e.target.closest('a, button, select, input, textarea, .service');
      const next = hov ? 'hover' : lab ? `label:${lab.dataset.cursor}` : '';
      if (next === state) return;
      state = next;
      cursor.classList.toggle('is-label', !!lab && !hov);
      label.textContent = lab && !hov ? lab.dataset.cursor : '';
      cursor.classList.toggle('is-hover', !!hov);
    });

    /* Boutons magnétiques */
    $$('.magnetic').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, .4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, .4)' });
      /* Centre mesuré une fois à l'entrée (sans le décalage en cours), pas à chaque mouvement */
      let c = null;
      const measure = () => {
        const r = el.getBoundingClientRect();
        c = { x: r.left - gsap.getProperty(el, 'x') + r.width / 2, y: r.top - gsap.getProperty(el, 'y') + r.height / 2 };
      };
      el.addEventListener('pointerenter', measure);
      el.addEventListener('pointermove', (e) => {
        if (!c) measure();
        xTo((e.clientX - c.x) * 0.3);
        yTo((e.clientY - c.y) * 0.4);
      }, { passive: true });
      el.addEventListener('pointerleave', () => { c = null; xTo(0); yTo(0); });
    });

    /* Halo qui suit la souris sur les services */
    $$('.spot').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- Titres et apparitions ---------- */
  $$('.split').forEach((el) => {
    gsap.from($$('.w > span', el), {
      yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.05,
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });
  $$('.fade-up').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.from('.service', {
    y: 60, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08,
    scrollTrigger: { trigger: '.services', start: 'top 80%' },
  });
  gsap.from('.way', {
    x: -30, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08,
    scrollTrigger: { trigger: '.contact__ways', start: 'top 85%' },
  });

  /* Ligne de la méthode */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 881px)', () => {
    gsap.to('.process__line span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.process', start: 'top 75%', end: 'bottom 55%', scrub: true } });
  });
  mm.add('(max-width: 880px)', () => {
    gsap.to('.process__line span', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.process', start: 'top 75%', end: 'bottom 60%', scrub: true } });
  });
  gsap.from('.step', { y: 40, opacity: 0, duration: 0.9, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.process', start: 'top 80%' } });

  /* ---------- Réalisations : défilement horizontal ---------- */
  mm.add('(min-width: 901px) and (min-height: 640px)', () => {
    const track = $('.work__track');
    const dist = () => track.scrollWidth - window.innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.work', start: 'top top', end: () => `+=${dist()}`,
        pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      },
    });
    gsap.to('.work__progress span', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: '.work', start: 'top top', end: () => `+=${dist()}`, scrub: true },
    });
    if (!reduce) $$('.panel__media').forEach((m) => {
      gsap.from(m, { scale: 0.85, opacity: 0.3, ease: 'none',
        scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left 95%', end: 'left 45%', scrub: true } });
    });
  });
  mm.add('(max-width: 900px), (max-height: 639px)', () => {
    $$('.panel').forEach((p) => gsap.from(p, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 85%' } }));
  });
  $$('.tg__msg').forEach((m, i) => gsap.from(m, { y: 20, opacity: 0, duration: 0.6, delay: i * 0.35, scrollTrigger: { trigger: '.tg', start: 'top 80%' } }));
  gsap.set('.mock__line', { strokeDasharray: 400, strokeDashoffset: 400 });
  gsap.to('.mock__line', { strokeDashoffset: 0, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: '.mock', start: 'top 85%' } });
  gsap.from('.prono__bar i', { scaleX: 0, transformOrigin: 'left', duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.prono', start: 'top 85%' } });

  /* ---------- Trading ---------- */
  const price = $('.price');
  const len = price.getTotalLength();
  gsap.set(price, { strokeDasharray: len, strokeDashoffset: len });
  gsap.to(price, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.session', start: 'top 75%', end: 'bottom 50%', scrub: 1 } });
  gsap.from('.session .mark', { scale: 0, transformOrigin: 'center', duration: 0.5, stagger: 0.4, ease: 'back.out(3)', scrollTrigger: { trigger: '.session', start: 'center 60%' } });
  gsap.from('.winbar__w', { scaleX: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.winbar', start: 'top 90%' } });

  const fmt = (v, el) => {
    const dec = +(el.dataset.dec || 0);
    let s = v.toFixed(dec).replace('.', ',');
    if (el.dataset.sep) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return s + (el.dataset.suffix || '');
  };
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const o = { v: 0 };
    el.textContent = fmt(0, el);
    gsap.to(o, {
      v: end, duration: 1.8, ease: 'power2.out',
      onUpdate: () => { el.textContent = fmt(o.v, el); },
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });

  /* Photo : léger parallaxe */
  if (!reduce) gsap.fromTo('.about__frame img', { scale: 1.15, yPercent: -6 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
