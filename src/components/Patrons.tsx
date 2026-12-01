import React from 'react';
import { PATRONS, CO_PATRONS, CONVENER, Patron } from '../data/patronsData';
import { motion, useReducedMotion } from 'framer-motion';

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
      whileHover={prefersReducedMotion ? undefined : { y: -7, scale: 1.02, transition: { duration: 0.25 } }}
      className="group flex flex-col items-center bg-[#0c182c]/95 border border-white/10 hover:border-cyan-500/50 rounded-2xl p-6 sm:p-7 shadow-[0_10px_25px_rgba(0,0,0,0.7)] hover:shadow-[0_15px_35px_rgba(0,210,255,0.2)] transition-colors duration-300 text-center relative overflow-hidden w-full"
    >
      {/* Subtle Ambient Hover Glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/0 via-cyan-500/0 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      {/* Circular Avatar with Electric Blue Metallic Ring & Hover Pulse */}
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-cyan-500 via-sky-300 to-blue-600 shadow-[0_0_20px_rgba(0,210,255,0.6)] group-hover:shadow-[0_0_30px_rgba(0,210,255,0.9)] group-hover:scale-105 transition-transform duration-300 mb-4">
        <img
          src={p.image}
          alt={p.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover rounded-full"
        />
      </div>

      {/* Name in Luminous Cyan */}
      <h4 className="text-base sm:text-lg font-bold text-cyan-400 group-hover:text-cyan-300 transition-colors mb-1 leading-snug">
        {p.name}
      </h4>

      {/* Role / Designation */}
      <p className="text-xs sm:text-sm text-white/75 font-medium">
        {p.role}
      </p>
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
    <section className="relative py-12 sm:py-20 px-2.5 sm:px-6 max-w-[96%] xl:max-w-[1440px] mx-auto z-10">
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
