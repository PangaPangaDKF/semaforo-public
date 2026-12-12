// Browser check of the landing at 390 px (UI v7, lesson L-186). It measures, it does not trust the final state:
//   1. 0 px of horizontal overflow and 0 JS errors;
//   2. the APK button: a real link when NEXT_PUBLIC_APK_URL is set, the «APK coming» status when it is not,
//      and never a link to the empty /apk page;
//   3. a sample IN THE MIDDLE of the bar animation (animations paused at a fixed time) with a screenshot;
//   4. the press effect: a button is smaller while the pointer is down;
//   5. with prefers-reduced-motion: no animation at all and the bars already full, with a screenshot.
// Usage: node scripts/verificar-landing.mjs <base-url> <screenshot-dir> [--apk-esperado]
//   --apk-esperado: the server was started WITH NEXT_PUBLIC_APK_URL, so the real link is expected.
// Needs playwright-core and a Chromium (not a project dependency): PLAYWRIGHT_CORE and CHROMIUM_PATH override the
// defaults below. Exit code 0 = every check passed; the JSON report goes to stdout.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const [base, dirCapturas, ...banderas] = process.argv.slice(2);
if (!base || !dirCapturas) {
  console.error('usage: node scripts/verificar-landing.mjs <base-url> <screenshot-dir> [--apk-esperado]');
  process.exit(2);
}
const apkEsperado = banderas.includes('--apk-esperado');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? '/mnt/wsl/trabajo/hackathon-solana/tools/node_modules/playwright-core');
const EXE =
  process.env.CHROMIUM_PATH ??
  path.join(process.env.HOME ?? '', '.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell');

fs.mkdirSync(dirCapturas, { recursive: true });
const informe = { checks: {}, errores: [], capturas: [] };
const marcar = (nombre, ok, dato) => {
  informe.checks[nombre] = { ok: Boolean(ok), ...(dato === undefined ? {} : { dato }) };
};

const navegador = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });

async function abrir(reducedMotion) {
  const contexto = await navegador.newContext({
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    reducedMotion,
    viewport: { width: 390, height: 844 },
  });
  const pagina = await contexto.newPage();
  pagina.on('pageerror', (e) => informe.errores.push(`${reducedMotion}: ${e.message}`));
  pagina.on('console', (m) => {
    if (m.type() === 'error') informe.errores.push(`${reducedMotion} console: ${m.text()}`);
  });
  await pagina.goto(`${base}/?lang=es`, { waitUntil: 'networkidle' });
  return { contexto, pagina };
}

/** Fill / track width ratio of every bar inside the phone at `indice`. */
const proporciones = (pagina, indice) =>
  pagina.evaluate((i) => {
    // Each phone mock-up is a <div aria-hidden="true"> (Fono.tsx) that holds its bars.
    const fonos = Array.from(document.querySelectorAll('div[aria-hidden="true"]')).filter((d) =>
      d.querySelector('[class*="barra"] > i'),
    );
    return Array.from(fonos[i]?.querySelectorAll('[class*="barra"] > i') ?? []).map((r) => {
      const pista = r.parentElement.getBoundingClientRect().width;
      return {
        actual: pista ? r.getBoundingClientRect().width / pista : 0,
        final: parseFloat(r.style.width) / 100,
      };
    });
  }, indice);

