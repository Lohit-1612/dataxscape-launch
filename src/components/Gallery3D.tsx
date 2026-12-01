import React, { useState, useEffect } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const Gallery3D: React.FC = () => {
  const { siteData } = useSiteData();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const photos = siteData.gallery;
  const intervalSeconds = siteData.galleryIntervalSeconds ?? 4;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Touch swipe support for mobile
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const safeIndex = photos.length > 0 ? activeIndex % photos.length : 0;
  const activePhoto = photos[safeIndex];

  const nextSlide = () => {
    if (photos.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % photos.length);
  };

  const prevSlide = () => {
    if (photos.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 40) nextSlide();
    else if (distance < -40) prevSlide();
    setTouchStart(null);
    setTouchEnd(null);
  };

  // Auto-advance timer
  useEffect(() => {
    if (photos.length <= 1 || isPaused || lightboxOpen) return;
    const ms = Math.max(800, intervalSeconds * 1000);
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % photos.length);
    }, ms);
    return () => clearInterval(timer);
  }, [photos.length, intervalSeconds, isPaused, lightboxOpen]);

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowRight') nextSlide();
      else if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, photos.length]);

  if (photos.length === 0 || !activePhoto) return null;

  return (
    <section
      id="gallery"
      className="relative py-16 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10 scroll-mt-20 overflow-x-clip"
    >
      {/* Ambient Cyan Backdrop Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[700px] h-[260px] sm:h-[380px] bg-cyan-500/10 rounded-full blur-[110px] pointer-events-none -z-10" />

      {/* Section Header */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: EXPO_EASE }}
        className="text-center mb-10 sm:mb-14"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-widest uppercase mb-3 shadow-[0_0_15px_rgba(0,210,255,0.2)]">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>VISUAL ARCHIVES</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-3 font-display">
          Hall of{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">
            Innovation
          </span>
        </h2>
        <p className="text-sm sm:text-base text-white/70 max-w-xl mx-auto font-normal">
          Relive unforgettable breakthroughs, teamwork, and celebrations from past hackathons.
        </p>
      </motion.div>

      {/* Main Spotlight Stage */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 24 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EXPO_EASE }}
        className="max-w-4xl mx-auto"
      >
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative group rounded-2xl sm:rounded-3xl overflow-hidden border border-cyan-400/35 bg-[#050e1d]/90 shadow-[0_20px_70px_rgba(0,210,255,0.18)] backdrop-blur-xl"
        >
          {/* Image Viewport */}
          <div
            onClick={() => setLightboxOpen(true)}
            className="relative w-full aspect-[16/10] sm:aspect-[16/9] bg-black/80 overflow-hidden cursor-zoom-in select-none"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activePhoto.id || safeIndex}
                src={activePhoto.url}
                alt={activePhoto.title || `DataXscape Gallery Photo ${safeIndex + 1}`}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.45, ease: EXPO_EASE }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>

            {/* Subtle Top/Bottom Vignette */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30" />

            {/* Optional Caption Overlay */}
            {activePhoto.title && activePhoto.title.trim().length > 0 && (
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-5 sm:right-5 z-20 pointer-events-none">
                <span className="inline-block max-w-full px-3.5 py-1.5 rounded-xl bg-[#020617]/75 backdrop-blur-md border border-white/10 text-white text-xs sm:text-sm font-semibold tracking-wide truncate">
                  {activePhoto.title}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Thumbnail Filmstrip Selector */}
        {photos.length > 1 && (
          <div className="mt-4 sm:mt-5 flex items-center justify-center gap-2 sm:gap-3 overflow-x-auto py-2 px-1 no-scrollbar">
            {photos.map((item, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={item.id || idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`relative flex-shrink-0 w-16 h-11 sm:w-20 sm:h-14 rounded-xl overflow-hidden transition-all duration-300 cursor-pointer border-2 ${
                    isCurrent
                      ? 'border-cyan-400 scale-105 shadow-[0_0_18px_rgba(0,210,255,0.55)] opacity-100'
                      : 'border-white/15 opacity-55 hover:opacity-90 hover:border-cyan-400/50'
                  }`}
                >
                  <img
                    src={item.url}
                    alt={item.title || `Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen gallery"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 p-2.5 rounded-full bg-white/10 hover:bg-cyan-400 hover:text-black text-white border border-white/20 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prevSlide();
                  }}
                  aria-label="Previous Photo"
                  className="absolute left-3 sm:left-6 z-20 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-cyan-400 hover:text-black text-white border border-white/20 transition cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    nextSlide();
                  }}
                  aria-label="Next Photo"
                  className="absolute right-3 sm:right-6 z-20 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-cyan-400 hover:text-black text-white border border-white/20 transition cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </>
            )}

            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full max-h-[85vh] flex flex-col items-center"
            >
              <img
                src={activePhoto.url}
                alt={activePhoto.title || `Gallery Photo ${safeIndex + 1}`}
                className="max-w-full max-h-[78vh] object-contain rounded-2xl border border-cyan-400/40 shadow-[0_0_50px_rgba(0,210,255,0.25)]"
              />
              {activePhoto.title && activePhoto.title.trim().length > 0 && (
                <p className="mt-3 text-sm sm:text-base font-semibold text-white/90 text-center">
                  {activePhoto.title}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
