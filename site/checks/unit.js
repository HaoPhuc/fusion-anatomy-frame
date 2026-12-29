// The unit view: only for a machine whose geometry returns `unit`.
if (!A.unit) return out;
await settle();
const U = A.unit, list = A.piecesOf.get(U.part), nav = document.getElementById('unitNav'), phone = innerWidth <= 960, last = U.count, one = list.length > 1 ? list[1] : list[0];
const modes = list.flatMap((pc) => pc.children.map((m) => m.userData.mode));
ok(modes.includes('unit') && modes.includes('array'), 'the part has the drawing of one unit and the rows that open it');
ok(U.home >= 1 && U.home <= last && U.subs.every((s) => list[0].children.some((m) => m.userData.sub === s)), 'the unit names sub-parts that are drawn');
A.select(U.part, one); await settle();
document.getElementById('recUnit').click(); await settle();
ok(A.iso.part === U.part && A.iso.focus === one && A.iso.unit === U.home, 'the record opens the unit in the selected piece');
ok(shown(nav) && document.getElementById('unitNum').value === String(U.home), 'the toolbar shows which unit is open');
ok(one.children.every((m) => m.visible === (m.userData.mode === 'unit')), 'only the open unit is drawn');
if (!U.open) ok(inside(A.screenRectOf(U.part), freeRect()), 'the unit stays clear of the bars');
A.stepPiece(1); await settle(); ok(A.iso.unit === U.home % last + 1, 'the arrow goes to the next unit');
A.setUnit(last); A.stepPiece(1); await settle(); ok(A.iso.unit === 1, 'the last unit is followed by the first');
A.setUnit(last); A.keep(U.subs.at(-1)); await settle();
const link = A.linkOf(); A.endInspect(); await settle(); ok(!A.iso.unit && !link.includes('unit=0') && !shown(nav), 'Done leaves the unit');
A.applyLink(link); await settle();
ok(A.iso.unit === last && A.iso.focus === one && A.iso.pins.includes(U.subs.at(-1)), 'the link restores piece, unit and sheet');
A.back(); await settle(); ok(!A.iso.unit && A.iso.focus === one, 'Esc returns to the whole piece');
if (!phone) {
  A.setUnit(2); await settle(); A.setApart(true); await settle();
  ok(!A.iso.unit && A.iso.apart === list[0].children.some((m) => m.userData.ex.lengthSq() > 0), 'Take apart leaves the unit');
}
A.endInspect(); A.openExample(); await settle(); ok(!A.docs.EXAMPLE.unit || A.iso.unit === A.docs.EXAMPLE.unit, 'the worked example opens its unit');
A.inspect(U.part, one); A.setUnit(U.home); await settle();
return out;
