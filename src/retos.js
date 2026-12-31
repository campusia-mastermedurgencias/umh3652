/* ══ Retos de los 6 laboratorios de umh3652: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };

/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {hemorragia: ['clase', 'pct', 'is', 'afirma'], tetanos: ['decision', 'limpia', 'afirma'], electrica: ['corriente', 'efecto', 'decision', 'afirma'],
  gustilo: ['tipo', 'atb', 'afirma'], cuello: ['decision', 'signo', 'zona', 'afirma'], torax: ['hemo', 'volet', 'n', 'afirma']};
/* tema del programa que trabaja cada plantilla */
const _T = (lab, tema) => Object.fromEntries(['pre', ...PLANTILLAS[lab]].map(p => [p, tema]));
const TEMA_PL = {hemorragia: _T('hemorragia', 'P1'), tetanos: _T('tetanos', 'H1'), electrica: _T('electrica', 'E1'), gustilo: _T('gustilo', 'F1'), cuello: _T('cuello', 'C1'), torax: _T('torax', 'T1')};

const tpl = (t, ...a) => ({t, a});                        // plantilla anidada: se rellena al pintar
const VF = v => v ? LABS.meta.vf.v : LABS.meta.vf.f;
const lista = (txts, vacio) => txts.length ? {j: txts} : vacio;
function deBanco(r, banco, cats, n = 4, por = null) {
  const x = elige(r, banco), otras = mezcla(Object.keys(cats).filter(k => k !== x.k), r).slice(0, n - 1);
  return {tipo: 'om', ...om(r, cats[x.k], otras.map(k => cats[k])), a: [x.txt], solA: [x.txt, cats[x.k], por ? x[por] : ''], clave: [cats[x.k]], data: {i: banco.indexOf(x), k: x.k}};
}
const deAfirma = (r, lista) => { const x = elige(r, lista); return {tipo: 'vf', ok: x.v, a: [x.txt], solA: [x.txt, VF(x.v), x.por], clave: [], data: {i: lista.indexOf(x)}}; };
const dePre = (r, ops) => ({tipo: 'om', ...om(r, ops[0], ops.slice(1)), solA: [ops[0]], clave: [ops[0]]});
const deCats = (r, cats, k) => ({tipo: 'om', ...om(r, cats[k], mezcla(Object.keys(cats).filter(x => x !== k), r).slice(0, 3).map(x => cats[x])), solA: [cats[k]], clave: [cats[k]]});
const algunosDe = (r, ks, pmax) => ks.filter(() => r() < pmax);

/* casos coherentes con la categoría pedida (se reintenta hasta que el código da esa categoría) */
function casoTetanos(r, k) {
  for (let i = 0; i < 300; i++) {
    const limpia = r() < 0.5, dosis = elige(r, [-1, 0, 1, 2, 3, 3, 4, 5]), anios = entre(r, 1, 25), c = {limpia, dosis, anios};
    if (tetanos(c) === k) return c;
  }
  return {limpia: false, dosis: -1, anios: 1};
}
function casoGustilo(r, k) {
  for (let i = 0; i < 300; i++) {
    const c = {cm: elige(r, [0.5, 1, 2, 3, 4, 6, 8, 9, 12, 15]), contaminada: r() < 0.2, extensa: r() < 0.25, colgajo: r() < 0.2, vascular: r() < 0.15};
    if (gustilo(c) === k) return c;
  }
  return {cm: 0.5};
}
function casoCuello(r, k) {
  const D = Object.keys(LABS.cuello.signosDuros), B = Object.keys(LABS.cuello.signosBlandos);
  const c = {zona: elige(r, ['I', 'II', 'III']), platisma: k !== 'local', duros: [], blandos: []};
  if (k === 'quirofano') c.duros = [elige(r, D), ...algunosDe(r, D, 0.15)].filter((x, i, a) => a.indexOf(x) === i);
  if (k !== 'local') c.blandos = algunosDe(r, B, 0.3);
  return c;
}
function casoHemo(r, k) {
  for (let i = 0; i < 400; i++) {
    const ini = k === 'inicial' ? entre(r, 15, 25) * 100 : entre(r, 3, 14) * 100, n = entre(r, 2, 4), h = [];
    for (let j = 0; j < n; j++) h.push(entre(r, k === 'observar' ? 2 : 5, k === 'observar' ? 19 : 35) * 10);
    if (hemotorax(ini, h) === k) return {ini, h};
  }
  return {ini: 500, h: [100, 80]};
}
function roturasAzar(r) { const R = Array(12).fill(0), i0 = entre(r, 1, 7), n = entre(r, 2, 5); for (let i = i0; i < i0 + n && i < 12; i++) R[i] = elige(r, [1, 2, 2, 2, 3]); return R; }
const txtRoturas = R => ({j: R.map((n, i) => n ? tpl(LABS.torax.costilla, i + 1, n) : null).filter(Boolean)});

