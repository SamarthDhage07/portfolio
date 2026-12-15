/**
 * Central animation & motion configuration.
 * Tweak colours, stroke thickness, durations, easing curves, and Lenis inertia here.
 */
export const motionConfig = {
  blueLine: {
    /** Smooth flat sky-blue curved ribbon matching reference graphic */
    color: '#9CC7FF',
    strokeWidthDesktop: 46,
    strokeWidthMobile: 24,
    opacityDesktop: 1,
    opacityMobile: 0.92,
    /** GSAP ScrollTrigger scrub smoothing in seconds */
    scrub: 0.45,
    /** Solid continuous ribbon with no dots anywhere */
    showDot: false,
    dotRadius: 0,
    dotHaloRadius: 0,
  },

  lenis: {
    lerp: 0.085,
    wheelMultiplier: 1,
    anchorDuration: 1.15,
  },

  preloader: {
    /** Minimum preloader duration (seconds) on first visit in tab */
    minDuration: 1.4,
    /** Faster preloader duration (seconds) on repeat loads in same session */
    quickDuration: 0.35,
    letterExitDuration: 0.45,
    letterExitEase: 'power3.in',
    curtainDuration: 0.9,
    curtainEase: 'expo.inOut',
    fillColor: '#3a1fff',
    bgColor: '#181818',
    baseLetterColor: '#333230',
    textColor: '#f2ede4',
  },

  reveals: {
    headingDuration: 0.85,
    headingEase: 'power3.out',
    textDuration: 0.75,
    textEase: 'power3.out',
    mediaDuration: 0.95,
    mediaEase: 'expo.out',
    blockDuration: 0.75,
    blockEase: 'power3.out',
    stagger: 0.08,
    parallaxY: 26,
  },

  pageTransition: {
    duration: 0.5,
    ease: 'expo.inOut',
    curtainColor: '#252525',
  },
} as const;
