import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { PrizeBackdropEffects } from './PrizeBackdropEffects';
import { PrizeTrophyStage } from './PrizeTrophyStage';
import { PrizeGlassPlaque } from './PrizeGlassPlaque';
import { PrizeStagePodium } from './PrizeStagePodium';

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const Prizes: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const handleCelebrate = () => {
    try {
      confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.6 },
        colors: ['#FACC15', '#FDE047', '#00D9FF', '#087BFF', '#FFFFFF'],
        disableForReducedMotion: true,
      });
    } catch {
      // Graceful fallback if canvas is restricted
    }
  };

  return (
    <section
      id="prizes"
      className="relative w-full pt-2 sm:pt-4 pb-16 sm:pb-24 px-2 sm:px-6 mx-auto z-10 scroll-mt-20 overflow-hidden"
    >
      <PrizeBackdropEffects prefersReducedMotion={prefersReducedMotion} />

      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.75, ease: EXPO_EASE }}
        className="relative w-full lg:w-[90%] max-w-[1320px] min-h-[380px] sm:min-h-[470px] mx-auto flex flex-col items-center justify-center"
      >
        <PrizeTrophyStage prefersReducedMotion={prefersReducedMotion} />
        <PrizeGlassPlaque
          prefersReducedMotion={prefersReducedMotion}
          onCelebrate={handleCelebrate}
        />
        <PrizeStagePodium prefersReducedMotion={prefersReducedMotion} />
      </motion.div>
    </section>
  );
};

export default Prizes;