const GEN = {
  hemorragia: {
    pre: r => dePre(r, LABS.hemorragia.preOps),
    clase: r => { const H = LABS.hemorragia, kg = entre(r, 10, 20) * 5, k = entre(r, 1, 4), lim = [[3, 14], [16, 30], [32, 40], [42, 55]][k - 1], pct = entre(r, ...lim), ml = Math.round(volemia(kg) * pct / 100 / 50) * 50, kk = String(claseHem(pctPerdida(kg, ml)));
      return {...deCats(r, H.clases, kk), a: [tpl(H.claseTxt, kg, ml)], solA: [Math.round(pctPerdida(kg, ml)), H.clases[kk]], data: {kg, ml, k: kk}}; },
    pct: r => { const kg = entre(r, 10, 20) * 5, ml = entre(r, 4, 50) * 50, v = Math.round(pctPerdida(kg, ml)); return {tipo: 'num', ok: v, tolAbs: 1, unidad: '%', a: [tpl(LABS.hemorragia.pctTxt, kg, ml)], solA: [ml, volemia(kg), v], numeros: [v], data: {kg, ml}}; },
    is: r => { const H = LABS.hemorragia, pas = entre(r, 14, 30) * 5, fc = entre(r, 12, 32) * 5, si = indiceShock(fc, pas), k = catIS(si);
      return {...deCats(r, H.is, k), a: [tpl(H.isTxt, fc, pas)], solA: [fc, pas, num2(redondea(si, 2)), H.is[k]], data: {fc, pas, k}}; },
    afirma: r => deAfirma(r, LABS.hemorragia.afirma)
  },
  tetanos: {
    pre: r => dePre(r, LABS.tetanos.preOps),
    decision: r => { const T = LABS.tetanos, k = elige(r, ['nada', 'vacuna', 'vacunaIg']), c = casoTetanos(r, k);
      return {...deCats(r, T.decisiones, k), a: [tpl(T.casoTxt, c.limpia ? T.tipos.limpia : T.tipos.sucia, c.dosis < 0 ? T.dosisTxt.desconocida : tpl(T.dosisTxt.n, c.dosis, c.anios))], data: {...c, k}}; },
    limpia: r => { const x = elige(r, LABS.tetanos.heridas); return {tipo: 'vf', ok: x.v, a: [tpl(LABS.tetanos.limpiaTxt, x.txt)], solA: [VF(x.v)], clave: [], data: {i: LABS.tetanos.heridas.indexOf(x)}}; },
    afirma: r => deAfirma(r, LABS.tetanos.afirma)
  },
  electrica: {
    pre: r => dePre(r, LABS.electrica.preOps),
    corriente: r => { const E = LABS.electrica, v = elige(r, [12, 24, 50, 110, 127, 230, 400]), p = elige(r, ['seca', 'mojada']), R = p === 'seca' ? 100000 : 1000, I = redondea(corrienteMA(v, R), 2);
      return {tipo: 'num', ok: I, tolAbs: Math.max(0.01, redondea(I * 0.02, 2)), unidad: 'mA', a: [tpl(E.corrienteTxt, v, minus(E.pieles[p]))], solA: [v, R, num2(I)], numeros: [I], data: {v, p}}; },
    efecto: r => { const E = LABS.electrica, k = elige(r, ['nada', 'percepcion', 'tetania', 'fv']), ma = {nada: elige(r, [0.1, 0.2, 0.5, 0.8]), percepcion: entre(r, 2, 9), tetania: entre(r, 12, 90), fv: entre(r, 11, 50) * 10}[k];
      return {...deCats(r, E.efectos, efectoCorriente(ma)), a: [tpl(E.efectoTxt, num2(ma))], data: {ma}}; },
    decision: r => { const E = LABS.electrica, v = elige(r, [230, 230, 400, 1000, 15000]), m = r() < 0.5 ? algunosDe(r, ['pc', 'ecg', 'sintomas', 'lesiones'], 0.35) : [], c = {voltios: v}; m.forEach(k => { c[k] = true; });
      const ok = decisionElectrica(c) === 'monitorizar'; return {tipo: 'vf', ok, a: [tpl(E.casoTxt, v, m.length ? lista(m.map(k => E.motivos[k])) : E.sinNada)], solA: [ok ? E.decisiones.monitorizar : E.decisiones.alta], clave: [], data: {c}}; },
    afirma: r => deAfirma(r, LABS.electrica.afirma)
  },
  gustilo: {
    pre: r => dePre(r, LABS.gustilo.preOps),
    tipo: r => { const G = LABS.gustilo, k = elige(r, Object.keys(G.tipos)), c = casoGustilo(r, k), ras = [tpl(G.rasgos.cm, num2(c.cm)), ...['contaminada', 'extensa', 'colgajo', 'vascular'].filter(x => c[x]).map(x => G.rasgos[x])];
      if (!c.contaminada) ras.push(G.rasgos.limpia); return {...deCats(r, G.tipos, k), a: [tpl(G.casoTxt, lista(ras))], solA: [G.tipos[k], minus(G.tiposD[k])], data: {...c, k}}; },
    atb: r => { const G = LABS.gustilo, tipo = elige(r, Object.keys(G.tipos)), gr = r() < 0.35, k = antibioticoFA(tipo, gr);
      return {...deCats(r, G.atb, k), a: [tpl(G.atbTxt, minus(G.tipos[tipo]), gr ? G.granja : '')], data: {tipo, gr, k}}; },
    afirma: r => deAfirma(r, LABS.gustilo.afirma)
  },
  cuello: {
    pre: r => dePre(r, LABS.cuello.preOps),
    decision: r => { const C = LABS.cuello, k = elige(r, ['local', 'quirofano', 'angiotc']), c = casoCuello(r, k), s = [...c.duros.map(x => C.signosDuros[x]), ...c.blandos.map(x => C.signosBlandos[x])];
      return {...deCats(r, C.decisiones, decisionCuello(c)), a: [tpl(C.casoTxt, c.zona, c.platisma ? C.platismaTxt.si : C.platismaTxt.no, s.length ? lista(s) : C.sinSignos)], data: {...c, k}}; },
    signo: r => { const C = LABS.cuello, duro = r() < 0.5, D = duro ? C.signosDuros : C.signosBlandos, k = elige(r, Object.keys(D)); return {tipo: 'vf', ok: duro, a: [tpl(C.signoTxt, minus(D[k]))], solA: [VF(duro)], clave: [], data: {k, duro}}; },
    zona: r => { const C = LABS.cuello, x = deBanco(r, C.lugares, {...C.zonas, no: C.zonaNo}); x.a = [tpl(C.zonaTxt, x.a[0])]; return x; },
    afirma: r => deAfirma(r, LABS.cuello.afirma)
  },
  torax: {
    pre: r => dePre(r, LABS.torax.preOps),
    hemo: r => { const T = LABS.torax, k = elige(r, Object.keys(T.hemo)), c = casoHemo(r, k); return {...deCats(r, T.hemo, hemotorax(c.ini, c.h)), a: [tpl(T.hemoTxt, c.ini, {j: c.h.map(String)})], data: c}; },
    volet: r => { const R = roturasAzar(r), ok = volet(R); return {tipo: 'vf', ok, a: [tpl(LABS.torax.voletTxt, txtRoturas(R))], solA: [VF(ok)], clave: [], data: {R}}; },
    n: r => { const R = roturasAzar(r), v = nFracturadas(R); return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [tpl(LABS.torax.nTxt, txtRoturas(R))], solA: [v], numeros: [v], data: {R}}; },
    afirma: r => deAfirma(r, LABS.torax.afirma)
  }
};
const minus = x => ({j: [x]});