// ---------------------------------------------------------------- normal motion
{
  const { contexto, pagina } = await abrir('no-preference');

  const desborde = await pagina.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  marcar('desborde_390_px_es_0', desborde === 0, desborde);

  const apk = await pagina.evaluate(() => ({
    enCamino: document.querySelectorAll('[class*="apkEnCamino"]').length,
    enlacesApkVacia: Array.from(document.querySelectorAll('a')).filter((a) => new URL(a.href).pathname === '/apk').length,
    enlacesApkReal: Array.from(document.querySelectorAll('a')).filter((a) => /^https:\/\//.test(a.getAttribute('href') ?? '') && /apk/i.test(a.href)).length,
  }));
  marcar('sin_enlace_a_apk_vacia', apk.enlacesApkVacia === 0, apk);
  marcar(apkEsperado ? 'boton_apk_real' : 'estado_apk_en_camino', apkEsperado ? apk.enlacesApkReal >= 1 : apk.enCamino >= 1, apk);
  const capturaHero = path.join(dirCapturas, apkEsperado ? 'landing-390-apk-listo.png' : 'landing-390-apk-en-camino.png');
  await pagina.screenshot({ path: capturaHero });
  informe.capturas.push(capturaHero);

  if (!apkEsperado) {
    // Mid-animation: bring the second phone (Health bars) into view instantly, freeze its animations at 300 ms.
    const fonos = pagina.locator('div[aria-hidden="true"]:has([class*="barra"] > i)');
    const cuantos = await fonos.count();
    marcar('hay_telefonos_con_barras', cuantos >= 2, cuantos);
    const indice = Math.min(1, cuantos - 1);
    await fonos.nth(indice).evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await pagina.waitForFunction(() => document.getAnimations().some((a) => a.effect?.target?.matches?.('[class*="barra"] > i')), null, {
      timeout: 5000,
    });
    await pagina.evaluate(() => {
      for (const a of document.getAnimations()) {
        a.pause();
        a.currentTime = 300;
      }
    });
    const mitad = await proporciones(pagina, indice);
    const enMovimiento = mitad.filter((b) => b.final > 0.05 && b.actual > 0.01 && b.actual < b.final - 0.02).length;
    marcar('barras_a_mitad_de_animacion', enMovimiento >= 1, { enMovimiento, barras: mitad.length });
    const capturaMitad = path.join(dirCapturas, 'landing-390-mitad-animacion.png');
    await pagina.screenshot({ path: capturaMitad });
    informe.capturas.push(capturaMitad);

    await pagina.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
    const fin = await proporciones(pagina, indice);
    const llenas = fin.every((b) => Math.abs(b.actual - b.final) < 0.02);
    marcar('barras_llenas_al_terminar', llenas, fin.length);
  }

  // Press: the judges button shrinks while the finger is down.
  const boton = pagina.locator('main [class*="botonSec"]').first();
  await boton.scrollIntoViewIfNeeded();
  const caja = await boton.boundingBox();
  await pagina.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
  await pagina.mouse.down();
  await pagina.waitForTimeout(200);
  const escala = await boton.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a);
  marcar('presion_achica_el_boton', escala < 0.99 && escala > 0.9, escala);
  await boton.evaluate((el) => el.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true })));
  await contexto.close();
}

// ---------------------------------------------------------------- reduced motion
{
  const { contexto, pagina } = await abrir('reduce');
  const fonos = pagina.locator('div[aria-hidden="true"]:has([class*="barra"] > i)');
  const indice = Math.min(1, (await fonos.count()) - 1);
  await fonos.nth(indice).evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await pagina.waitForTimeout(400);
  const animaciones = await pagina.evaluate(() => document.getAnimations().length);
  marcar('reducir_movimiento_sin_animaciones', animaciones === 0, animaciones);
  const barras = await proporciones(pagina, indice);
  marcar(
    'reducir_movimiento_barras_ya_llenas',
    barras.length > 0 && barras.every((b) => Math.abs(b.actual - b.final) < 0.02),
    barras.length,
  );
  const desborde = await pagina.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  marcar('reducir_movimiento_desborde_0', desborde === 0, desborde);
  const capturaQuieta = path.join(dirCapturas, 'landing-390-reducir-movimiento.png');
  await pagina.screenshot({ path: capturaQuieta });
  informe.capturas.push(capturaQuieta);
  await contexto.close();
}

await navegador.close();
marcar('errores_js_0', informe.errores.length === 0, informe.errores.length);
console.log(JSON.stringify(informe, null, 2));
process.exit(Object.values(informe.checks).every((c) => c.ok) ? 0 : 1);
