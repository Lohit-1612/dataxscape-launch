import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Crown,
  Star,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';

const PrizeLottiePlayer = lazy(() => import('./PrizeLottieStage'));

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Resolves lottie.host/embed/ URLs to their direct JSON asset URL for canvas rendering
 * while preserving exact asset references.
 */
function resolveLottieAssetUrl(url: string): string {
  return url.replace('https://lottie.host/embed/', 'https://lottie.host/');
}

interface PrizeTierConfig {
  id: 'silver' | 'gold' | 'bronze';
  placeTag: string;
  title: string;
  medalLabel: string;
  amount: string;
  subtitle: string;
  lottieUrl: string;
  isChampion?: boolean;
  orderClass: string;
  delay: number;
  initialY: number;
  cardClass: string;
  topBeamClass: string;
  badgeClass: string;
  lottieStageClass: string;
  lottieAuraClass: string;
  lottieSizeClass: string;
  titleClass: string;
  amountClass: string;
  subtitleClass: string;
  dividerClass: string;
  checkWrapClass: string;
  checkIconClass: string;
  bottomLineClass: string;
  perks: Array<{ bold?: string; text: string }>;
}

const PRIZE_TIERS: PrizeTierConfig[] = [
  {
    id: 'silver',
    placeTag: '2ND PLACE • RUNNER UP',
    title: 'RUNNER UP',
    medalLabel: 'SILVER TIER',
    amount: '₹50,000',
    subtitle: 'Direct Cash Award',
    lottieUrl: 'https://lottie.host/embed/fe6da391-3951-4685-a06a-0d0aa47936c5/7D9Onax4cO.json',
    orderClass: 'order-2 md:order-1',
    delay: 0.15,
    initialY: 45,
    cardClass:
      'bg-gradient-to-b from-[#151e2e]/95 via-[#0b1120]/98 to-[#030712] border border-slate-300/35 hover:border-slate-200/70 p-6 sm:p-8 shadow-[0_15px_45px_rgba(148,163,184,0.14)] hover:shadow-[0_22px_60px_rgba(203,213,225,0.28)]',
    topBeamClass: 'h-[1.5px] bg-gradient-to-r from-transparent via-slate-200/75 to-transparent',
    badgeClass:
      'bg-slate-300/10 border border-slate-300/30 text-slate-200',
    lottieStageClass:
      'bg-gradient-to-b from-slate-200/[0.08] via-slate-400/[0.03] to-transparent border border-slate-300/25 shadow-[inset_0_0_24px_rgba(226,232,240,0.08),0_0_30px_rgba(148,163,184,0.18)]',
    lottieAuraClass:
      'bg-[radial-gradient(circle,rgba(226,232,240,0.3)_0%,rgba(56,189,248,0.12)_50%,transparent_72%)]',
    lottieSizeClass: 'w-28 h-28 sm:w-36 sm:h-36',
    titleClass:
      'text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-slate-300 to-slate-100 tracking-wider uppercase mb-1 font-display',
    amountClass:
      'text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-white to-slate-300 font-mono tracking-tight drop-shadow-[0_2px_18px_rgba(226,232,240,0.35)]',
    subtitleClass: 'text-[11px] text-slate-300/80 font-medium tracking-wide',
    dividerClass: 'border-slate-600/45',
    checkWrapClass: 'bg-slate-300/15 border border-slate-300/35',
    checkIconClass: 'w-3.5 h-3.5 text-slate-200',
    bottomLineClass: 'h-1 bg-gradient-to-r from-transparent via-slate-300/60 to-transparent',
    perks: [
      { bold: 'Runner-Up Rolling Trophy', text: ' + Official Silver Medals' },
      { bold: 'Direct Industry Mentorship', text: ' & Startup Incubation Session' },
      { text: 'Curated Executive Swag Box + Individual Certificates' },
    ],
  },
  {
    id: 'gold',
    placeTag: '★ 1ST PLACE • GRAND CHAMPION ★',
    title: 'CHAMPION',
    medalLabel: 'GOLD TIER',
    amount: '₹75,000',
    subtitle: 'Direct Cash Award + Fast Track',
    lottieUrl: 'https://lottie.host/0090f0c4-3f04-43c8-8919-5e320c46276d/11hwlslAgd.lottie',
    isChampion: true,
    orderClass: 'order-1 md:order-2 md:-translate-y-6',
    delay: 0.25,
    initialY: 65,
    cardClass:
      'bg-gradient-to-b from-[#2b1b05]/95 via-[#180f03]/98 to-[#070400] border-2 border-amber-400/90 hover:border-yellow-300 p-7 sm:p-9 shadow-[0_22px_75px_rgba(245,158,11,0.34)] hover:shadow-[0_28px_90px_rgba(251,191,36,0.55)] z-20 cursor-pointer',
    topBeamClass: 'h-[2px] bg-gradient-to-r from-transparent via-amber-300 to-transparent',
    badgeClass:
      'bg-gradient-to-r from-amber-500/25 via-yellow-400/30 to-amber-500/25 border border-amber-300/65 text-amber-200 shadow-[0_0_22px_rgba(245,158,11,0.4)]',
    lottieStageClass:
      'bg-gradient-to-b from-amber-400/[0.14] via-yellow-500/[0.04] to-transparent border border-amber-400/40 shadow-[inset_0_0_32px_rgba(251,191,36,0.16),0_0_45px_rgba(245,158,11,0.32)]',
    lottieAuraClass:
      'bg-[radial-gradient(circle,rgba(251,191,36,0.42)_0%,rgba(245,158,11,0.18)_48%,transparent_74%)]',
    lottieSizeClass: 'w-36 h-36 sm:w-44 sm:h-44 lg:w-48 lg:h-48',
    titleClass:
      'text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 tracking-wider uppercase mb-1 font-display',
    amountClass:
      'text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-yellow-300 to-amber-400 font-mono tracking-tight drop-shadow-[0_0_28px_rgba(245,158,11,0.65)]',
    subtitleClass: 'text-xs text-amber-300/85 font-bold tracking-wide',
    dividerClass: 'border-amber-400/30',
    checkWrapClass: 'bg-amber-400/20 border border-amber-400/50 shadow-[0_0_8px_rgba(245,158,11,0.4)]',
    checkIconClass: 'w-4 h-4 text-amber-300',
    bottomLineClass: 'h-1.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent',
    perks: [
      { bold: 'Grand Champion Rotating Trophy', text: ' + Gold Medals' },
      { bold: 'Fast-Track Industry Internship Interviews', text: ' with hiring partners' },
      { text: 'Exclusive Premium Tech Goodies + Custom Winner Shield' },
    ],
  },
  {
    id: 'bronze',
    placeTag: '3RD PLACE • 2ND RUNNER UP',
    title: '2ND RUNNER UP',
    medalLabel: 'BRONZE TIER',
    amount: '₹30,000',
    subtitle: 'Direct Cash Award',
    lottieUrl: 'https://lottie.host/b0f67754-2d01-4fd2-929c-a10443f22103/6vXdbk2HIc.lottie',
    orderClass: 'order-3 md:order-3',
    delay: 0.2,
    initialY: 45,
    cardClass:
      'bg-gradient-to-b from-[#211409]/95 via-[#130b04]/98 to-[#070401] border border-amber-700/45 hover:border-orange-400/70 p-6 sm:p-8 shadow-[0_15px_45px_rgba(234,88,12,0.14)] hover:shadow-[0_22px_60px_rgba(249,115,22,0.28)]',
    topBeamClass: 'h-[1.5px] bg-gradient-to-r from-transparent via-orange-400/65 to-transparent',
    badgeClass:
      'bg-orange-500/12 border border-orange-400/30 text-orange-300',
    lottieStageClass:
      'bg-gradient-to-b from-orange-400/[0.1] via-amber-700/[0.04] to-transparent border border-orange-400/25 shadow-[inset_0_0_24px_rgba(251,146,60,0.1),0_0_30px_rgba(234,88,12,0.2)]',
    lottieAuraClass:
      'bg-[radial-gradient(circle,rgba(251,146,60,0.34)_0%,rgba(217,119,6,0.14)_50%,transparent_72%)]',
    lottieSizeClass: 'w-28 h-28 sm:w-36 sm:h-36',
    titleClass:
      'text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-amber-400 tracking-wider uppercase mb-1 font-display',
    amountClass:
      'text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-amber-500 font-mono tracking-tight drop-shadow-[0_2px_18px_rgba(249,115,22,0.35)]',
    subtitleClass: 'text-[11px] text-orange-300/85 font-medium tracking-wide',
    dividerClass: 'border-amber-800/45',
    checkWrapClass: 'bg-orange-500/15 border border-orange-500/35',
    checkIconClass: 'w-3.5 h-3.5 text-orange-400',
    bottomLineClass: 'h-1 bg-gradient-to-r from-transparent via-orange-500/60 to-transparent',
    perks: [
      { bold: '2nd Runner-Up Trophy', text: ' + Official Bronze Medals' },
      { bold: 'Expert Panel Project Feedback', text: ' & Evaluation Debrief' },
      { text: 'Curated Executive Swag Box + Individual Certificates' },
    ],
  },
];

