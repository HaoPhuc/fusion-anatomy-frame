// Finds a point of the drawing for the pointer, then checks what the label says there. The scenario moves a real pointer.
await settle();
const box = document.querySelector('canvas').getBoundingClientRect(), tip = document.getElementById('tip'), at = (e) => e.getBoundingClientRect();
const free = (x, y) => document.elementFromPoint(x, y)?.id === 'canvas', near = (x, y) => [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].map(([a, b]) => A.pickAt(x + a, y + b));
function find(from, to, step) {
  for (let y = box.top + box.height * 0.5; y > box.top + 60; y -= 14) for (let x = from; step > 0 ? x < to : x > to; x += step) {
    const hits = near(x, y); if (free(x, y) && hits.every((h) => h && h.part === hits[0].part && h.piece === hits[0].piece)) return [Math.round(x), Math.round(y)];
  }
  return null;
}
window.hoverPoints = [find(box.left + box.width * 0.4, box.right - 20, 12), find(box.right - 12, box.left + 40, -12)];
const visible = () => !tip.hidden && +getComputedStyle(tip).opacity > 0.9 && tip.offsetWidth > 10;
window.checkHover = (n) => {
  const [x, y] = hoverPoints[n], r = at(tip), hit = A.pickAt(x, y); out.length = 0;
  ok(visible() && tip.textContent.includes(A.docs.PARTS.find((p) => p.id === hit.part).name), 'the label names the part under the pointer');
  ok(r.left >= box.left && r.right <= box.right && r.top >= box.top && r.bottom <= box.bottom, 'the label stays inside the view');
  ok(!(x > r.left && x < r.right && y > r.top && y < r.bottom), 'the label does not cover the pointer');
  return out.splice(0);
};
ok(hoverPoints.every(Boolean), 'the drawing has points to rest the pointer on');
return out.splice(0);
