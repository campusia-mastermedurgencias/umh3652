/* Pruebas del núcleo contra valores conocidos:  node tests/nucleo_test.cjs */
const N = require('../src/nucleo.js'); let f = 0; const ok = (c, m) => { if (!c) f++; console.log(c ? '✓' : '✕', m); };
/* shock hemorrágico */
ok(N.volemia(70) === 4900 && Math.round(N.pctPerdida(70, 1200)) === 24 && N.claseHem(14.9) === 1 && N.claseHem(15) === 2 && N.claseHem(30) === 2 && N.claseHem(30.1) === 3 && N.claseHem(40) === 3 && N.claseHem(41) === 4, 'volemia 70 mL/kg y cortes del ATLS en 15, 30 y 40 %');
ok(N.indiceShock(120, 100) === 1.2 && N.catIS(0.59) === 'sin' && N.catIS(0.6) === 'leve' && N.catIS(1) === 'moderado' && N.catIS(1.4) === 'grave', 'índice de shock y grupos de Mutschler');
/* tétanos */
const T = (limpia, dosis, anios) => N.tetanos({limpia, dosis, anios});
ok(T(true, 2, 1) === 'vacuna' && T(false, 2, 1) === 'vacunaIg' && T(false, -1, 0) === 'vacunaIg' && T(true, 3, 9) === 'nada' && T(true, 3, 10) === 'vacuna' && T(false, 3, 4) === 'nada' && T(false, 4, 5) === 'vacuna', 'tabla del ACIP: menos de 3 dosis, 10 y 5 años');
/* electricidad */
ok(N.corrienteMA(230, 1000) === 230 && N.corrienteMA(230, 100000) === 2.3 && N.efectoCorriente(0.5) === 'nada' && N.efectoCorriente(2.3) === 'percepcion' && N.efectoCorriente(23) === 'tetania' && N.efectoCorriente(230) === 'fv', 'ley de Ohm y umbrales de 1, 10 y 100 mA');
ok(N.decisionElectrica({voltios: 230}) === 'alta' && N.decisionElectrica({voltios: 1000}) === 'monitorizar' && N.decisionElectrica({voltios: 230, ecg: true}) === 'monitorizar' && N.motivosMonitor({voltios: 15000, pc: true}).join() === 'alto,pc', 'monitorización: basta un motivo');
/* Gustilo */
const G = o => N.gustilo({cm: 0.5, ...o});
ok(G({}) === 'I' && G({cm: 1}) === 'I' && G({cm: 1.5}) === 'II' && G({cm: 10}) === 'II' && G({cm: 11}) === 'IIIA' && G({extensa: true}) === 'IIIA' && G({contaminada: true}) === 'IIIA' && G({colgajo: true}) === 'IIIB' && G({colgajo: true, vascular: true}) === 'IIIC', 'Gustilo-Anderson: I, II y subtipos del III');
ok(N.antibioticoFA('II', false) === 'gp' && N.antibioticoFA('IIIA', false) === 'gpgn' && N.antibioticoFA('I', true) === 'gppen' && N.antibioticoFA('IIIC', true) === 'gpgnpen', 'cobertura antibiótica de la guía EAST');
/* cuello */
ok(N.decisionCuello({platisma: false, duros: ['hemorragia'], blandos: []}) === 'local' && N.decisionCuello({platisma: true, duros: [], blandos: ['disfonia']}) === 'angiotc' && N.decisionCuello({platisma: true, duros: ['via'], blandos: []}) === 'quirofano', 'cuello: platisma, signos duros y angio-TC');
/* tórax */
ok(N.volet([0, 0, 2, 2, 2, 1]) && !N.volet([0, 2, 2, 1, 2, 2]) && !N.volet([2, 2]) && N.nFracturadas([0, 1, 2, 0, 3]) === 3, 'volet: tres costillas seguidas en dos puntos');
ok(N.hemotorax(1500, []) === 'inicial' && N.hemotorax(800, [250, 210]) === 'debito' && N.hemotorax(800, [250, 150, 220]) === 'vigilar' && N.hemotorax(800, [150, 100]) === 'observar', 'hemotórax: 1500 mL o 200 mL/h dos horas seguidas');
/* comunes */
ok(Math.abs(N.notaExamen([true, true, false, null]).nota - 10 * 1.75 / 4) < 1e-9, 'nota del simulacro: +1, −0,25 y 0');
const ev = N.bkt(0.2, true, 0.25); ok(ev > 0.2 && N.bkt(0.2, false, 0.25) < ev && N.conOlvido(0.9, 14) < 0.9, 'dominio: sube al acertar y baja con el tiempo');
const fi = N.filtraChivatazo('Piensa en la fórmula. La respuesta es 230 mA. ¿Qué harías tú?', [], [230]); ok(fi.quitadas === 1 && !/230/.test(fi.texto), 'el filtro quita la frase que revela la respuesta');
console.log(f ? f + ' FALLOS' : 'Todo correcto'); process.exit(f ? 1 : 0);
