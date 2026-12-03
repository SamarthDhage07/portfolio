import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionConfig } from '../config/motion';

gsap.registerPlugin(ScrollTrigger);

let revealCtx: gsap.Context | undefined;

export function initScrollReveals() {
  revealCtx?.revert();

  const blocks = gsap.utils.toArray<HTMLElement>('[data-reveal-block]');
  const headings = gsap.utils.toArray<HTMLElement>(
    'section:not(#top):not(#faq) h2, [data-reveal-heading]',
  );
  const mediaFrames = gsap.utils.toArray<HTMLElement>(
    '#about figure, #work [data-slide], #achievements li, #hobby li',
  );

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    gsap.set([...blocks, ...headings, ...mediaFrames], {
      clearProps: 'all',
      opacity: 1,
      clipPath: 'none',
    });
    return;
  }

  const cfg = motionConfig.reveals;

  revealCtx = gsap.context(() => {
    // 1) Headings: slide up cleanly from mask
    headings.forEach((h) => {
      if (!h.dataset.masked) {
        h.dataset.masked = 'true';
        const inner = document.createElement('span');
        inner.className = 'block will-change-transform';
        while (h.firstChild) inner.appendChild(h.firstChild);
        h.style.overflow = 'hidden';
        h.appendChild(inner);
      }
      const target = h.firstElementChild as HTMLElement | null;
      if (!target) return;

      gsap.fromTo(
        target,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: cfg.headingDuration,
          ease: cfg.headingEase,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: h,
            start: 'top 88%',
            once: true,
          },
        },
      );
    });

    // 2) Staggered reveal blocks (text, metadata rows, cards)
    blocks.forEach((block) => {
      // Skip if block itself is a heading we already masked
      if (headings.includes(block)) return;

      gsap.fromTo(
        block,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: cfg.blockDuration,
          ease: cfg.blockEase,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: block,
            start: 'top 87%',
            once: true,
          },
        },
      );
    });

    // 3) Clip-path wipe + subtle parallax on photo/image containers
    const photoSlots = gsap.utils.toArray<HTMLElement>(
      '#about [data-color-slot], #achievements [data-color-slot], #hobby [data-color-slot]',
    );
    photoSlots.forEach((slot, idx) => {
      gsap.fromTo(
        slot,
        { clipPath: 'inset(14% 0% 0% 0% round 8px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 8px)',
          duration: cfg.mediaDuration,
          delay: (idx % 3) * cfg.stagger,
          ease: cfg.mediaEase,
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: slot,
            start: 'top 88%',
            once: true,
          },
        },
      );

      // Subtle scrubbed parallax on the outer container wrapper
      const figureOrBtn = slot.parentElement;
      if (figureOrBtn) {
        gsap.fromTo(
          figureOrBtn,
          { y: cfg.parallaxY * 0.45 },
          {
            y: -cfg.parallaxY * 0.45,
            ease: 'none',
            scrollTrigger: {
              trigger: figureOrBtn,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
    });
  });
}

export function cleanupScrollReveals() {
  revealCtx?.revert();
  revealCtx = undefined;
}
