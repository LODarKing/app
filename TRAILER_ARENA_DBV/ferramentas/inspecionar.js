(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && s.visibility !== 'hidden' && s.display !== 'none'; };
  const els = [...document.querySelectorAll('button, a[href], input, select, textarea, [role=button], [onclick], canvas, [tabindex]')].filter(vis);
  return els.slice(0, 80).map((e) => { const r = e.getBoundingClientRect();
    return `${e.tagName.toLowerCase()}${e.disabled ? '[disabled]' : ''} @(${Math.round(r.x + r.width / 2)},${Math.round(r.y + r.height / 2)}) ${Math.round(r.width)}x${Math.round(r.height)} "${(e.innerText || e.value || e.getAttribute('aria-label') || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 70)}"`; }).join('\n')
    + '\n--- texto visível ---\n' + document.body.innerText.slice(0, 1800);
})()
