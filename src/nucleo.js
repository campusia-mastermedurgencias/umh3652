/* ══ Núcleo de umh3652: lógica pura, sin DOM. Se prueba en Node (tests/nucleo_test.cjs).
   Todo lo que la app afirma con números sale de aquí, no de la IA. Los casos son ficticios y los modelos, simplificaciones docentes. ══ */

/* PRNG reproducible (mulberry32): misma semilla → mismos datos, mismos ensayos, mismos retos */
function prng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const redondea = (x, d = 2) => { const f = 10 ** d; return Math.round(x * f) / f; };

/* ── 2. Descriptiva (cuantiles como el tipo 7 de R) ── */
const suma = a => a.reduce((x, y) => x + y, 0);
const media = a => a.length ? suma(a) / a.length : NaN;
function cuantil(a, p) { const b = a.slice().sort((x, y) => x - y), h = (b.length - 1) * p, i = Math.floor(h); return b[i] + (h - i) * ((i + 1 < b.length ? b[i + 1] : b[i]) - b[i]); }

/* ══ DOMINIO DE LA ASIGNATURA ══ */

/* ── 3. Shock hemorrágico: volemia de 70 mL/kg, clases del ATLS (9.ª ed., 2013) e índice de shock (Mutschler et al., 2013) ── */
const volemia = kg => 70 * kg;
const pctPerdida = (kg, ml) => ml / volemia(kg) * 100;
const claseHem = pct => pct < 15 ? 1 : pct <= 30 ? 2 : pct <= 40 ? 3 : 4;
const indiceShock = (fc, pas) => fc / pas;
const catIS = si => si < 0.6 ? 'sin' : si < 1 ? 'leve' : si < 1.4 ? 'moderado' : 'grave';

/* ── 4. Profilaxis antitetánica de una herida (ACIP; Liang et al., 2018). dosis: dosis previas (−1 = no se sabe); anios: desde la última ── */
function tetanos(c) {
  if (!(c.dosis >= 3)) return c.limpia ? 'vacuna' : 'vacunaIg';
  return c.limpia ? (c.anios >= 10 ? 'vacuna' : 'nada') : (c.anios >= 5 ? 'vacuna' : 'nada');
}

/* ── 5. Lesiones eléctricas: ley de Ohm, efectos aproximados de la corriente alterna (Fish y Geddes, 2009) y criterios de monitorización
   (asintomático, sin lesiones y con ECG normal → puede no necesitar ingreso; Searle et al., 2013) ── */
const corrienteMA = (voltios, ohmios) => voltios / ohmios * 1000;
const efectoCorriente = ma => ma < 1 ? 'nada' : ma < 10 ? 'percepcion' : ma < 100 ? 'tetania' : 'fv';
const altoVoltaje = v => v >= 1000;
const MOTIVOS_MONITOR = ['alto', 'pc', 'ecg', 'sintomas', 'lesiones'];
function motivosMonitor(c) { return MOTIVOS_MONITOR.filter(k => k === 'alto' ? altoVoltaje(c.voltios) : !!c[k]); }
const decisionElectrica = c => motivosMonitor(c).length ? 'monitorizar' : 'alta';

/* ── 6. Fracturas abiertas: Gustilo y Anderson (1976; tipo III subdividido en 1984) y antibiótico según la guía EAST (Hoff et al., 2011) ── */
function gustilo(c) {                                                       // c = {cm, contaminada, extensa, colgajo, vascular}
  if (c.vascular) return 'IIIC';
  if (c.colgajo) return 'IIIB';
  if (c.cm > 10 || c.contaminada || c.extensa) return 'IIIA';
  return c.cm > 1 ? 'II' : 'I';
}
const antibioticoFA = (tipo, granja) => (tipo.startsWith('III') ? 'gpgn' : 'gp') + (granja ? 'pen' : '');

/* ── 7. Trauma penetrante de cuello (Western Trauma Association; Sperry et al., 2013) ── */
function decisionCuello(c) {                                                // c = {platisma, duros: [...], blandos: [...]}
  if (!c.platisma) return 'local';
  return c.duros.length ? 'quirofano' : 'angiotc';
}

