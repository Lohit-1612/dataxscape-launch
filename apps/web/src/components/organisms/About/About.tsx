import React, { useState, useEffect } from 'react';
import { useSiteData } from '@/app/providers/SiteDataProvider';
import { ChevronLeft, ChevronRight, Clock, Trophy, Users, Award, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const About: React.FC = () => {
  const { siteData } = useSiteData();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const photos = siteData.aboutPhotos && siteData.aboutPhotos.length > 0
    ? siteData.aboutPhotos
    : ['/assets/images/about/about-team.jpg'];
  const intervalSeconds = siteData.aboutIntervalSeconds ?? 3.5;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Touch swipe support for mobile
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 40) {
      handleNext();
    } else if (distance < -40) {
      handlePrev();
    }
    setTouchStart(null);
    setTouchEnd(null);
  };

  // Continuous loop slideshow based on configured interval in seconds
  useEffect(() => {
    if (photos.length <= 1 || isHovered) return;

    const ms = Math.max(500, intervalSeconds * 1000);
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % photos.length);
    }, ms);

    return () => clearInterval(timer);
  }, [photos.length, isHovered, intervalSeconds]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % photos.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  return (
    <section id="about" className="relative py-16 sm:py-24 px-2.5 sm:px-6 max-w-[96%] xl:max-w-[1440px] mx-auto z-10 scroll-mt-20 overflow-x-clip">
      {/* Section Header */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: EXPO_EASE }}
        className="text-center mb-12 sm:mb-16"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-widest uppercase mb-3">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>ABOUT DATAXSCAPE 2K27</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-3 font-display">
          Where Data Meets <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">Innovation</span>
        </h2>
        <p className="text-sm sm:text-base text-white/70 max-w-2xl mx-auto font-normal">
          24 hours of non-stop adrenaline, cutting-edge analytics, and collaborative problem-solving.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
        {/* Left Column: Bento Grid Narrative & Metrics (Sliding in from Left) */}
        <div className="lg:col-span-5 space-y-5 sm:space-y-6 text-left">
          {/* Main Narrative Card */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -45 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EXPO_EASE }}
            className="bg-gradient-to-br from-[#0c182c]/95 via-[#081220]/95 to-[#040b17]/95 border border-cyan-500/25 hover:border-cyan-400/40 rounded-2xl p-6 sm:p-7 shadow-2xl transition-colors duration-300"
          >
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 font-display flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00D2FF]" />
              The Arena of Breakthroughs
            </h3>
            <p className="text-xs sm:text-sm md:text-base text-white/80 leading-relaxed font-normal">
              Organized by the Department of Artificial Intelligence and Data Science at Panimalar Engineering College, DataXscape 2k27 is South India's flagship 24-hour national Data Science hackathon. Teams from premier institutions compete to architect real-world AI, Machine Learning, and Big Data applications.
            </p>
          </motion.div>

          {/* 4 Luxury Metrics Grid (Staggered Pop-In) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {[
              { icon: Clock, value: '24 Hrs', label: 'Non-Stop' },
              { icon: Trophy, value: '₹1.5L+', label: 'Prize Pool' },
              { icon: Users, value: '500+', label: 'Innovators' },
              { icon: Award, value: 'National', label: 'Accredited' },
            ].map((metric, mIdx) => {
              const MetricIcon = metric.icon;
              return (
                <motion.div
                  key={metric.label}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.85, y: 18 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: 0.1 + mIdx * 0.08, ease: EXPO_EASE }}
                  whileHover={prefersReducedMotion ? undefined : { y: -4, transition: { duration: 0.2 } }}
                  className="bg-[#030d22]/90 border border-white/10 hover:border-cyan-400/40 rounded-xl p-3.5 sm:p-4 text-center transition-colors group cursor-default"
                >
                  <MetricIcon className="w-5 h-5 text-cyan-400 mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
                  <div className="text-lg sm:text-xl font-black text-white font-mono">{metric.value}</div>
                  <div className="text-[10px] sm:text-xs text-white/50 uppercase tracking-wider">{metric.label}</div>
                </motion.div>
              );
            })}
          </div>

          {/* Key Feature Highlights */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.35, ease: EXPO_EASE }}
            className="space-y-2.5"
          >
            {[
              'Direct mentorship and evaluation by industry senior engineers',
              'Complimentary food, refreshments, and on-campus stay provided',
              'Certificate of merit for all finalists and cash rewards for podium winners'
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3 text-xs sm:text-sm text-white/75 bg-white/[0.02] border border-white/5 rounded-lg px-3.5 py-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right Column: Premium Showcase Slideshow (Sliding in from Right with 3D Depth) */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 45, rotateY: -4 }}
          whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: EXPO_EASE }}
          className="lg:col-span-7 [perspective:1000px]"
        >
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="relative group rounded-2xl sm:rounded-3xl overflow-hidden border border-cyan-500/35 bg-[#081224]/95 shadow-[0_15px_45px_rgba(0,0,0,0.9)] p-1.5 sm:p-2.5"
          >
            {/* Ambient Corner Flare */}
            <div className="absolute -inset-1 bg-gradient-to-tr from-cyan-500/20 via-blue-500/10 to-transparent rounded-3xl blur-xl opacity-50 group-hover:opacity-80 transition-opacity duration-500 pointer-events-none" />

            {/* Slideshow Display Window */}
            <div
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-[480px] xl:h-[520px] rounded-xl sm:rounded-2xl overflow-hidden bg-[#030914] select-none"
            >
              {photos.map((photoUrl, idx) => (
                <div
                  key={idx}
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    idx === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <img
                    src={photoUrl}
                    alt={`DataXscape event showcase slide ${idx + 1}`}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full h-full object-cover object-center rounded-xl sm:rounded-2xl transform transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent pointer-events-none" />
                </div>
              ))}

              {/* Top Luxury Badge */}
              <div className="absolute top-3.5 left-3.5 z-20 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[10px] sm:text-xs font-mono font-semibold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping inline-block" />
                <span>GALLERY PREVIEW • {currentIndex + 1} / {photos.length}</span>
              </div>

              {/* Navigation Arrows */}
              {photos.length > 1 && (
                <>
                  <button
                    onClick={handlePrev}
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/70 hover:bg-cyan-500 hover:text-black text-white/90 transition-all border border-white/10 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 shadow-xl active:scale-90"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleNext}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/70 hover:bg-cyan-500 hover:text-black text-white/90 transition-all border border-white/10 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 shadow-xl active:scale-90"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Dot Indicators */}
                  <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
                    {photos.map((_, dotIdx) => (
                      <button
                        key={dotIdx}
                        onClick={() => setCurrentIndex(dotIdx)}
                        aria-label={`Go to slide ${dotIdx + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          dotIdx === currentIndex
                            ? 'w-6 bg-cyan-400 shadow-[0_0_8px_#00D2FF]'
                            : 'w-2 bg-white/40 hover:bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