const TROPHY_PALETTES = {
  gold: {
    primary: '#FBBF24',
    highlight: '#FEF08A',
    shadow: '#B45309',
    glow: 'rgba(251, 191, 36, 0.55)',
    ring: 'rgba(253, 224, 71, 0.45)',
    rank: '1',
  },
  silver: {
    primary: '#CBD5E1',
    highlight: '#F8FAFC',
    shadow: '#64748B',
    glow: 'rgba(226, 232, 240, 0.45)',
    ring: 'rgba(203, 213, 225, 0.4)',
    rank: '2',
  },
  bronze: {
    primary: '#FB923C',
    highlight: '#FED7AA',
    shadow: '#9A3412',
    glow: 'rgba(251, 146, 60, 0.45)',
    ring: 'rgba(253, 186, 116, 0.4)',
    rank: '3',
  },
} as const;

const AnimatedTrophyFallback: React.FC<{
  tierId: 'silver' | 'gold' | 'bronze';
  prefersReducedMotion: boolean;
}> = ({ tierId, prefersReducedMotion }) => {
  const palette = TROPHY_PALETTES[tierId];
  const gradId = `trophyGrad-${tierId}`;
  const cupRimId = `trophyRim-${tierId}`;

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Rotating orbital ring */}
      <div
        className={`absolute inset-2 rounded-full border border-dashed ${
          prefersReducedMotion ? '' : 'animate-[spin_14s_linear_infinite]'
        }`}
        style={{ borderColor: palette.ring }}
      />
      {/* Floating metallic trophy vector */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { y: [-3, 3, -3], scale: [1, 1.03, 1] }
        }
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative w-3/4 h-3/4 flex items-center justify-center"
        style={{ filter: `drop-shadow(0 0 18px ${palette.glow})` }}
      >
        <svg viewBox="0 0 120 120" className="w-full h-full" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="25" y1="18" x2="95" y2="105" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={palette.highlight} />
              <stop offset="48%" stopColor={palette.primary} />
              <stop offset="100%" stopColor={palette.shadow} />
            </linearGradient>
            <linearGradient id={cupRimId} x1="30" y1="22" x2="90" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={palette.highlight} />
              <stop offset="100%" stopColor={palette.primary} />
            </linearGradient>
          </defs>

          {/* Trophy Handles */}
          <path
            d="M34 32H22C18 32 16 36 17 42C19 52 26 58 36 59"
            stroke={`url(#${gradId})`}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M86 32H98C102 32 104 36 103 42C101 52 94 58 84 59"
            stroke={`url(#${gradId})`}
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* Cup Body */}
          <path
            d="M34 24H86V47C86 64 74.5 76 60 76C45.5 76 34 64 34 47V24Z"
            fill={`url(#${gradId})`}
          />
          <rect x="31" y="21" width="58" height="6" rx="3" fill={`url(#${cupRimId})`} />

          {/* Stem & Pedestal */}
          <rect x="55" y="75" width="10" height="14" rx="2" fill={`url(#${gradId})`} />
          <path d="M41 89H79L84 99H36L41 89Z" fill={`url(#${gradId})`} />
          <rect x="33" y="99" width="54" height="7" rx="3.5" fill={`url(#${cupRimId})`} />

          {/* Rank Badge */}
          <circle cx="60" cy="48" r="12" fill="#061122" fillOpacity="0.45" stroke={palette.highlight} strokeWidth="1.5" />
          <text
            x="60"
            y="53"
            textAnchor="middle"
            fill={palette.highlight}
            fontSize="14"
            fontWeight="900"
            fontFamily="monospace"
          >
            {palette.rank}
          </text>
        </svg>
      </motion.div>
    </div>
  );
};

