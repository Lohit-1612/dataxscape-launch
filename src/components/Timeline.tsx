import React, { useEffect, useRef } from 'react';
import { Sparkles, Orbit, ArrowRight, Zap } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import RadialOrbitalTimeline from '@/components/ui/radial-orbital-timeline';
import { RADIAL_TIMELINE_DATA } from '../data/timelineData';
import { useSiteData } from '../context/SiteDataContext';

// Type declaration for Spline Web Component
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'spline-viewer': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          url?: string;
          'loading-anim-type'?: string;
          loading?: string;
          hint?: string;
        },
        HTMLElement
      >;
    }
  }
}

export const Timeline: React.FC = () => {
  const { siteData } = useSiteData();
  const registrationUrl = siteData.countdown.registrationUrl || siteData.registrationUrl || 'https://forms.google.com/';
  const prefersReducedMotion = Boolean(useReducedMotion());
  const viewerRef = useRef<HTMLElement | null>(null);

  // Dynamic fallback loader to ensure spline-viewer web component is always initialized
  useEffect(() => {
    if (!document.querySelector('script[src*="spline-viewer.js"]')) {
      const script = document.createElement('script');
      script.type = 'module';
      script.src = 'https://cdn.spline.design/@splinetool/viewer@2.0.223/build/spline-viewer.js';
      document.head.appendChild(script);
    }
  }, []);

  // Ensure 100% transparent canvas and remove scene background/logo
  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;

    let isConfigured = false;
    const configureTransparentSpline = () => {
      if (isConfigured) return;
      try {
        const shadow = el.shadowRoot;
        if (shadow) {
          // Remove Spline watermark logo badge
          const logo = shadow.querySelector('#logo, .logo, a[href*="spline"]');
          if (logo) {
            (logo as HTMLElement).style.setProperty('display', 'none', 'important');
            (logo as HTMLElement).style.setProperty('opacity', '0', 'important');
          }

          // Make internal canvas and container transparent and apply screen blend
          const canvas = shadow.querySelector('canvas');
          if (canvas) {
            canvas.style.setProperty('background', 'transparent', 'important');
            canvas.style.setProperty('background-color', 'transparent', 'important');
            canvas.style.setProperty('mix-blend-mode', 'screen', 'important');
          }

          const container = shadow.querySelector('#container');
          if (container) {
            (container as HTMLElement).style.setProperty('background', 'transparent', 'important');
            (container as HTMLElement).style.setProperty('background-color', 'transparent', 'important');
            (container as HTMLElement).style.setProperty('mix-blend-mode', 'screen', 'important');
          }

          // Inject custom shadow root styles to enforce pure transparency & kill black box
          if (!shadow.querySelector('#transparent-spline-style')) {
            const style = document.createElement('style');
            style.id = 'transparent-spline-style';
            style.textContent = `
              :host { background: transparent !important; background-color: transparent !important; mix-blend-mode: screen !important; }
              #logo, a { display: none !important; opacity: 0 !important; pointer-events: none !important; }
              #container, canvas { background: transparent !important; background-color: transparent !important; mix-blend-mode: screen !important; }
            `;
            shadow.appendChild(style);
          }
        }

        // Access internal Three.js application if available
        const app = (el as any)._app || (el as any).spline || (el as any).app;
        if (app) {
          const scene = app._scene || app.scene;
          if (scene) {
            scene.background = null;
            scene.fog = null;
            try {
              Object.defineProperty(scene, 'background', {
                get: () => null,
                set: () => {},
                configurable: true,
              });
            } catch (e) {}
          }
          const renderer = app._renderer || app.renderer;
          if (renderer) {
            if (typeof renderer.setClearColor === 'function') {
              renderer.setClearColor(0x000000, 0);
            }
            if (typeof renderer.setClearAlpha === 'function') {
              renderer.setClearAlpha(0);
            }
            isConfigured = true;
          }
        }
      } catch (e) {
        // Silent catch for cross-origin or security isolation
      }
    };

    el.addEventListener('load', configureTransparentSpline);
    // Periodically check to catch async scene loads
    const interval = setInterval(() => {
      configureTransparentSpline();
      if (isConfigured) clearInterval(interval);
    }, 250);
    const timeout = setTimeout(() => clearInterval(interval), 4000);

    return () => {
      el.removeEventListener('load', configureTransparentSpline);
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <section id="timeline" className="relative py-16 sm:py-24 px-3 sm:px-6 lg:px-8 max-w-6xl xl:max-w-7xl mx-auto z-10 scroll-mt-20 overflow-visible">
      {/* Header */}
      <div className="text-center mb-6 sm:mb-10">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-widest uppercase mb-3 shadow-[0_0_15px_rgba(0,210,255,0.2)]"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>ROADMAP &amp; MILESTONES</span>
        </motion.div>

        <motion.h2
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-3 font-display"
        >
          Event <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">Timeline</span>
        </motion.h2>

        <motion.p
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-xs sm:text-sm md:text-base text-white/70 max-w-xl mx-auto font-normal leading-relaxed"
        >
          Interactive Orbital Roadmap — Click any phase node along the orbit to explore schedule details, and drag the 3D Sphere in the center.
        </motion.p>
      </div>

      {/* Radial Orbital Timeline Component with Central 3D Spline Sphere */}
      <div className="relative w-full bg-transparent overflow-visible">
        <RadialOrbitalTimeline
          timelineData={RADIAL_TIMELINE_DATA}
          centerElement={
            <div className="relative flex items-center justify-center">
              {/* Luminous Ambient Core Halo Bloom */}
              <div className="absolute w-48 h-48 sm:w-64 sm:h-64 lg:w-88 lg:h-88 rounded-full bg-gradient-to-tr from-fuchsia-500/35 via-pink-500/25 to-cyan-400/35 blur-3xl pointer-events-none -z-10 animate-pulse" />

              {/* Concentric Energy Pulse Rings */}
              <div className="absolute w-44 h-44 sm:w-60 sm:h-60 lg:w-80 lg:h-80 rounded-full border border-cyan-400/30 animate-ping opacity-40 pointer-events-none" />
              <div className="absolute w-52 h-52 sm:w-72 sm:h-72 lg:w-96 lg:h-96 rounded-full border border-pink-500/20 animate-pulse pointer-events-none" />

              {/* Prominent High-Visibility Central 3D Sphere */}
              <div
                className="relative w-52 h-52 sm:w-68 sm:h-68 md:w-80 md:h-80 lg:w-[400px] lg:h-[400px] xl:w-[460px] xl:h-[460px] flex items-center justify-center select-none [transform:translateZ(0)]"
                style={{
                  background: 'transparent',
                  backgroundColor: 'transparent',
                  mixBlendMode: 'screen',
                  WebkitMaskImage: 'radial-gradient(circle at center, black 65%, transparent 78%)',
                  maskImage: 'radial-gradient(circle at center, black 65%, transparent 78%)',
                }}
              >
                <spline-viewer
                  ref={viewerRef}
                  url="https://prod.spline.design/XdeHeOyq3eRDvjeP/scene.splinecode"
                  loading-anim-type="spinner-small-light"
                  style={{
                    display: 'block',
                    background: 'transparent',
                    backgroundColor: 'transparent',
                    mixBlendMode: 'screen',
                    width: '100%',
                    height: '100%',
                  }}
                />
              </div>
            </div>
          }
        />

        {/* Footer Interaction Guide */}
        <div className="mt-2 text-center pb-3">
          <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs text-cyan-400/80 font-mono">
            <Orbit className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
            Hover or click any orbit node to view details • Drag central Sphere to interact in 3D
          </span>
        </div>
      </div>

      {/* Bottom Roadmap Action Card */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.65 }}
        className="mt-10 sm:mt-14 relative rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-cyan-500/10 via-sky-500/15 to-blue-600/10 border border-cyan-400/40 text-center backdrop-blur-xl shadow-xl overflow-hidden"
      >
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-left">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 mb-2">
              <Zap className="w-3 h-3 text-cyan-400" />
              <span>CHALLENGE AWAITS</span>
            </div>
            <h4 className="text-lg sm:text-xl font-bold font-display text-white">
              Ready to Join DataXscape 2.0?
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 font-normal mt-1 max-w-xl">
              Registrations are currently open. Team submissions and domain selections are reviewed on a rolling basis.
            </p>
          </div>

          <a
            href={registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider text-black bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 transition-all duration-300 shadow-[0_0_25px_rgba(0,210,255,0.45)] hover:shadow-[0_0_35px_rgba(0,210,255,0.7)] hover:scale-105 active:scale-95 whitespace-nowrap cursor-pointer flex-shrink-0"
          >
            <span>Register Your Team</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </motion.div>
    </section>
  );
};
