"""Prueba de la interfaz de umh3652 con Chromium e IA simulada:  AXE=/ruta/axe.min.js python3 tests/smoke_test.py [carpeta_capturas]"""
import asyncio, json, os, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from forja_test import Harness
ROOT = pathlib.Path(__file__).resolve().parent.parent; CAP = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
AXE = pathlib.Path(os.environ.get('AXE', '/tmp/ax/node_modules/axe-core/axe.min.js')); LABS = ['hemorragia', 'tetanos', 'electrica', 'gustilo', 'cuello', 'torax']; ok = True
def check(n, c, x=''):
    global ok; ok &= bool(c); print('✓' if c else '✕', n, x if not c else '')
FUGA = ''
EXPL = {'hemorragia': 'La volemia es de unos 70 ml por kilo; las clases cortan en 15, 30 y 40 por ciento; la sistólica cae tarde, en la clase III, y el índice es la frecuencia entre la sistólica.', 'tetanos': 'Con menos de 3 dosis o si no se sabe, la herida sucia lleva inmunoglobulina; el plazo es de 10 años si es limpia y 5 años si es sucia, y siempre hay que limpiar.', 'electrica': 'La corriente es la tensión entre la resistencia, por eso la piel mojada conduce más; el alto voltaje es desde 1000 V y el ECG decide la monitorización.', 'gustilo': 'Los cortes son 1 cm y 10 cm; el IIIB necesita colgajo y el IIIC reparación vascular; grampositivos en I y II y gramnegativos en el III, con penicilina si hay granja.', 'cuello': 'Si no atraviesa el platisma basta la cura local; con un signo duro va al quirófano y sin ellos se hace angio-TC; las zonas orientan el abordaje.', 'torax': 'El volet son 3 costillas seguidas rotas en dos puntos con movimiento paradójico; la toracotomía se indica con 1500 ml de entrada o 200 ml por hora.'}
async def reply(prov, system, user, info): return ('t', 'Piensa en qué protege cada elemento del diseño. ' + FUGA + ' ¿Qué harías primero?')
async def axe(p, donde):
    await p.wait_for_timeout(600)                                         # fin de la transición de entrada
    if not AXE.exists(): return print('  (sin axe-core: accesibilidad no comprobada)')
    if not await p.evaluate("typeof axe!=='undefined'"): await p.evaluate(AXE.read_text())
    v = await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+(n.any[0]?.message||'')).join(' | ')))")
    check('accesibilidad AA: ' + donde, not v, '\n     ' + '\n     '.join(v))
