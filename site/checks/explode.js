// explode.js: an exploded view opened from a link is framed whole, and a wider spread stays framed. The second theme is
// drawn too (through the test API, as it is not shipped yet), so it is ready when the owner asks for it.
await settle();
const whole = () => A.docs.PARTS.map((p) => A.screenRectOf(p.id)).reduce((a, r) => ({ left: Math.min(a.left, r.left), right: Math.max(a.right, r.right), top: Math.min(a.top, r.top), bottom: Math.max(a.bottom, r.bottom) }));
ok(A.state.explode, 'a link can open exploded');
ok(inside(whole(), freeRect()), `the exploded machine is framed ${fmt(whole())} in ${fmt(freeRect())}`);
if (A.vesselIds.length) {
  const b = document.getElementById('bOuterVessel'), drawn = A.vesselIds.some((id) => A.piecesOf.get(id).some((pc) => pc.children.some((m) => m.isMesh && m.visible)));
  ok(b.disabled === !drawn && (drawn || / is left out of /.test(b.title)), drawn ? 'the vessel is in the exploded view and its button works' : 'the vessel is left out of the exploded view and its button says so');
}
A.setSpread(2.5); await settle();
ok(inside(whole(), freeRect()), `at the widest spread it still is ${fmt(whole())}`);
A.setSpread(1.6);
await settle();return out;
