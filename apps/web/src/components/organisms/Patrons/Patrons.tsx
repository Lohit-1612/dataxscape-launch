import React from 'react';
import { PATRONS, CO_PATRONS, CONVENER, Patron } from '@/features/patrons';
import { motion, useReducedMotion } from 'framer-motion';
import {
  GLASS_CARD_SURFACE_CLASS,
  GLASS_CARD_UNDERLINE_CLASS,
  GlassCardChrome,
} from '@/components/atoms/GlassCardFrame';

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const Patrons: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const renderCard = (p: Patron, index: number) => (
    <motion.div
      key={p.name}
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : {
              opacity: 0,
              y: 32,
              rotate: index % 2 === 0 ? -1.8 : 1.8,
              scale: 0.96,
            }
      }
      whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15, margin: '0px 0px -30px 0px' }}
      transition={{ duration: 0.65, delay: (index % 4) * 0.1, ease: EXPO_EASE }}
      whileHover={prefersReducedMotion ? undefined : { y: -6, scale: 1.015, transition: { duration: 0.25 } }}
      className={`group flex flex-col items-center p-6 sm:p-7 text-center w-full ${GLASS_CARD_SURFACE_CLASS}`}
    >
      <GlassCardChrome variant="compact" />

      <div className="relative z-10 flex flex-col items-center w-full flex-1">
        {/* Circular Portrait Frame with Subtle Cyan & Electric-Blue Illumination */}
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-[2.5px] bg-gradient-to-tr from-[#00D9FF] via-[#A5F3FC] to-[#267BFF] shadow-[0_0_28px_rgba(0,217,255,0.45),0_0_48px_rgba(38,123,255,0.24)] group-hover:shadow-[0_0_38px_rgba(0,217,255,0.68),0_0_58px_rgba(112,69,255,0.28)] group-hover:scale-105 transition-all duration-300 mb-5">
          <div className="w-full h-full rounded-full p-[2px] bg-[#07142B] ring-1 ring-white/25 overflow-hidden">
            <img
              src={p.image}
              alt={p.name}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
        </div>

        {/* Name in Luminous Cyan */}
        <h4 className="text-base sm:text-lg font-bold text-[#00D9FF] group-hover:text-[#67E8FF] transition-colors mb-1 leading-snug">
          {p.name}
        </h4>

        {/* Role / Designation */}
        <p className="text-xs sm:text-sm text-white/80 font-medium">
          {p.role}
        </p>

        {/* Subtle Bottom Luminous Indicator */}
        <div className="mt-auto pt-3 flex justify-center">
          <span className={GLASS_CARD_UNDERLINE_CLASS} />
        </div>
      </div>
    </motion.div>
  );

  const renderSectionHeader = (title: string) => (
    <div className="text-center mb-10">
      <motion.h3
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="text-2xl sm:text-3xl font-extrabold text-white tracking-widest uppercase font-display inline-block"
      >
        {title}
      </motion.h3>
      <motion.div
        initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className="w-20 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mx-auto mt-2"
      />
    </div>
  );

  return (
    <section className="relative pt-12 sm:pt-20 pb-4 sm:pb-8 px-2.5 sm:px-6 max-w-[96%] xl:max-w-[1440px] mx-auto z-10">
      {/* 1. PATRONS */}
      <div className="mb-14 sm:mb-16">
        {renderSectionHeader('PATRONS')}
        <div className="flex flex-wrap items-stretch justify-center gap-4 sm:gap-6">
          {PATRONS.map((p, i) => (
            <div key={p.name} className="w-full min-[480px]:w-[calc(50%-0.5rem)] lg:w-[calc(25%-1.125rem)] flex">
              {renderCard(p, i)}
            </div>
          ))}
        </div>
      </div>

      {/* 2. CO-PATRONS */}
      <div className="mb-14 sm:mb-16">
        {renderSectionHeader('CO-PATRONS')}
        <div className="flex flex-wrap items-stretch justify-center gap-4 sm:gap-6 max-w-2xl mx-auto">
          {CO_PATRONS.map((p, i) => (
            <div key={p.name} className="w-full min-[480px]:w-[calc(50%-0.5rem)] sm:w-[calc(50%-0.75rem)] flex">
              {renderCard(p, i)}
            </div>
          ))}
        </div>
      </div>

      {/* 3. CONVENER */}
      <div>
        {renderSectionHeader('CONVENER')}
        <div className="flex justify-center">
          <div className="w-full max-w-sm flex">
            {renderCard(CONVENER, 0)}
          </div>
        </div>
      </div>
    </section>
  );
};
