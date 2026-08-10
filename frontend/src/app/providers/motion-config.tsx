import React from 'react';
import { MotionConfig } from 'framer-motion';

const animationConfig = {
  default: {
    duration: 0.3,
    ease: [0.4, 0, 0.2, 1], // cubic-bezier for premium feel
  },
  fast: {
    duration: 0.15,
    ease: [0.4, 0, 0.2, 1],
  },
  slow: {
    duration: 0.5,
    ease: [0.4, 0, 0.2, 1],
  },
};

export const motionConfig = {
  // Transition for page/route changes
  pageTransition: animationConfig.default,
  // Transition for modal/dialog opens
  dialogTransition: animationConfig.fast,
  // Transition for button hover/active states
  interactionTransition: animationConfig.fast,
  // Transition for loading skeletons
  skeletonTransition: animationConfig.default,
};

export function MotionConfigProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
    </MotionConfig>
  );
}