/* ── Simulacro con el formato de la guía: n preguntas de 4 opciones, todas distintas y repartidas entre los temas ── */
const PL_EXAMEN = () => Object.keys(PLANTILLAS).flatMap(l => PLANTILLAS[l].map(p => [l, p])).filter(([l, p]) => { const g = nuevoReto(l, p, 1); return g.tipo === 'om' && g.opc.length === 4; });
function generaExamen(seed, n = 40) {
  const r = prng(seed), pls = PL_EXAMEN(), labs = [...new Set(pls.map(x => x[0]))], vistos = new Set(), out = []; let i = 0, fallos = 0;
  while (out.length < n && fallos < 4000) {
    const l = labs[i % labs.length], mias = pls.filter(x => x[0] === l), [, p] = elige(r, mias), q = nuevoReto(l, p, Math.floor(r() * 4294967295)), k = l + p + JSON.stringify(q.a) + (q.a.length ? '' : JSON.stringify(q.opc[q.ok]));
    if (vistos.has(k)) { fallos++; if (fallos % 25 === 0) i++; continue; } vistos.add(k); out.push({lab: l, pl: p, seed: q.seed}); i++;
  }
  return mezcla(out, r);
}

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh3652-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh3652-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh3652)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento, examen'],
  ['eventos[].lab', 'texto', 'Laboratorio (hemorragia, tetanos, electrica, gustilo, cuello, torax)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (P1, H1, E1, F1, C1, T1)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['eventos[].nota', 'número', 'Nota del simulacro sobre 10 (solo en «examen»)'], ['eventos[].n', 'entero', 'Preguntas del simulacro'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, casoTetanos, casoGustilo, casoCuello, casoHemo, roturasAzar, generaExamen, PL_EXAMEN, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
