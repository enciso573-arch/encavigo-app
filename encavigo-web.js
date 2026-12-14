/* EncaviGO — Navegación multi-página, menú móvil y asistente flotante con personaje SVG + WhatsApp */
(function () {
  'use strict';

  const WA_DEFAULT = '523221592596';

  const PAGES = [
    { id: 'inicio', href: 'index.html', label: 'Inicio' },
    { id: 'conductores', href: 'conductores.html', label: 'Conductores' },
    { id: 'marcas', href: 'marcas.html', label: 'Marcas' },
    { id: 'buscar', href: 'buscar-chofer.html', label: 'Encuentra tu chofer' },
    { id: 'metricas', href: 'red-metricas.html', label: 'Red y métricas' },
    { id: 'preguntas', href: 'preguntas.html', label: 'Preguntas' }
  ];

  function waHref(text) {
    return 'https://wa.me/' + WA_DEFAULT + '?text=' + encodeURIComponent(text);
  }

  function buildHeader(container, activeId) {
    const header = document.createElement('header');
    header.className = 'site-header';

    const inner = document.createElement('div');
    inner.className = 'site-header-inner';

    const brand = document.createElement('a');
    brand.className = 'brand-pill';
    brand.href = 'index.html';
    const logo = document.createElement('img');
    logo.src = 'logo-encavigo.svg';
    logo.alt = 'EncaviGO';
    brand.append(logo);

    const dNav = document.createElement('nav');
    dNav.className = 'desktop-nav';
    dNav.setAttribute('aria-label', 'Navegación principal');
    PAGES.forEach(p => {
      const a = document.createElement('a');
      a.href = p.href;
      a.textContent = p.label;
      if (p.id === activeId) a.className = 'active';
      dNav.append(a);
    });

    const cta = document.createElement('a');
    cta.className = 'nav-cta-desktop';
    cta.href = waHref('Hola EncaviGO, quiero información.');
    cta.target = '_blank';
    cta.rel = 'noopener noreferrer';
    cta.textContent = 'WhatsApp';

    const mobBtn = document.createElement('button');
    mobBtn.type = 'button';
    mobBtn.className = 'mobile-menu-btn';
    mobBtn.setAttribute('aria-label', 'Abrir menú');
    mobBtn.setAttribute('aria-expanded', 'false');
    mobBtn.textContent = '☰';

    inner.append(brand, dNav, cta, mobBtn);
    header.append(inner);

    const drawer = document.createElement('div');
    drawer.className = 'mobile-drawer';
    const mNav = document.createElement('nav');
    PAGES.forEach(p => {
      const a = document.createElement('a');
      a.href = p.href;
      a.textContent = p.label;
      if (p.id === activeId) a.className = 'active';
      mNav.append(a);
    });
    const mCta = document.createElement('a');
    mCta.className = 'drawer-cta';
    mCta.href = waHref('Hola EncaviGO, quiero información.');
    mCta.target = '_blank';
    mCta.rel = 'noopener noreferrer';
    mCta.textContent = 'Escribir por WhatsApp';
    mNav.append(mCta);
    drawer.append(mNav);
    header.append(drawer);

    mobBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      header.classList.toggle('menu-open', open);
      mobBtn.textContent = open ? '✕' : '☰';
      mobBtn.setAttribute('aria-expanded', String(open));
    });

    container.replaceChildren(header);

    // Sincronizar transparencia del header al inicio vs fondo sólido al deslizar
    const scrollTarget = container.closest('.web-landing') || window;
    const syncScroll = () => {
      const top = scrollTarget === window ? (window.scrollY || document.documentElement.scrollTop) : scrollTarget.scrollTop;
      header.classList.toggle('scrolled', top > 20);
    };
    scrollTarget.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();
  }

  function ensureLoaderOverlay() {
    let ov = document.getElementById('encaviPageLoader');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'encaviPageLoader';
    ov.className = 'encavi-loader-overlay';
    const wrap = document.createElement('div');
    wrap.className = 'encavi-ring-wrap';
    const r1 = document.createElement('div'); r1.className = 'encavi-ring encavi-ring-outer';
    const r2 = document.createElement('div'); r2.className = 'encavi-ring encavi-ring-inner';
    const badge = document.createElement('div'); badge.className = 'encavi-ring-logo';
    const img = document.createElement('img'); img.src = 'isotipo-encavigo.svg'; img.alt = 'EncaviGO';
    badge.append(img);
    wrap.append(r1, r2, badge);
    const txt = document.createElement('div');
    txt.className = 'encavi-loader-txt';
    txt.textContent = 'Cargando EncaviGO…';
    ov.append(wrap, txt);
    document.body.append(ov);
    return ov;
  }

  function bindSmoothNavigation() {
    const loader = ensureLoaderOverlay();
    let slowTimer = null;

    window.addEventListener('pageshow', () => {
      clearTimeout(slowTimer);
      document.body.classList.remove('page-leaving');
      loader.classList.remove('visible');
    });

    // Modo de vista previa opcional: ?preview_loader=1 para ver el diseño del loader claro
    if (new URLSearchParams(window.location.search).get('preview_loader') === '1') {
      loader.classList.add('visible');
      loader.style.cursor = 'pointer';
      loader.addEventListener('click', () => loader.classList.remove('visible'), { once: true });
      return;
    }

    // Transición suave al cambiar de página; la animación de carga clara SOLO aparece si tarda > 400ms
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:')) return;
      if (!href.endsWith('.html') && !href.includes('.html?')) return;
      e.preventDefault();
      document.body.classList.add('page-leaving');
      clearTimeout(slowTimer);
      slowTimer = setTimeout(() => loader.classList.add('visible'), 400);
      setTimeout(() => { window.location.href = href; }, 220);
    });
  }

  function buildFooter(container) {
    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    const wrap = document.createElement('div');
    wrap.className = 'web-container footer-inner';

    const left = document.createElement('div');
    left.style.cssText = 'display:flex;align-items:center;gap:12px;flex-wrap:wrap;';
    const pill = document.createElement('a');
    pill.className = 'brand-pill';
    pill.href = 'index.html';
    pill.style.padding = '5px 11px';
    const img = document.createElement('img');
    img.src = 'logo-encavigo.svg';
    img.alt = 'EncaviGO';
    img.style.height = '18px';
    pill.append(img);
    const span = document.createElement('span');
    span.textContent = 'Bahía de Banderas y Puerto Vallarta';
    left.append(pill, span);

    const links = document.createElement('div');
    links.className = 'footer-links';
    PAGES.slice(1).forEach(p => {
      const a = document.createElement('a');
      a.href = p.href;
      a.textContent = p.label;
      links.append(a);
    });
    const custom = document.createElement('a');
    custom.className = 'footer-accent';
    custom.href = waHref('Hola, me interesa un proyecto digital a medida.');
    custom.target = '_blank';
    custom.rel = 'noopener noreferrer';
    custom.textContent = 'Proyectos a medida →';
    links.append(custom);

    wrap.append(left, links);
    footer.append(wrap);
    container.replaceChildren(footer);
  }

  function buildFloatingDock(container) {
    const dock = document.createElement('div');
    dock.className = 'float-dock';

    const bubble = document.createElement('div');
    bubble.className = 'helper-bubble';
    const h4 = document.createElement('h4');
    h4.textContent = 'Hola, soy tu asistente EncaviGO';
    const p = document.createElement('p');
    p.textContent = '¿En qué te ayudo hoy? Elige una opción rápida:';
    const list = document.createElement('div');
    list.className = 'helper-links';
    [
      ['🔍 Recuperar contacto de mi chofer', 'buscar-chofer.html', false],
      ['🚗 Activar mi vehículo ($500)', 'conductores.html', false],
      ['📢 Cotizar publicidad en flotilla', 'marcas.html', false],
      ['📊 Ver métricas reales de la red', 'red-metricas.html', false],
      ['💬 Hablar directo por WhatsApp', waHref('Hola EncaviGO, necesito ayuda rápida.'), true]
    ].forEach(([txt, href, ext]) => {
      const a = document.createElement('a');
      a.textContent = txt;
      a.href = href;
      if (ext) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      list.append(a);
    });
    bubble.append(h4, p, list);

    const mascot = document.createElement('button');
    mascot.type = 'button';
    mascot.className = 'float-mascot';
    mascot.setAttribute('aria-label', 'Asistente EncaviGO');
    const iso = document.createElement('img');
    iso.src = 'isotipo-encavigo.svg';
    iso.alt = 'EncaviGO';
    const lbl = document.createElement('span');
    lbl.textContent = '¿Te ayudo?';
    mascot.append(iso, lbl);

    mascot.addEventListener('click', () => {
      bubble.classList.toggle('open');
    });

    const wa = document.createElement('a');
    wa.className = 'float-wa';
    wa.href = waHref('Hola EncaviGO, vengo desde encavigo.com y quiero información.');
    wa.target = '_blank';
    wa.rel = 'noopener noreferrer';
    wa.setAttribute('aria-label', 'WhatsApp EncaviGO');
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '26');
    svg.setAttribute('height', '26');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.6 5.95L0 24l6.33-1.66a11.85 11.85 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.91a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.89-9.9 9.89zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.1 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z');
    svg.append(path);
    wa.append(svg);

    dock.append(bubble, mascot, wa);
    container.replaceChildren(dock);
  }

  window.EncaviWeb = {
    WA: WA_DEFAULT,
    waHref,
    mount(activeId) {
      const h = document.getElementById('siteHeaderSlot');
      const f = document.getElementById('siteFooterSlot');
      const d = document.getElementById('floatDockSlot');
      if (h) buildHeader(h, activeId);
      if (f) buildFooter(f);
      if (d) buildFloatingDock(d);
      document.querySelectorAll('.page-hero, .web-section').forEach(el => el.classList.add('web-page-enter'));
      bindSmoothNavigation();
    }
  };
})();