const PrizeCard: React.FC<{
  tier: PrizeTierConfig;
  prefersReducedMotion: boolean;
  onChampionClick: () => void;
}> = ({ tier, prefersReducedMotion, onChampionClick }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [shouldMountLottie, setShouldMountLottie] = useState(false);
  const [lottieReady, setLottieReady] = useState(false);
  const [lottieFailed, setLottieFailed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const resolvedSrc = resolveLottieAssetUrl(tier.lottieUrl);

  // Lazy-init DotLottie only when card nears viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el || shouldMountLottie || lottieFailed) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldMountLottie(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMountLottie(true);
          observer.disconnect();
        }
      },
      { rootMargin: '350px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMountLottie, lottieFailed]);

  // Safety timeout: keep animated trophy fallback if remote lottie.host stalls
  useEffect(() => {
    if (!shouldMountLottie || lottieReady || lottieFailed) return;
    const timer = window.setTimeout(() => {
      setLottieFailed(true);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [shouldMountLottie, lottieReady, lottieFailed]);

  const handleLottieReady = useCallback(() => {
    setLottieReady(true);
  }, []);

  const handleLottieError = useCallback(() => {
    setLottieFailed(true);
  }, []);

  return (
    <motion.div
      ref={stageRef}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: tier.initialY, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay: tier.delay, ease: EXPO_EASE }}
      whileHover={
        prefersReducedMotion
          ? undefined
          : { y: tier.isChampion ? -12 : -8, scale: tier.isChampion ? 1.03 : 1.02, transition: { duration: 0.25 } }
      }
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={tier.isChampion ? onChampionClick : undefined}
      className={`group relative flex flex-col rounded-3xl transition-colors duration-300 overflow-hidden backdrop-blur-md ${tier.orderClass} ${tier.cardClass}`}
    >
      {/* Top Metallic Reflection Beam */}
      <div className={`absolute top-0 left-0 right-0 ${tier.topBeamClass}`} />

      {/* Subtle Futuristic Corner Reticles on Champion */}
      {tier.isChampion && (
        <>
          <div className="pointer-events-none absolute top-3.5 left-3.5 w-3 h-3 border-t-2 border-l-2 border-amber-300/60 rounded-tl-sm" />
          <div className="pointer-events-none absolute top-3.5 right-3.5 w-3 h-3 border-t-2 border-r-2 border-amber-300/60 rounded-tr-sm" />
        </>
      )}

      {/* Place Tag */}
      <div className="flex justify-center mb-4">
        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-mono font-bold tracking-widest uppercase ${tier.badgeClass}`}
        >
          {tier.isChampion ? (
            <Crown className="w-3.5 h-3.5 text-amber-300 fill-amber-400" />
          ) : (
            <Star className="w-3 h-3 opacity-85" />
          )}
          <span>{tier.placeTag}</span>
          {tier.isChampion && <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
        </span>
      </div>

      {/* Animated Lottie Prize Stage */}
      <div className="flex flex-col items-center justify-center mb-5">
        <div
          className={`relative rounded-2xl p-3 sm:p-4 flex items-center justify-center overflow-hidden transition-transform duration-500 group-hover:scale-[1.06] ${tier.lottieStageClass}`}
        >
          {/* Ambient Metallic Radial Glow */}
          <div
            className={`pointer-events-none absolute inset-0 opacity-75 group-hover:opacity-100 transition-opacity duration-500 ${tier.lottieAuraClass}`}
          />
          <div className={`relative z-10 flex items-center justify-center ${tier.lottieSizeClass}`}>
            {!lottieReady && (
              <AnimatedTrophyFallback
                tierId={tier.id}
                prefersReducedMotion={prefersReducedMotion}
              />
            )}
            {shouldMountLottie && !lottieFailed && (
              <div
                className={`absolute inset-0 transition-opacity duration-300 ${
                  lottieReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <Suspense fallback={null}>
                  <PrizeLottiePlayer
                    src={resolvedSrc}
                    hovered={isHovered}
                    onReady={handleLottieReady}
                    onError={handleLottieError}
                  />
                </Suspense>
              </div>
            )}
          </div>
        </div>
        <span className="mt-2.5 text-[10px] font-mono font-bold tracking-[0.25em] uppercase text-white/55">
          {tier.medalLabel}
        </span>
      </div>

      {/* Title & Amount */}
      <div className="text-center mb-6">
        <h3 className={tier.titleClass}>{tier.title}</h3>
        <div className={tier.amountClass}>{tier.amount}</div>
        <span className={tier.subtitleClass}>{tier.subtitle}</span>
      </div>

      {/* Perks List */}
      <div className={`space-y-3 border-t pt-5 text-left flex-1 ${tier.dividerClass}`}>
        {tier.perks.map((perk, idx) => (
          <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
            <div className={`p-1 rounded-full flex-shrink-0 mt-0.5 ${tier.checkWrapClass}`}>
              <CheckCircle2 className={tier.checkIconClass} />
            </div>
            <span className="leading-snug">
              {perk.bold && (
                <strong className={tier.isChampion ? 'text-amber-200' : 'text-white'}>
                  {perk.bold}
                </strong>
              )}
              {perk.text}
            </span>
          </div>
        ))}
      </div>

      {/* Click to celebrate hint on Gold card */}
      {tier.isChampion && (
        <div className="mt-6 pt-3 border-t border-amber-500/20 text-center">
          <span className="text-[11px] text-amber-400/80 group-hover:text-amber-300 font-mono tracking-wider transition-colors inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            CLICK FOR CELEBRATION CONFETTI
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </span>
        </div>
      )}

      {/* Bottom Metallic Accent Line */}
      <div className={`w-full mt-6 ${tier.bottomLineClass}`} />
    </motion.div>
  );
};

