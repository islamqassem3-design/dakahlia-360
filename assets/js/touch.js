// Touch & scroll life for phones.
// 1) Every :hover rule in the stylesheet is mirrored onto a `.tap` class (built once, on any device).
// 2) A finger touch lights the touched element for a moment (cancelled if the finger starts a scroll);
//    internal links wait ~180ms so the feedback is visible before navigating.
// 3) On narrow / touch screens, cards light up while they pass the middle of the screen during scroll.
const CARDS = '.benefit, .pain, .product, .hsteps li, .stats > div, .cat, .scard, .tile, .idea, .ecard, .poi, .city, .issue, .agcard, .pcard, .rm, .hot, .ptype, .pjc, .info__i, .legend > div, .faq details, .opp, .kpi';

export function mountTouch() {
  const build = () => {
    if (document.getElementById('tapcss')) return;
    const out = [];
    const walk = (rules) => {
      for (const r of rules) {
        if (r.cssRules && !r.selectorText) walk(r.cssRules);
        else if (r.selectorText && r.selectorText.includes(':hover')) out.push(`${r.selectorText.replace(/:hover/g, '.tap')}{${r.style.cssText}}`);
      }
    };
    for (const sh of document.styleSheets) {
      if (sh.href && !sh.href.includes('/assets/css/app.css')) continue;
      try { walk(sh.cssRules); } catch {}
    }
    const st = document.createElement('style'); st.id = 'tapcss'; st.textContent = out.join('\n'); document.head.append(st);
  };
  if (document.readyState === 'complete') build(); else addEventListener('load', build);

  // ---- touch ----
  let timer = 0, lit = [], lastTouch = 0;
  const clear = () => { clearTimeout(timer); lit.forEach((el) => el.classList.remove('tap')); lit = []; };
  const light = (t) => { for (let n = t; n && n !== document.body; n = n.parentElement) { n.classList.add('tap'); lit.push(n); } };
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    lastTouch = Date.now(); clear();
    timer = setTimeout(() => light(e.target), 60);
  }, { passive: true });
  document.addEventListener('pointercancel', clear, { passive: true });
  document.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') setTimeout(clear, 420); }, { passive: true });
  document.addEventListener('click', (e) => {
    if (Date.now() - lastTouch > 800 || e.defaultPrevented) return;
    const a = e.target.closest('a[href^="#/"]'); if (!a || a.target) return;
    e.preventDefault();
    if (!lit.length) light(a);
    const href = a.getAttribute('href');
    setTimeout(() => { location.hash = href.slice(1); }, 180);
  });

  // ---- scroll spotlight (phones / narrow screens) ----
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const small = matchMedia('(max-width: 860px), (hover: none)');
  const io = new IntersectionObserver((ents) => {
    for (const en of ents) en.target.classList.toggle('tap', en.isIntersecting && small.matches);
  }, { rootMargin: '-42% 0px -42% 0px' });
  const watch = () => { io.disconnect(); if (!small.matches) return; document.querySelectorAll(`#view :is(${CARDS})`).forEach((el) => io.observe(el)); };
  addEventListener('hashchange', () => setTimeout(watch, 120));
  small.addEventListener?.('change', () => { document.querySelectorAll('.tap').forEach((el) => el.classList.remove('tap')); watch(); });
  setTimeout(watch, 300);
}
