import React, { Suspense, lazy, useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const PrizeLottiePlayer = lazy(() => import('./PrizeLottieStage'));

const LOTTIE_TROPHY_URL =
  'https://lottie.host/0090f0c4-3f04-43c8-8919-5e320c46276d/11hwlslAgd.lottie';

interface GoldLaurelBranchProps {
  side: 'left' | 'right';
  className?: string;
}

const GoldLaurelBranch: React.FC<GoldLaurelBranchProps> = ({ side, className }) => {
  const uid = useId().replace(/:/g, '');
  const goldGrad = `dx-laurel-${uid}`;
  const isRight = side === 'right';

  return (
    <svg
      viewBox="0 0 96 164"
      fill="none"
      aria-hidden="true"
      className={`select-none pointer-events-none drop-shadow-[0_0_16px_rgba(250,204,21,0.45)] ${
        isRight ? '-scale-x-100' : ''
      } ${className || ''}`}
    >
      <defs>
        <linearGradient id={goldGrad} x1="14" y1="10" x2="78" y2="152" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#A16207" />
        </linearGradient>
      </defs>

      <path
        d="M74 148 C 36 114, 28 58, 56 14"
        stroke={`url(#${goldGrad})`}
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {[
        'M54 16 C 40 14, 38 24, 48 28 C 53 25, 56 20, 54 16 Z',
        'M44 33 C 29 32, 28 43, 39 47 C 44 43, 47 37, 44 33 Z',
        'M37 52 C 22 53, 22 64, 34 67 C 39 63, 41 56, 37 52 Z',
        'M35 72 C 20 75, 21 86, 34 88 C 38 83, 39 76, 35 72 Z',
        'M38 92 C 24 98, 28 109, 40 107 C 43 102, 42 96, 38 92 Z',
        'M47 112 C 35 120, 40 130, 52 126 C 53 121, 51 115, 47 112 Z',
        'M54 32 C 66 29, 68 38, 58 43 C 53 40, 52 35, 54 32 Z',
        'M47 50 C 60 47, 62 57, 52 61 C 46 59, 45 53, 47 50 Z',
        'M45 70 C 58 68, 59 77, 49 81 C 44 79, 43 73, 45 70 Z',
        'M48 90 C 60 89, 61 98, 51 101 C 46 98, 45 93, 48 90 Z',
        'M55 109 C 67 110, 67 120, 57 122 C 53 119, 53 113, 55 109 Z',
      ].map((d, idx) => (
        <path key={idx} d={d} fill={`url(#${goldGrad})`} />
      ))}
    </svg>
  );
};

/**
 * Graceful fallback trophy rendered only while the DotLottie asset loads or if it fails.
 */
const TrophyFallbackSvg: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const cupBodyGrad = `dx-pt-cup-${uid}`;
  const cupRimGrad = `dx-pt-rim-${uid}`;
  const starGrad = `dx-pt-star-${uid}`;

  return (
    <svg viewBox="0 0 190 140" fill="none" aria-hidden="true" className="w-[82%] h-[82%]">
      <defs>
        <linearGradient id={cupBodyGrad} x1="48" y1="14" x2="142" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="35%" stopColor="#FACC15" />
          <stop offset="75%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={cupRimGrad} x1="46" y1="12" x2="144" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#FFFBEB" />
          <stop offset="100%" stopColor="#FACC15" />
        </linearGradient>
        <linearGradient id={starGrad} x1="80" y1="34" x2="110" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="60%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      <path
        d="M57 24 H42 C 32 24, 31 34, 34 44 C 39 58, 49 66, 62 68"
        stroke={`url(#${cupRimGrad})`}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M133 24 H148 C 158 24, 159 34, 156 44 C 151 58, 141 66, 128 68"
        stroke={`url(#${cupRimGrad})`}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M56 17 H134 V52 C 134 78, 117 95, 95 95 C 73 95, 56 78, 56 52 V17 Z"
        fill={`url(#${cupBodyGrad})`}
        stroke="#FEF08A"
        strokeOpacity="0.8"
        strokeWidth="1.4"
      />
      <rect x="52" y="12" width="86" height="7.5" rx="3.75" fill={`url(#${cupRimGrad})`} />
      <rect x="88" y="94" width="14" height="17" rx="2.5" fill={`url(#${cupBodyGrad})`} />
      <path
        d="M70 111 H120 L129 128 H61 L70 111 Z"
        fill={`url(#${cupBodyGrad})`}
        stroke="#FEF08A"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      <path
        d="M95 36 L99.4 44.8 L109 46.2 L102 53 L103.6 62.5 L95 58 L86.4 62.5 L88 53 L81 46.2 L90.6 44.8 Z"
        fill={`url(#${starGrad})`}
        stroke="#FFFBEB"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface PrizeTrophyStageProps {
  prefersReducedMotion: boolean;
}

/**
 * Independent trophy assembly rendering the continuous looping DotLottie trophy
 * animation at the top-center above the ₹1,00,000 plaque, framed by a cyan-blue
 * energy halo, soft golden illumination, and symmetrical golden laurel branches.
 */
export const PrizeTrophyStage: React.FC<PrizeTrophyStageProps> = ({
  prefersReducedMotion,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [shouldMountLottie, setShouldMountLottie] = useState(false);
  const [lottieReady, setLottieReady] = useState(false);
  const [lottieFailed, setLottieFailed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Lazy-mount DotLottie player when Prize Pool stage enters or approaches viewport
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

  // Graceful fallback timeout if remote .lottie host fails to respond
  useEffect(() => {
    if (!shouldMountLottie || lottieReady || lottieFailed) return;
    const timer = window.setTimeout(() => {
      setLottieFailed(true);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [shouldMountLottie, lottieReady, lottieFailed]);

  const handleLottieReady = useCallback(() => {
    setLottieReady(true);
  }, []);

  const handleLottieError = useCallback(() => {
    setLottieFailed(true);
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative w-full flex flex-col items-center -mb-3 sm:-mb-5 select-none"
    >
      {/* Subtle Cyan-Blue Circular Energy Halo Behind the Trophy */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { scale: [0.98, 1.02, 0.98], opacity: [0.75, 1, 0.75] }
        }
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-5 sm:top-4 w-[270px] h-[270px] sm:w-[390px] sm:h-[390px] lg:w-[445px] lg:h-[445px] rounded-full border-2 border-[#00D9FF]/80 shadow-[0_0_38px_rgba(0,217,255,0.5),inset_0_0_28px_rgba(8,123,255,0.22)]"
        style={{
          maskImage: 'linear-gradient(to bottom, black 0%, black 46%, transparent 62%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 46%, transparent 62%)',
        }}
      />

      {/* Slow Rotating Subtle Dashed Orbital Ring */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute top-8 sm:top-7 w-[238px] h-[238px] sm:w-[346px] sm:h-[346px] lg:w-[394px] lg:h-[394px] rounded-full border border-dashed border-[#00D9FF]/30"
          style={{
            maskImage: 'linear-gradient(to bottom, black 0%, black 42%, transparent 58%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 42%, transparent 58%)',
          }}
        />
      )}

      {/* Symmetrical Golden Laurel Branches Flanking the Trophy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-11 sm:top-10 flex items-center justify-between w-[290px] sm:w-[450px] lg:w-[515px] z-10"
      >
        <GoldLaurelBranch side="left" className="w-12 h-24 sm:w-20 sm:h-36 lg:w-24 lg:h-40" />
        <GoldLaurelBranch side="right" className="w-12 h-24 sm:w-20 sm:h-36 lg:w-24 lg:h-40" />
      </div>

      {/* Floating DotLottie Trophy Container */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative z-20 w-32 h-32 sm:w-44 sm:h-44 lg:w-48 lg:h-48 flex items-center justify-center"
      >
        {/* Soft Cyan-Blue Halo Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 rounded-full blur-2xl opacity-80"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(0, 217, 255, 0.28) 0%, rgba(8, 123, 255, 0.2) 48%, transparent 76%)',
          }}
        />

        {/* Soft Golden Illumination Around the Trophy */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-full blur-xl opacity-90"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(254, 240, 138, 0.36) 0%, rgba(250, 204, 21, 0.22) 44%, transparent 72%)',
          }}
        />

        {/* Fallback SVG shown only until Lottie loads or on load error */}
        {(!lottieReady || lottieFailed) && (
          <div className="relative z-10 w-full h-full flex items-center justify-center">
            <TrophyFallbackSvg />
          </div>
        )}

        {/* Transparent Continuous-Looping DotLottie Player (no filters altering colors) */}
        {shouldMountLottie && !lottieFailed && (
          <div
            className={`absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-300 ${
              lottieReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <Suspense fallback={null}>
              <PrizeLottiePlayer
                src={LOTTIE_TROPHY_URL}
                hovered={isHovered}
                onReady={handleLottieReady}
                onError={handleLottieError}
              />
            </Suspense>
          </div>
        )}
      </motion.div>
    </div>
  );
};
