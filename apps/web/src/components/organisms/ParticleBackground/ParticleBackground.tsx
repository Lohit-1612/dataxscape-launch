import React, { useRef, useEffect } from 'react';

export const ParticleBackground: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    video.muted = true;
    video.defaultMuted = true;

    const syncPlayback = () => {
      if (prefersReduced || document.hidden) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };

    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none [transform:translateZ(0)] [contain:strict] [backface-visibility:hidden]">
      {/* Pristine High-Performance Particle Video Background */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster="/assets/images/branding/bg-particles-poster.jpg"
        className="absolute inset-0 w-full h-full object-cover opacity-80 transition-opacity duration-1000 [transform:translateZ(0)] [backface-visibility:hidden]"
      >
        <source src="/assets/videos/bg-particles.mp4" type="video/mp4" />
      </video>

      {/* Atmospheric Vignette & Contrast Gradients for Maximum Legibility */}
      <div className="absolute inset-0 bg-[#020617]/35 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/85 via-transparent to-[#020617]/95 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#020617]/40 via-transparent to-[#020617]/40 pointer-events-none" />
    </div>
  );
};

export default ParticleBackground;
