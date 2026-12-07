import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ShieldCheck, X, CheckCircle2 } from 'lucide-react';
import { useSiteData, DEFAULT_SPONSORS, SponsorItem } from '@/app/providers/SiteDataProvider';
import {
  GLASS_CARD_PILL_CLASS,
  GLASS_CARD_SURFACE_CLASS,
  GLASS_CARD_UNDERLINE_CLASS,
  GlassCardChrome,
} from '@/components/atoms/GlassCardFrame';

// Ultra-sharp brand vector emblem component
const SponsorEmblem: React.FC<{ item: SponsorItem; size?: 'sm' | 'md' | 'lg' | 'xl' }> = ({
  item,
  size = 'md',
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-14 h-14',
    lg: 'w-20 h-20',
    xl: 'w-28 h-28',
  };

  const id = item.id.toLowerCase();
  const title = item.title.toLowerCase();

  // 1. Google Cloud Official Vector Emblem
  if (id === 'sp-google-cloud' || title.includes('google')) {
    return (
      <div className={`relative flex items-center justify-center ${sizeMap[size]}`}>
        <svg className="w-full h-full drop-shadow-[0_0_25px_rgba(66,133,244,0.65)]" viewBox="0 0 64 64" fill="none">
          {/* Subtle Outer Hex Shield */}
          <path
            d="M32 4L56 18V46L32 60L8 46V18L32 4Z"
            stroke="rgba(66, 133, 244, 0.35)"
            strokeWidth="1.5"
            fill="rgba(66, 133, 244, 0.08)"
          />
          {/* 4-Color Google Cloud Shape */}
          <path
            d="M45.5 28.5C44.4 22.8 39.5 18.5 33.5 18.5c-4.9 0-9.2 2.9-11.2 7.2-4.8.8-8.5 4.9-8.5 10 0 5.6 4.6 10.2 10.2 10.2h21c4.9 0 8.8-3.9 8.8-8.8 0-4.6-3.5-8.3-8.3-8.6z"
            fill="url(#gcpGradient)"
          />
          <path
            d="M45.5 28.5C44.4 22.8 39.5 18.5 33.5 18.5"
            stroke="#4285F4"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M22.3 25.7C17.5 26.5 13.8 30.6 13.8 35.7"
            stroke="#EA4335"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13.8 35.7c0 5.6 4.6 10.2 10.2 10.2h10"
            stroke="#34A853"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M34 45.9h10c4.9 0 8.8-3.9 8.8-8.8 0-4.6-3.5-8.3-8.3-8.6"
            stroke="#FBBC05"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="gcpGradient" x1="14" y1="18.5" x2="52" y2="46" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4285F4" />
              <stop offset="0.33" stopColor="#EA4335" />
              <stop offset="0.66" stopColor="#FBBC05" />
              <stop offset="1" stopColor="#34A853" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  // 2. GitHub Official Vector Emblem
  if (id === 'sp-github' || title.includes('github')) {
    return (
      <div className={`relative flex items-center justify-center ${sizeMap[size]}`}>
        <svg className="w-full h-full fill-white drop-shadow-[0_0_25px_rgba(168,85,247,0.6)]" viewBox="0 0 24 24">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      </div>
    );
  }

  // 3. Vercel Official Vector Emblem
  if (id === 'sp-vercel' || title.includes('vercel')) {
    return (
      <div className={`relative flex items-center justify-center ${sizeMap[size]}`}>
        <svg className="w-full h-full drop-shadow-[0_0_25px_rgba(255,255,255,0.7)]" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L24 22H0L12 2Z" fill="white" />
        </svg>
      </div>
    );
  }

  // 4. Postman Official Vector Emblem
  if (id === 'sp-postman' || title.includes('postman')) {
    return (
      <div className={`relative flex items-center justify-center ${sizeMap[size]}`}>
        <svg className="w-full h-full drop-shadow-[0_0_25px_rgba(255,108,55,0.65)]" viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="22" fill="#FF6C37" />
          {/* Postman Space Traveler silhouette */}
          <circle cx="24" cy="18" r="6" fill="white" />
          <path
            d="M14 36c0-6 4.5-9 10-9s10 3 10 9"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M30 18l6-6M30 14l5-2"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  // 5. Supabase Official Vector Emblem
  if (id === 'sp-supabase' || title.includes('supabase')) {
    return (
      <div className={`relative flex items-center justify-center ${sizeMap[size]}`}>
        <svg className="w-full h-full drop-shadow-[0_0_25px_rgba(62,207,142,0.65)]" viewBox="0 0 24 24" fill="none">
          <path
            d="M21.362 9.354H12V.646a.646.646 0 0 0-1.171-.383L2.435 12.646A.646.646 0 0 0 2.97 13.65h9.362v8.708a.646.646 0 0 0 1.171.383l8.394-12.383a.646.646 0 0 0-.535-1.004z"
            fill="url(#supabaseLogoGrad)"
          />
          <defs>
            <linearGradient id="supabaseLogoGrad" x1="2.4" y1=".6" x2="21.4" y2="22.7" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3ECF8E" />
              <stop offset="1" stopColor="#1B9A59" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  // 6. Data Science Club Official Crest
  if (id === 'sp-ds-club' || title.includes('data science')) {
    return (
      <div className={`relative flex items-center justify-center ${sizeMap[size]}`}>
        <img
          src="/assets/images/branding/ds-club-logo.png"
          alt="Data Science Club"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain drop-shadow-[0_0_20px_rgba(0,210,255,0.6)] group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            // Fallback if image fails to load
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
    );
  }

  // 7. Generic / Custom Uploaded Sponsor Image
  return (
    <div className={`relative flex items-center justify-center ${sizeMap[size]}`}>
      {item.image ? (
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain rounded-xl drop-shadow-[0_0_20px_rgba(0,210,255,0.45)] group-hover:scale-105 transition-transform duration-300"
        />
      ) : (
        <div className="w-full h-full rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold font-mono">
          {item.title.slice(0, 2).toUpperCase()}
        </div>
      )}
    </div>
  );
};

export const Sponsors: React.FC = () => {
  const { siteData } = useSiteData();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { sponsorTagline, items } = siteData.sponsors;

  // Use dynamically managed sponsors from admin portal, fallback to defaults
  const currentItems = Array.isArray(items) ? items : DEFAULT_SPONSORS;

  // State management for detailed modal
  const [selectedPartner, setSelectedPartner] = useState<SponsorItem | null>(null);

  // Close modal on escape key (capture phase ensures reliable dismissal)
  useEffect(() => {
    if (!selectedPartner) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPartner(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [selectedPartner]);

  return (
    <section id="sponsors" className="relative py-12 sm:py-20 px-2.5 sm:px-6 max-w-[96%] xl:max-w-[1440px] mx-auto z-10 overflow-hidden scroll-mt-20">
      {/* Background Ambient Glow Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-r from-cyan-500/10 via-sky-500/15 to-blue-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[300px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Section Header with Holographic Matrix Entrance */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mb-14 sm:mb-20"
      >
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold tracking-widest uppercase mb-4 shadow-[0_0_20px_rgba(0,210,255,0.2)]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
          </span>
          <span>STRATEGIC ALLIANCES & TECH LEADERS</span>
        </div>

        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight mb-4 font-display">
          Sponsors & <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 drop-shadow-[0_0_35px_rgba(0,210,255,0.35)]">Innovation Partners</span>
        </h2>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto font-normal px-4 leading-relaxed">
          {sponsorTagline ||
            'Empowering 24 hours of non-stop intelligence, cloud compute, and transformative software engineering alongside global tech titans.'}
        </p>
      </motion.div>

      {/* Sponsors Flex Grid (Always centered regardless of count — matching Team Card style) */}
      {currentItems.length > 0 && (
        <div className="flex flex-wrap items-stretch justify-center gap-4 sm:gap-7 max-w-6xl mx-auto">
          {currentItems.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: (idx % 4) * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={prefersReducedMotion ? undefined : { y: -6, scale: 1.015, transition: { duration: 0.25 } }}
              onClick={() => setSelectedPartner(item)}
              className={`group w-full min-[480px]:w-[calc(50%-0.5rem)] sm:w-[270px] flex flex-col items-center p-6 sm:p-7 text-center cursor-pointer ${GLASS_CARD_SURFACE_CLASS}`}
            >
              <GlassCardChrome variant="compact" />

              <div className="relative z-10 flex flex-col items-center w-full flex-1">
                {/* Tier / Tag Pill */}
                {(item.tag || item.year) && (
                  <span className={`mb-5 ${GLASS_CARD_PILL_CLASS}`}>
                    {item.tag || item.year}
                  </span>
                )}

                {/* Illuminated Sponsor Logo Frame (preserves original uploaded logo untouched) */}
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-[18px] p-[1.5px] bg-gradient-to-br from-[#8BE9FF] via-[#267BFF] to-[#7045FF]/85 shadow-[0_0_26px_rgba(0,217,255,0.34),0_0_46px_rgba(38,123,255,0.2)] group-hover:shadow-[0_0_36px_rgba(0,217,255,0.58),0_0_54px_rgba(112,69,255,0.28)] group-hover:scale-105 transition-all duration-300 mb-5">
                  <div className="w-full h-full rounded-[16.5px] bg-[#060E20] p-2.5 flex items-center justify-center overflow-hidden shadow-[inset_0_0_16px_rgba(0,217,255,0.12)]">
                    <SponsorEmblem item={item} size="lg" />
                  </div>
                </div>

                {/* Sponsor Name */}
                <h3 className="text-lg sm:text-xl font-bold text-[#00D9FF] group-hover:text-[#67E8FF] transition-colors mb-1 leading-snug tracking-tight">
                  {item.title}
                </h3>

                {/* Optional Subtitle */}
                {item.artist && (
                  <p className="text-xs sm:text-sm text-white/75 font-medium line-clamp-2">
                    {item.artist}
                  </p>
                )}

                {/* Subtle Bottom Luminous Indicator */}
                <div className="mt-auto pt-3 flex justify-center">
                  <span className={GLASS_CARD_UNDERLINE_CLASS} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* 5. Detailed Partner Dossier Modal (portaled to escape section stacking context) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedPartner && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`${selectedPartner.title} Partner Dossier`}
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
              >
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedPartner(null)}
                  className="fixed inset-0 bg-black/80 backdrop-blur-xl transition-opacity"
                />

                {/* Modal Dialog Card */}
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0, y: 20 }}
                  className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#061226] border-2 border-cyan-400/60 p-5 sm:p-8 shadow-[0_25px_70px_rgba(0,210,255,0.35)] z-10 text-left"
                >
                  {/* Corner Cyber Accents */}
                  <div className="pointer-events-none absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-cyan-400" />
                  <div className="pointer-events-none absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-cyan-400" />
                  <div className="pointer-events-none absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-cyan-400" />
                  <div className="pointer-events-none absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-cyan-400" />

                  {/* Close Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedPartner(null)}
                    aria-label="Close modal"
                    className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-800/80 border border-white/20 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Partner Identity Header */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-[#091833] border border-cyan-500/40 p-2 flex items-center justify-center shadow-[0_0_20px_rgba(0,210,255,0.3)]">
                      <SponsorEmblem item={selectedPartner} size="md" />
                    </div>
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 mb-1">
                        <ShieldCheck className="w-3 h-3" />
                        <span>{selectedPartner.tag || selectedPartner.year || 'OFFICIAL PARTNER'}</span>
                      </div>
                      <h3 className="text-2xl font-black text-white font-display tracking-tight">
                        {selectedPartner.title}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {selectedPartner.artist || 'Official Innovation Partner'}
                      </p>
                    </div>
                  </div>

                  {/* Offerings & Hackathon Perks */}
                  <div className="space-y-4 mb-6">
                    <h4 className="text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
                      PARTNER OFFERINGS & TRACK CONTRIBUTIONS
                    </h4>

                    <div className="space-y-2.5 bg-[#030b18]/80 rounded-2xl p-4 border border-cyan-500/20">
                      {selectedPartner.details && selectedPartner.details.length > 0 ? (
                        selectedPartner.details.map((detail, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
                            <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                            <span>{detail}</span>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-start gap-2.5 text-xs text-slate-200">
                          <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                          <span>Official Technology & Challenge Sponsor for DataXscape 2.0 Hackathon.</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Modal Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-cyan-500/20">
                    <span className="text-[11px] font-mono text-slate-400">
                      Edition: DataXscape 2.0 • 2026
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedPartner(null)}
                      className="px-5 py-2 rounded-full bg-cyan-500 text-black text-xs font-mono font-bold tracking-wider uppercase hover:bg-cyan-400 transition-colors cursor-pointer"
                    >
                      Close Dossier
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};

export default Sponsors;
