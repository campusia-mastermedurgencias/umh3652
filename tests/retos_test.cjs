/* Pruebas de los retos, del simulacro y del panel:  node tests/retos_test.cjs */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error, console});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, CURSO, REFS, PLANTILLAS, TEMA_PL, nuevoReto, corrige, generaExamen, PL_EXAMEN, notaExamen, casoTetanos, casoGustilo, casoHemo, roturasAzar, claseHem, pctPerdida, catIS, indiceShock, tetanos, efectoCorriente, decisionElectrica, gustilo, antibioticoFA, decisionCuello, volet, nFracturadas, hemotorax, suma, prng, validaLabs, agrega, prePost, ESQUEMA};', ctx);
const X = ctx.X; let fallos = 0; const ok = (c, m) => { if (!c) fallos++; console.log(c ? '✓' : '✕', m); };
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ') : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);
const labs = Object.keys(X.PLANTILLAS), temas = new Set(X.TEMAS.map(t => t.id)), P = [], N = 300; let total = 0;
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), 'seis laboratorios, uno por misión');
for (const lab of labs) {
  ok(JSON.stringify(Object.keys(X.LABS[lab].retos).sort()) === JSON.stringify(['pre', ...X.PLANTILLAS[lab]].sort()), lab + ': cada plantilla tiene textos y viceversa');
  for (const pl of ['pre', ...X.PLANTILLAS[lab]]) for (let s = 1; s <= N; s++) {
    total++; const r = X.nuevoReto(lab, pl, s * 7919), T = X.LABS[lab].retos[pl], q = m => P.push(`${lab}.${pl}#${s} ${m}`);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) q('no determinista');
    if (!temas.has(r.tema) || !X.MISIONES.find(m => m.id === lab).temas.includes(r.tema)) q('tema ' + r.tema);
    for (const l of ['es', 'en', 'pt']) for (const tx of [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))]) if (!tx || /\{\d\}|undefined|NaN|\[object/.test(tx)) q(l + ' hueco: ' + tx);
    if (r.tipo === 'om') { if (new Set(r.opc.map(o => rt(o, 'es'))).size !== r.opc.length) q('opciones repetidas'); if (r.opc.length < 3) q('pocas opciones'); if (!X.corrige(r, r.ok).ok) q('correcta no pasa'); r.opc.forEach((_o, i) => { if (i !== r.ok && X.corrige(r, i).ok) q('mala pasa'); }); }
    else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) q('vf'); }
    else if (!isFinite(r.ok) || !X.corrige(r, String(r.ok).replace('.', ',')).ok || X.corrige(r, r.ok * 1.2 + 3).ok) q('num ' + r.ok);
  }
}
ok(!P.length, `${total} retos generados: deterministas, sin huecos en 3 idiomas, la correcta pasa y las demás no`); P.slice(0, 12).forEach(x => console.log('   ', x));
/* la posición de la correcta no delata la respuesta */
const pos = [0, 0, 0, 0]; for (let s = 1; s < 800; s++) pos[X.nuevoReto('hemorragia', 'clase', s * 31).ok]++; ok(Math.min(...pos) > 140, 'la correcta se reparte entre las cuatro posiciones: ' + pos);
/* reglas de dominio frente a los retos generados */
const cnt = (lab, pl, f, n = 2000) => { const k = {}; let mal = 0; for (let s = 1; s < n; s++) { const d = X.nuevoReto(lab, pl, s).data, r = f(d); if (r === false) mal++; else k[r] = (k[r] || 0) + 1; } return [mal, k]; };
let [m1, k1] = cnt('hemorragia', 'clase', d => String(X.claseHem(X.pctPerdida(d.kg, d.ml))) === d.k && d.k); ok(!m1 && Object.keys(k1).length === 4, 'shock hemorrágico: las cuatro clases coherentes ' + JSON.stringify(k1));
let [m2, k2] = cnt('hemorragia', 'is', d => X.catIS(X.indiceShock(d.fc, d.pas)) === d.k && d.k); ok(!m2 && Object.keys(k2).length === 4, 'índice de shock: las cuatro categorías ' + JSON.stringify(k2));
let [m3, k3] = cnt('tetanos', 'decision', d => X.tetanos(d) === d.k && d.k); ok(!m3 && Object.values(k3).every(n => n > 400) && Object.keys(k3).length === 3, 'tétanos: las tres decisiones coherentes ' + JSON.stringify(k3));
let [m4, k4] = cnt('gustilo', 'tipo', d => X.gustilo(d) === d.k && d.k); ok(!m4 && Object.keys(k4).length === 5, 'Gustilo: los cinco tipos coherentes ' + JSON.stringify(k4));
let [m5, k5] = cnt('gustilo', 'atb', d => X.antibioticoFA(d.tipo, d.gr) === d.k && d.k); ok(!m5 && Object.keys(k5).length === 4, 'antibióticos: las cuatro coberturas ' + JSON.stringify(k5));
let [m6, k6] = cnt('cuello', 'decision', d => X.decisionCuello(d) === d.k && d.k); ok(!m6 && Object.keys(k6).length === 3, 'cuello: las tres decisiones coherentes ' + JSON.stringify(k6));
let [m7, k7] = cnt('torax', 'hemo', d => X.hemotorax(d.ini, d.h)); ok(Object.keys(k7).length === 4 && Object.values(k7).every(n => n > 300), 'hemotórax: las cuatro decisiones aparecen ' + JSON.stringify(k7));
let [m8, k8] = cnt('torax', 'volet', d => String(X.volet(d.R))); ok(k8.true > 300 && k8.false > 300, 'volet: casos con y sin volet ' + JSON.stringify(k8));
let [m9, k9] = cnt('electrica', 'efecto', d => X.efectoCorriente(d.ma)); ok(Object.keys(k9).length === 4, 'efectos de la corriente: las cuatro categorías ' + JSON.stringify(k9));
let [m10, k10] = cnt('electrica', 'decision', d => X.decisionElectrica(d.c)); ok(k10.alta > 200 && k10.monitorizar > 200, 'lesión eléctrica: alta y monitorización ' + JSON.stringify(k10));
/* examen */
let malEx = 0; for (let s = 1; s <= 40; s++) { const e = X.generaExamen(s * 101, 30), q = e.map(x => X.nuevoReto(x.lab, x.pl, x.seed)), k = new Set(q.map(x => x.lab + x.pl + JSON.stringify(x.a) + (x.a.length ? '' : rt(x.opc[x.ok], 'es')))); if (e.length !== 30 || k.size !== 30 || q.some(x => x.opc.length !== 4) || new Set(q.map(x => x.lab)).size !== 6) malEx++; }
ok(!malEx, '40 simulacros: 30 preguntas distintas, de 4 opciones y de los 6 laboratorios'); 
ok(X.notaExamen(Array(30).fill(true)).nota === 10 && X.notaExamen([...Array(15).fill(true), ...Array(15).fill(false)]).nota === 3.75 && X.notaExamen(Array(30).fill(false)).nota === 0, 'nota con −0,25 por fallo');
/* panel */
ok(X.validaLabs(JSON.parse(JSON.stringify(X.LABS))).length === 0, 'labs.json original válido'); const roto = JSON.parse(JSON.stringify(X.LABS)); roto.torax.retos.hemo.enun.en = 'x'; ok(X.validaLabs(roto).length > 0, 'labs.json sin huecos se rechaza');
const reg = {esquema: X.ESQUEMA, pid: 'a', eventos: [{v: 'respuesta', lab: 'hemorragia', pl: 'pre', ok: true}], resumen: {pre: 50, post: 80, g: 0.6, dominio: {P1: 0.5}}}; const A = X.agrega([reg, reg, {x: 1}]); ok(A.n === 2 && A.descartados === 1 && A.post === 80, 'agregación de registros');
ok(X.RA.length === 4 && X.TEMAS.every(t => t.ra.every(x => X.RA.some(r => r.id === x))), 'temas enlazados a los RA de la guía');
console.log(fallos ? fallos + ' FALLOS' : 'Todo correcto'); process.exit(fallos ? 1 : 0);