export const Prizes: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const handleChampionClick = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#FCD34D', '#FBBF24', '#00D2FF', '#FFFFFF', '#38BDF8'],
        disableForReducedMotion: true,
      });
    } catch {
      // Graceful fallback if canvas is restricted
    }
  };

  return (
    <section
      id="prizes"
      className="relative py-14 sm:py-24 px-2.5 sm:px-6 max-w-[96%] xl:max-w-[1440px] mx-auto z-10 scroll-mt-20 overflow-hidden"
    >
      {/* Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[900px] h-[320px] sm:h-[450px] bg-gradient-to-r from-amber-500/5 via-cyan-500/10 to-blue-500/5 rounded-full blur-[110px] pointer-events-none" />

      {/* Header with Olympic Flare Reveal */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 22 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EXPO_EASE }}
        className="text-center mb-14 sm:mb-20"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500/15 via-cyan-500/15 to-blue-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold tracking-widest uppercase mb-4 shadow-[0_0_20px_rgba(245,158,11,0.25)]">
          <Crown className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>OLYMPIC OF INNOVATION</span>
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
        </div>
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight mb-4 font-display">
          ₹1,50,000+{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 drop-shadow-[0_0_30px_rgba(245,158,11,0.5)]">
            Prize Pool
          </span>
        </h2>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto font-normal px-2 leading-relaxed">
          Celebrate extraordinary engineering. Compete for massive cash awards, rolling champion trophies, corporate internship fast-tracks, and verified industry prestige.
        </p>
      </motion.div>

      {/* 3-Tier Metallic Podium Grid: Silver (Left) • Gold (Center Elevated) • Bronze (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch md:items-end max-w-[1360px] mx-auto mb-12 pt-6">
        {PRIZE_TIERS.map((tier) => (
          <PrizeCard
            key={tier.id}
            tier={tier}
            prefersReducedMotion={prefersReducedMotion}
            onChampionClick={handleChampionClick}
          />
        ))}
      </div>
    </section>
  );
};
export default Prizes;
