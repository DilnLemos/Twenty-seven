/**
 * Lenguaje de movimiento de TwentySeven (inspirado en sus reels), con GSAP.
 * Se activa por atributos en el HTML:
 *  data-kinetic        titular que entra palabra por palabra (escala + desplazamiento)
 *  data-now            (junto a data-kinetic) anima al cargar, sin esperar el scroll
 *  data-punch          palabra clave que "golpea" con un zoom breve
 *  data-reveal         bloque que aparece al hacer scroll
 *  data-stagger        hijos que aparecen escalonados
 *  data-sticker="-6"   calcomanía que entra rotando y se "pega" (valor = rotación final)
 *  data-count="1400"   contador que sube (data-prefix="+")
 *  data-parallax="0.2" desplazamiento suave con el scroll
 *  data-cut            corte seco con barra lima al entrar la sección
 *  data-splash         salpicadura revelada con máscara
 * Con prefers-reduced-motion: solo fundidos.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const EASE_OUT = 'expo.out';
const root = document.documentElement;
const $$ = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));

function format(n: number, prefix = ''): string {
  return prefix + new Intl.NumberFormat('es-CO').format(n);
}

function init() {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', () => {
    const els = [...$$('[data-reveal]'), ...$$('[data-kinetic]'), ...$$('[data-stagger] > *'), ...$$('[data-sticker]')];
    gsap.set(els, { opacity: 0 });
    root.classList.add('motion-ready');
    ScrollTrigger.batch(els, {
      start: 'top 95%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, duration: 0.4, ease: 'none' }),
    });
    $$('[data-count]').forEach((el) => (el.textContent = format(Number(el.dataset.count), el.dataset.prefix)));
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Estado inicial antes de quitar la ocultación por CSS (evita parpadeos)
    // Solo si la página tiene esos elementos (sin ellos GSAP avisa «target not found»)
    const setIf = (sel: string, vars: gsap.TweenVars) => {
      const els = $$(sel);
      if (els.length) gsap.set(els, vars);
    };
    setIf('[data-reveal]', { opacity: 0, y: 28 });
    setIf('[data-stagger] > *', { opacity: 0, y: 24, scale: 0.97 });
    setIf('[data-sticker]', { opacity: 0, scale: 1.25, rotate: -14 });

    // Titulares cinéticos: palabra por palabra
    $$('[data-kinetic]').forEach((el) => {
      const split = SplitText.create(el, { type: 'words', wordsClass: 'kw inline-block' });
      gsap.set(el, { opacity: 1 });
      const tl = gsap.timeline({
        scrollTrigger: el.hasAttribute('data-now') ? undefined : { trigger: el, start: 'top 90%', once: true },
        delay: Number(el.dataset.delay ?? 0),
      });
      tl.from(split.words, {
        opacity: 0,
        yPercent: 90,
        scale: 1.35,
        rotate: () => gsap.utils.random(-6, 6),
        duration: 0.55,
        ease: EASE_OUT,
        stagger: 0.07,
      });
      const punch = el.querySelectorAll('[data-punch]');
      if (punch.length) {
        tl.fromTo(punch, { scale: 1 }, { scale: 1.14, duration: 0.09, ease: 'power2.out', yoyo: true, repeat: 1 }, '-=0.12');
      }
    });

    root.classList.add('motion-ready');

    ScrollTrigger.batch($$('[data-reveal]'), {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, ease: EASE_OUT, stagger: 0.08 }),
    });

    $$('[data-stagger]').forEach((group) => {
      gsap.to(group.children, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        ease: EASE_OUT,
        stagger: 0.06,
        scrollTrigger: { trigger: group, start: 'top 90%', once: true },
      });
    });

    $$('[data-sticker]').forEach((el) => {
      const rot = Number(el.dataset.sticker || -6);
      gsap.to(el, {
        opacity: 1,
        scale: 1,
        rotate: rot,
        duration: 0.5,
        ease: 'back.out(2.2)',
        delay: Number(el.dataset.delay ?? 0),
        scrollTrigger: { trigger: el, start: 'top 95%', once: true },
      });
    });

    $$('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count);
      const obj = { v: 0 };
      el.textContent = format(0, el.dataset.prefix);
      gsap.to(obj, {
        v: target,
        duration: 1.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => {
          el.textContent = format(Math.round(obj.v), el.dataset.prefix);
        },
      });
    });

    $$('[data-parallax]').forEach((el) => {
      const k = Number(el.dataset.parallax || 0.15);
      gsap.to(el, {
        yPercent: -100 * k,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    });

    // Corte seco: barra lima que barre la sección una sola vez (no es un destello repetido)
    $$('[data-cut]').forEach((section) => {
      if (getComputedStyle(section).position === 'static') section.style.position = 'relative';
      const bar = document.createElement('div');
      bar.setAttribute('aria-hidden', 'true');
      bar.className = 'pointer-events-none absolute inset-0 z-20 bg-lime';
      section.appendChild(bar);
      gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
      gsap
        .timeline({ scrollTrigger: { trigger: section, start: 'top 80%', once: true } })
        .to(bar, { scaleX: 1, duration: 0.16, ease: 'power4.in' })
        .set(bar, { transformOrigin: 'right center' })
        .to(bar, { scaleX: 0, duration: 0.22, ease: 'power4.out' })
        .set(bar, { display: 'none' });
    });

    $$('[data-splash]').forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: 'circle(0% at 30% 40%)' },
        {
          clipPath: 'circle(140% at 30% 40%)',
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        },
      );
    });
  });
}

// Esperar las fuentes para que SplitText mida bien (máx. 1,2 s)
Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1200))]).then(init);
