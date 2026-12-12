'use client';

import { useEffect } from 'react';
import s from './semaforo.module.css';

/**
 * Motion for the landing (UI v7, L-186): anime.js IDEAS with the browser's own Element.animate, no library.
 * - Staggered bars: when a phone scrolls into view, its bars fill from 0 one after another (anime.js stagger(65)).
 * - Press: primary buttons dip on pointer down and come back with a small spring (keyframes that overshoot once).
 * - prefers-reduced-motion: reduce -> nothing is animated; the page stays exactly as the server rendered it.
 * It only animates; it never changes text, widths or layout, so without JavaScript the page is the same.
 */
const PASO_MS = 65;
const LLENADO = { duration: 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } as const;
const APRIETA = { duration: 90, easing: 'ease-out', fill: 'forwards' } as const;
// v7 review (subq LOW #3): no fill on release; a held finished animation used to override the CSS :hover/:active transform.
const SUELTA = { duration: 380, easing: 'linear' } as const;
/** A spring drawn as keyframes: overshoot a little, settle. */
const RESORTE: Keyframe[] = [
  { transform: 'scale(0.97)' },
  { transform: 'scale(1.012)', offset: 0.45 },
  { transform: 'scale(0.997)', offset: 0.75 },
  { transform: 'scale(1)' },
];

function quieto(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function llenarBarras(fono: Element) {
  const rellenos = Array.from(fono.querySelectorAll<HTMLElement>(`.${s.barra} > i`));
  rellenos.forEach((relleno, i) => {
    const ancho = relleno.style.width;
    if (!ancho) return;
    relleno.animate([{ width: '0%' }, { width: ancho }], {
      ...LLENADO,
      delay: Math.min(i, 8) * PASO_MS,
      fill: 'backwards',
    });
  });
}

/** Buttons pressed right now: leaving or lifting only springs back a button that was really pressed. */
const apretados = new WeakSet<HTMLElement>();

function presionar(boton: HTMLElement) {
  if (quieto()) return; // read on every press: turning reduced motion on mid-visit is honored
  apretados.add(boton);
  boton.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.97)' }], APRIETA);
}

function soltar(boton: HTMLElement) {
  if (!apretados.has(boton)) return;
  apretados.delete(boton);
  for (const a of boton.getAnimations()) a.cancel(); // drop the held press so nothing keeps a transform afterwards
  boton.animate(RESORTE, SUELTA);
}

export function Movimiento() {
  useEffect(() => {
    if (quieto() || typeof Element.prototype.animate !== 'function') return;

    const fonos = Array.from(document.querySelectorAll(`.${s.fono}`));
    const vistos = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          vistos.unobserve(entrada.target);
          llenarBarras(entrada.target);
        }
      },
      { threshold: 0.25 },
    );
    fonos.forEach((fono) => vistos.observe(fono));

    const botones = Array.from(document.querySelectorAll<HTMLElement>(`.${s.boton}, .${s.botonSec}, .${s.botonNav}`));
    const abajo = (e: PointerEvent) => presionar(e.currentTarget as HTMLElement);
    const arriba = (e: PointerEvent) => soltar(e.currentTarget as HTMLElement);
    for (const boton of botones) {
      boton.addEventListener('pointerdown', abajo);
      boton.addEventListener('pointerup', arriba);
      boton.addEventListener('pointerleave', arriba);
      boton.addEventListener('pointercancel', arriba);
    }

    return () => {
      vistos.disconnect();
      for (const boton of botones) {
        boton.removeEventListener('pointerdown', abajo);
        boton.removeEventListener('pointerup', arriba);
        boton.removeEventListener('pointerleave', arriba);
        boton.removeEventListener('pointercancel', arriba);
      }
    };
  }, []);

  return null;
}
