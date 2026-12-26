// Portrait effect: a soft circle around the pointer shows the photo in color.
export function startReveal(box) {
  const glow = document.getElementById('glow'); let timer; const off = new AbortController(), signal = off.signal;
  const point = e => {
    const b = box.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, on = x > 0 && x < b.width && y > 0 && y < b.height;
    if (on) { box.style.setProperty('--px', `${x / b.width * 100}%`); box.style.setProperty('--py', `${y / b.height * 100}%`); }
    box.classList.toggle('lit', on); glow.style.visibility = on ? 'hidden' : '';
    clearTimeout(timer); if (on && e.pointerType !== 'mouse') timer = setTimeout(() => box.classList.remove('lit'), 1600); // touch: fade back
  };
  addEventListener('pointermove', point, { passive: true, signal }); addEventListener('pointerdown', point, { passive: true, signal });
  document.documentElement.addEventListener('pointerleave', () => box.classList.remove('lit'), { signal });
  return () => off.abort();
}