/* ── 8. Tórax: volet costal (3 o más costillas seguidas rotas en 2 o más puntos) y débito del hemotórax (ATLS: 1500 mL al colocar el drenaje
   o 200 mL/h durante 2 a 4 h; la app usa el mínimo, 2 horas seguidas) ── */
function volet(roturas) { let run = 0; for (const n of roturas) { run = n >= 2 ? run + 1 : 0; if (run >= 3) return true; } return false; }
const nFracturadas = roturas => roturas.filter(n => n > 0).length;
function hemotorax(inicial, horas) {
  if (inicial >= 1500) return 'inicial';
  for (let i = 1; i < horas.length; i++) if (horas[i] >= 200 && horas[i - 1] >= 200) return 'debito';
  return horas.length && horas[horas.length - 1] >= 200 ? 'vigilar' : 'observar';
}

/* ── 10. Examen con las reglas de la guía: +1 acierto, −penal fallo, 0 en blanco; nota sobre 10 (mínimo 0) ── */
function notaExamen(oks, penal = 0.25) {                  // oks: true, false o null (en blanco)
  const bien = oks.filter(x => x === true).length, mal = oks.filter(x => x === false).length, puntos = bien - penal * mal;
  return {bien, mal, blanco: oks.length - bien - mal, puntos, nota: oks.length ? Math.max(0, puntos / oks.length * 10) : 0};
}

/* ── 11. Puntuación de los retos ──
   V/F: +1 acierto, −1 error, 0 sin responder. Opción múltiple con n opciones: +1, −1/(n−1), 0 (como los exámenes de opción múltiple con penalización).
   Emparejar: +1 / 0. «num» (respuesta numérica con tolerancia): +1 / 0. «pos»: +1 / 0. */
const nOpc = item => Array.isArray(item.opc) ? item.opc.length : item.opc && item.opc.es ? item.opc.es.length : 0;
function numOk(item, resp) {
  const v = typeof resp === 'number' ? resp : parseFloat(String(resp).replace(',', '.'));
  if (!isFinite(v)) return false;
  const tol = item.tolAbs !== undefined ? item.tolAbs : Math.abs(item.ok) * (item.tolRel !== undefined ? item.tolRel : 0.05);
  return Math.abs(v - item.ok) <= tol + 1e-9;
}
function puntuaItem(item, resp) {
  if (resp === null || resp === undefined || resp === '') return 0;
  if (item.tipo === 'vf') return resp === item.ok ? 1 : -1;
  if (item.tipo === 'om') return resp === item.ok ? 1 : -1 / (nOpc(item) - 1);
  if (item.tipo === 'emp') { const tot = item.pares.length, bien = item.pares.filter((p, i) => resp[i] === i).length; return bien === tot ? 1 : 0; }
  if (item.tipo === 'comp' || item.tipo === 'pos') return resp === item.ok ? 1 : 0;
  if (item.tipo === 'num') return numOk(item, resp) ? 1 : 0;
  return 0;
}
const esCorrecta = (item, resp) => puntuaItem(item, resp) === 1;

/* ── 12. Modelo de dominio por tema: BKT simplificado con olvido ──
   p = probabilidad de dominio. Acierto/fallo actualizan con deslizamiento (S) y adivinanza (G) del tipo de ítem; luego aprendizaje (T).
   Olvido: con el paso de los días p decae hacia el valor inicial (semivida de 14 días). */
