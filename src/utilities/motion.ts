import type { Transition, Variants } from 'framer-motion';

export const studioEase = [0.16, 1, 0.3, 1] as const;

export const studioTransition: Transition = {
  duration: 0.65,
  ease: studioEase,
};

export const heroStaggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.08,
    },
  },
};

export const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: studioEase,
    },
  },
};

export const sectionRevealVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: studioEase,
    },
  },
};

export const viewportRevealOnce = {
  once: true,
  amount: 0.2,
} as const;