async def main():
    global FUGA
    async with Harness(ROOT/'index.html', reply) as h:
        p = h.page; cap = lambda n: h.shot(str(CAP/(n + '.png'))) if CAP else asyncio.sleep(0)
        if CAP: CAP.mkdir(parents=True, exist_ok=True)
        check('CSP bloquea otros orígenes', await h.csp_bloquea()); check('español por defecto', await p.evaluate('LANG') == 'es'); check('no faltan traducciones', await h.faltan_traducciones() == [], str(await h.faltan_traducciones()))
        check('cinco autores, tres con ORCID enlazado', await p.locator('.fa-autor').count() == 5 and await p.locator('.fa-autor a.fa-orcid').count() == 3); await cap('inicio'); await axe(p, 'inicio')
        await h.ctx.set_offline(True)                                   # todo lo que sigue, sin red
        for i, l in enumerate(LABS):
            await p.evaluate(f"go(hubDe('{l}'))"); check(f'{l}: simulador bloqueado hasta predecir', await p.locator(f'#sim-{l} .fa-velo').count() == 1)
            await p.locator(f'#reto-{l} [data-r]').first.click(); await p.click(f'#reto-{l} [data-conf="2"]'); await p.click(f'#reto-{l} [data-act=predice]')
            S = f'#sim-{l} '
            setv = lambda k, v: p.evaluate(f"(()=>{{const i=document.querySelector('{S}[data-k={k}]');i.value={v};i.dispatchEvent(new Event('input'))}})()")
            setv = lambda k, v: p.evaluate(f"(()=>{{const i=document.querySelector('{S}[data-k={k}]');i.value={v};i.dispatchEvent(new Event('input'))}})()")
            if l == 'hemorragia':
                tx = await p.inner_text('#hcOut'); check('70 kg y 1200 mL → 24 %, clase II', '24 %' in tx and 'Clase II' in tx, tx)
                await setv('ml', 2500); check('2500 mL → clase IV', 'Clase IV' in await p.inner_text('#hcOut'))
                check('110/110 → índice 1, moderado', 'moderado' in await p.inner_text('#hiOut')); await setv('fc', 60); check('60/110 → sin shock', 'sin shock' in await p.inner_text('#hiOut'))
            elif l == 'tetanos':
                check('herida sucia con 2 dosis → vacuna e inmunoglobulina', 'inmunoglobulina antitetánica' in await p.inner_text('#tOut'))
                await p.click(S + '[data-k=dosis][data-v="3"]'); check('3 dosis, 6 años, sucia → vacuna', 'Vacuna (Td o Tdpa)' in await p.inner_text('#tOut'))
                await setv('anios', 3); check('3 años → nada', 'No necesita' in await p.inner_text('#tOut'))
            elif l == 'electrica':
                tx = await p.inner_text('#eiOut'); check('230 V con piel seca → 2,3 mA, hormigueo', '2,3 mA' in tx and 'hormigueo' in tx, tx)
                await p.click(S + '[data-k=piel][data-v=mojada]'); check('piel mojada → 230 mA, fibrilación', 'fibrilación' in await p.inner_text('#eiOut'))
                check('sin motivos → puede no necesitar ingreso', 'Puede no necesitar' in await p.inner_text('#emOut'))
                await p.check(S + '[data-c=m][data-ck=ecg]'); check('ECG alterado → monitorizar', 'Monitorización cardiaca' in await p.inner_text('#emOut'))
            elif l == 'gustilo':
                tx = await p.inner_text('#gOut'); check('3 cm → tipo II y grampositivos', 'Tipo II' in tx and 'Cobertura de grampositivos' in tx, tx)
                await setv('cm', 12); tx = await p.inner_text('#gOut'); check('12 cm → IIIA con gramnegativos', 'Tipo IIIA' in tx and 'gramnegativos' in tx, tx)
                await p.check(S + '[data-c=r][data-ck=vascular]'); check('lesión vascular → IIIC', 'Tipo IIIC' in await p.inner_text('#gOut'))
            elif l == 'cuello':
                check('platisma sin signos → angio-TC', 'Angio-TC' in await p.inner_text('#cOut'))
                await p.check(S + '[data-c=d][data-ck=hematoma]'); check('hematoma expansivo → quirófano', 'Quirófano' in await p.inner_text('#cOut'))
                await p.click(S + '[data-k=plat][data-v="0"]'); check('platisma intacto → cura local', 'Cura local' in await p.inner_text('#cOut'))
            elif l == 'torax':
                check('4.ª y 5.ª en dos puntos → sin volet', 'Sin volet' in await p.inner_text(S + '.fa-via-fin'))
                await p.click(S + '[data-cost="5"]'); check('6.ª en dos puntos → volet', 'Volet costal' in await p.inner_text(S + '.fa-via-fin'))
                check('800 mL y 150, 100 → sin criterio', 'Sin criterio' in await p.inner_text('#xOut'))
                await setv('h3', 250); await setv('h4', 220); check('250 y 220 mL/h → toracotomía', 'mantenido' in await p.inner_text('#xOut'))
            await cap(f'lab{i+1}_{l}'); await axe(p, l + ' (simulador)')
            await p.click(f'#reto-{l} [data-act=comprobado]'); await p.fill(f'#expl-{l}', EXPL.get(l, 'Porque hay riesgo inmediato y cada minuto de tiempo cuenta, el sistema y los recursos deben ajustarse.')); await p.click(f'#reto-{l} [data-act=guardaExpl]')
            check(f'{l}: detecta conceptos', await p.locator(f'#exc-{l} .fa-chip.ok').count() >= 1); await p.click(f'#reto-{l} [data-act=aPractica]')
            for k in range(6):                                          # acierta seis retos
                tipo, sol = await p.evaluate(f"[lab('{l}').cur.reto.tipo, lab('{l}').cur.reto.ok]")
                if tipo == 'num': await p.fill(f'#num-{l}', str(sol).replace('.', ','))
                else: await p.click(f'#reto-{l} [data-r="{str(sol).lower()}"]')
                await p.click(f'#reto-{l} [data-act=responde]')
                if not await p.locator(f'#reto-{l} .fa-fb.ok').count(): check(f'{l}: reto {k} aceptado', False)
                if k < 5: await p.click(f'#reto-{l} [data-act=siguiente]')
            await axe(p, l + ' (práctica)')
        check('36 retos acertados y laboratorios completados', await p.evaluate('hechas().length') == 6)
        # examen
        await p.evaluate('go(HEX)'); await p.click('#exIni'); await cap('examen'); await axe(p, 'examen')
        for i in range(30):
            okk = await p.evaluate("preguntaEx(S.examen.qs[S.examen.resp.length]).ok")
            if i < 15: await p.click(f'[data-ex="{okk}"]'); await p.click('#exOk')
            elif i < 23: await p.click(f'[data-ex="{(okk+1)%4}"]'); await p.click('#exOk')
            else: await p.click('#exBl')
            if i == 10: await p.wait_for_timeout(500); await p.reload(); await p.wait_for_timeout(500); await p.evaluate('go(HEX)'); check('el examen continúa tras recargar', await p.evaluate('S.examen.resp.length') == 11)
        check('nota: 15 bien, 8 mal, 7 en blanco = 4,33', '4,33' in await p.inner_text('#exNota'), await p.inner_text('#exNota')); await cap('nota'); await axe(p, 'nota')
        for n, i in (('ruta', 1), ('progreso', 2), ('profesorado', 'HPROF')): await p.evaluate(f'go({i})'); await cap(n); await axe(p, n)
        await h.ctx.set_offline(False)
        # tutor: la IA intenta revelar la respuesta
        await p.evaluate("localStorage.setItem('ia_openai_key','sk-test');localStorage.setItem(APP+'_prov','openai');const L0=lab('gustilo');L0.cur={reto:nuevoReto('gustilo','tipo',77),motivo:'nueva',shown:Date.now(),pistas:0,resp:null,res:null};go(hubDe('gustilo'))")
        FUGA = 'La respuesta es ' + await p.evaluate("okTxt(lab('gustilo').cur.reto)") + '.'
        await p.fill('#tin-gustilo', 'No sé, mi correo es ana@umh.es'); await p.click('#tutor-gustilo [data-tut=envia]'); await p.wait_for_selector('#mEnvio.on'); await p.check('#envioOk'); await p.click('#envioSi'); await h.esp("S.tutor.gustilo&&S.tutor.gustilo.msgs.length===2")
        tx = await p.inner_text('#tmsgs-gustilo'); check('el código quita la frase que revela la respuesta', 'La respuesta es' not in tx and 'cada elemento del diseño' in tx, tx); check('el correo sale enmascarado', 'ana@umh.es' not in h.seen[-1]['user']); check('el tutor tiene prohibido orientar casos reales', 'paciente real' in h.seen[-1]['system'])
        # idiomas: todas las pantallas
        for l in ('en', 'pt', 'es'):
            await h.idioma(l); mal = []
            for i in range(await p.evaluate('HPROF') + 1):
                await p.evaluate(f'go({i})'); tx = await p.evaluate("document.querySelector('.screen.on').innerText")
                if 'undefined' in tx or '[object' in tx or 'NaN' in tx or '∞' in tx: mal.append(i)
                if l == 'en' and any(w in tx for w in (' paciente', 'Laboratorio', 'Siguiente', ' fármaco', 'Dosis ', 'Elige')): mal.append((i, [w for w in (' paciente', 'Laboratorio', 'Siguiente', ' fármaco', 'Dosis ', 'Elige') if w in tx]))
            check(f'todas las pantallas en {l}', not mal, str(mal)); check(f'sin huecos de traducción ({l})', await h.faltan_traducciones() == [])
        cas = {}                                                        # casillas de los simuladores en cada idioma (regresión: rt(x, clave) las dejaba en español)
        for lg in ('es', 'en'):
            await h.idioma(lg); cas[lg] = []
            for l in LABS: await p.evaluate(f"go(hubDe('{l}'))"); cas[lg] += await p.evaluate(f"[...document.querySelectorAll('#sim-{l} .fa-chk')].map(e=>e.innerText.trim())")
        igual = [a for a, b in zip(cas['es'], cas['en']) if a == b]; check(f"casillas de los simuladores traducidas ({len(cas['en'])})", len(cas['es']) == len(cas['en']) and not igual, str(igual))
        await h.idioma('en'); await p.evaluate("go(hubDe('torax'))"); await cap('en_torax'); await h.idioma('es')
        # móvil
        await p.set_viewport_size({'width': 375, 'height': 800}); mal = []
        for i in range(await p.evaluate('HPROF') + 1):
            await p.evaluate(f'go({i})'); w = await p.evaluate('document.documentElement.scrollWidth')
            if w > 376: mal.append((i, w))
            if i in (0, 3, 4, 7): await cap(f'movil_{i}')
        check('sin desborde en móvil (375 px)', not mal, str(mal))
        await p.evaluate("S.labs={};guarda();go(0)"); await p.click('#btnEjemplo'); await p.wait_for_timeout(500); check('ejemplo de demostración', await p.evaluate('MODO_DEMO'))
        check('sin errores de página', not h.errors, str(h.errors[:5]))
        cdp = await h.ctx.new_cdp_session(p); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); await p.reload(); t = await p.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd"); check(f'gama baja (CPU ×4): lista en {t/1000:.1f} s', t < 3000)
    print('TODO CORRECTO' if ok else 'HAY FALLOS'); sys.exit(0 if ok else 1)
asyncio.run(main())
