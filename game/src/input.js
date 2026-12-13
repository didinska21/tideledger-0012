// Keyboard + mouse: hold to cast/reel, tap to hook, panels by click or key.
export function attachInput(canvas, st, act) {
  const pos = e => { const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height }; };
  canvas.addEventListener('mousedown', e => { const p = pos(e);
    const b = [...st.buttons].reverse().find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (b) act.button(b.id); else act.press(true); });
  window.addEventListener('mouseup', () => act.press(false));
  window.addEventListener('keydown', e => { if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') { e.preventDefault(); act.press(true); }
    else if (k === 'a' || k === 'arrowleft') act.cycleSpot(-1);
    else if (k === 'd' || k === 'arrowright') act.cycleSpot(1);
    else if (k === 'q') act.cycleLure(-1);
    else if (k === 'e') act.cycleLure(1);
    else if (k === 'm') act.toggle('map');
    else if (k === 'b') act.toggle('shop');
    else if (k === 'k') act.button('keep');
    else if (k === 'l') act.button('release');
    else if (k === 'r') act.restart();
  });
  window.addEventListener('keyup', e => { if (e.key === ' ') act.press(false); });
}
