import React, { useState } from 'react';
import { FAQ_LEFT, FAQ_RIGHT, FaqItem } from '@/features/site-management';
import { ChevronDown, Sparkles, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const Faq: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>('faq-1');
  const prefersReducedMotion = Boolean(useReducedMotion());

  const toggleAccordion = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const renderFaqColumn = (items: FaqItem[], startNum: number, direction: 'left' | 'right') => (
    <div className="space-y-4">
      {items.map((item, idx) => {
        const isOpen = openId === item.id;
        const indexNumber = String(startNum + idx).padStart(2, '0');

        return (
          <motion.div
            key={item.id}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : {
                    opacity: 0,
                    x: direction === 'left' ? -35 : 35,
                    y: 10,
                  }
            }
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: idx * 0.08, ease: EXPO_EASE }}
            className={`rounded-2xl transition-colors duration-300 overflow-hidden ${
              isOpen
                ? 'bg-gradient-to-br from-[#0c192c]/95 to-[#050e1c]/95 border border-cyan-400/50 shadow-[0_10px_30px_rgba(0,210,255,0.15)]'
                : 'bg-[#061122]/90 hover:bg-[#0a1b35]/95 border border-white/10 hover:border-cyan-400/30 shadow-lg'
            }`}
          >
            <button
              onClick={() => toggleAccordion(item.id)}
              className="w-full p-4 sm:p-5 flex items-center justify-between text-left group focus:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-3 sm:gap-4 pr-3">
                <span className={`text-xs sm:text-sm font-mono font-bold transition-colors ${
                  isOpen ? 'text-cyan-400' : 'text-white/40 group-hover:text-cyan-300'
                }`}>
                  {indexNumber}
                </span>
                <span
                  className={`text-sm sm:text-base font-bold transition-colors duration-200 ${
                    isOpen ? 'text-cyan-400' : 'text-white/90 group-hover:text-white'
                  }`}
                >
                  {item.question}
                </span>
              </div>
              <div className={`p-1.5 rounded-full border transition-all duration-300 flex-shrink-0 ${
                isOpen ? 'bg-cyan-400/20 border-cyan-400 text-cyan-400 rotate-180' : 'border-white/15 text-white/50 group-hover:text-white'
              }`}>
                <ChevronDown className="w-4 h-4" />
              </div>
            </button>

            {/* Answer Drawer with Animated Spring Unfold */}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EXPO_EASE }}
                  className="overflow-hidden px-4 sm:px-5"
                >
                  <div className="pl-7 sm:pl-9 border-t border-white/5 pt-3 pb-5">
                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed font-normal">
                      {item.answer}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <section id="faq" className="relative py-16 sm:py-24 px-2.5 sm:px-6 max-w-[96%] xl:max-w-[1440px] mx-auto z-10 scroll-mt-20 overflow-x-clip">
      {/* Header with Spring Expansion */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 22 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EXPO_EASE }}
        className="text-center mb-14 sm:mb-18"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-widest uppercase mb-3 shadow-[0_0_15px_rgba(0,210,255,0.2)]">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>CLARITY & DETAILS</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-3 font-display">
          Frequently Asked <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500">Questions</span>
        </h2>
        <p className="text-sm sm:text-base text-white/70 max-w-xl mx-auto font-normal">
          Everything you need to know about eligibility, team formation, hospitality, and rules.
        </p>
      </motion.div>

      {/* 2-Column Responsive Glass Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {renderFaqColumn(FAQ_LEFT, 1, 'left')}
        {renderFaqColumn(FAQ_RIGHT, 5, 'right')}
      </div>

      {/* Quick Inquiries Callout */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.25, ease: EXPO_EASE }}
        className="mt-10 sm:mt-12 text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/10 text-xs text-white/60">
          <HelpCircle className="w-4 h-4 text-cyan-400" />
          <span>Have an unanswered question? Reach out to us through our contact channels in the footer below.</span>
        </div>
      </motion.div>
    </section>
  );
};
