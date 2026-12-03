import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionConfig } from '../config/motion';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function initSmoothScroll() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    destroySmoothScroll();
    return null;
  }

  if (lenisInstance) {
    lenisInstance.resize();
    return lenisInstance;
  }

  const lenis = new Lenis({
    lerp: motionConfig.lenis.lerp,
    wheelMultiplier: motionConfig.lenis.wheelMultiplier,
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  lenisInstance = lenis;
  (window as Window & { __samarthLenis?: Lenis | null }).__samarthLenis = lenis;
  return lenis;
}

export function scrollToTarget(target: string | HTMLElement, immediate = false) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (lenisInstance && !reduced) {
    lenisInstance.scrollTo(target, {
      immediate,
      duration: motionConfig.lenis.anchorDuration,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return;
  }

  if (target === '#top') {
    window.scrollTo({ top: 0, behavior: 'auto' });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  el?.scrollIntoView({ behavior: 'auto' });
}

export function destroySmoothScroll() {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
  (window as Window & { __samarthLenis?: Lenis | null }).__samarthLenis = null;
}