const BKT = {p0: 0.2, T: 0.15, S: 0.1, semivida: 14};
const adivina = item => item.tipo === 'vf' ? 0.5 : item.tipo === 'om' ? 1 / nOpc(item) : item.tipo === 'pos' ? 1 / 8 : item.tipo === 'num' ? 0.02 : 0.1;
function bkt(p, ok, G) {
  const S = BKT.S, post = ok ? p * (1 - S) / (p * (1 - S) + (1 - p) * G) : p * S / (p * S + (1 - p) * (1 - G));
  return clamp(post + (1 - post) * BKT.T, 0.01, 0.99);
}
function conOlvido(p, dias) { if (!(dias > 0)) return p; const f = 0.5 ** (dias / BKT.semivida); return BKT.p0 + (p - BKT.p0) * f; }
/* dominio actual de cada tema a partir del historial de respuestas [{tema, ok, G, ts}] (ordenado por ts) */
function dominios(hist, temas, ahora = Date.now()) {
  const d = {}; temas.forEach(t => d[t] = {p: BKT.p0, n: 0, ultimo: 0});
  for (const h of hist) { const x = d[h.tema]; if (!x) continue; if (x.ultimo) x.p = conOlvido(x.p, (h.ts - x.ultimo) / 864e5); x.p = bkt(x.p, h.ok, h.G); x.n++; x.ultimo = h.ts; }
  for (const k in d) if (d[k].ultimo) d[k].p = conOlvido(d[k].p, (ahora - d[k].ultimo) / 864e5);
  return d;
}
/* siguiente misión: la del tema con menos dominio entre las no completadas; si todas están hechas, la de dominio más bajo (repaso espaciado).
   Devuelve el motivo para enseñárselo al estudiante. */
function siguienteMision(misiones, dom, hechas) {
  const pend = misiones.filter(m => !hechas.includes(m.id)), base = pend.length ? pend : misiones;
  const conP = base.map(m => ({m, p: Math.min(...m.temas.map(t => dom[t] ? dom[t].p : BKT.p0))})).sort((a, b) => a.p - b.p || misiones.indexOf(a.m) - misiones.indexOf(b.m));
  if (!conP.length) return null;
  return {id: conP[0].m.id, p: conP[0].p, motivo: pend.length ? 'pendiente_menor_dominio' : 'repaso_menor_dominio'};
}
/* reparto Leitner para el entrenador: caja 1..5, intervalos en días */
const LEITNER = [0, 1, 2, 4, 8, 16];
function cajaNueva(caja, ok) { return ok ? Math.min(5, (caja || 1) + 1) : 1; }
function tocaRepasar(c, ahora = Date.now()) { return !c || (ahora - c.ts) / 864e5 >= LEITNER[c.caja]; }

/* ── 13. Tutor: filtro de chivatazos. Se eliminan las frases que contengan la respuesta (término o cifra) ── */
const _n = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function filtraChivatazo(texto, prohibidos = [], numeros = []) {
  const frases = String(texto || '').split(/(?<=[.!?¿¡\n])\s+/);
  let quitadas = 0;
  const ok = frases.filter(f => {
    const nf = _n(f);
    const malT = prohibidos.some(p => p && _n(p).length > 2 && nf.includes(_n(p)));
    const malN = numeros.some(x => { const v = Number(x); if (!isFinite(v) || v === 0) return false; return (f.match(/\d+(?:[.,]\d+)?/g) || []).some(m => Math.abs(parseFloat(m.replace(',', '.')) - v) / Math.abs(v) < 0.02); });
    const malO = /\b(opci[oó]n|option|op[cç][aã]o)\s*[a-e1-5]\b|\b(la|the|a)\s+respuesta\s+(correcta\s+)?es\b|\bthe\s+(correct\s+)?answer\s+is\b|\ba\s+resposta\s+(correta\s+)?[eé]\b/i.test(f);
    if (malT || malN || malO) { quitadas++; return false; } return true;
  });
  return {texto: ok.join(' ').trim(), quitadas};
}

/* ── 14. Ganancia de aprendizaje normalizada (Hake): g = (post − pre) / (máx − pre) ── */
function gananciaNorm(pre, post, max) { if (max - pre <= 0) return null; return redondea((post - pre) / (max - pre), 2); }

if (typeof module !== 'undefined') module.exports = {prng, clamp, redondea, suma, media, cuantil, volemia, pctPerdida, claseHem, indiceShock, catIS, tetanos, corrienteMA, efectoCorriente, altoVoltaje, MOTIVOS_MONITOR, motivosMonitor, decisionElectrica, gustilo, antibioticoFA, decisionCuello, volet, nFracturadas, hemotorax, notaExamen, nOpc, numOk, puntuaItem, esCorrecta, BKT, adivina, bkt, conOlvido, dominios, siguienteMision, LEITNER, cajaNueva, tocaRepasar, filtraChivatazo, gananciaNorm};
