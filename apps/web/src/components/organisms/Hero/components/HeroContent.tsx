import React from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useSiteData, resolveRegistrationUrl } from '@/app/providers/SiteDataProvider';

export const HeroContent: React.FC = () => {
  const { siteData } = useSiteData();
  const registrationUrl = resolveRegistrationUrl(
    siteData.countdown.registrationUrl || siteData.registrationUrl
  );

  const handleScrollExplore = () => {
    const target = document.getElementById('countdown') || document.getElementById('about');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="relative z-20 flex flex-col items-center justify-center w-full max-w-4xl mx-auto px-3 sm:px-6 text-center">
        {/* 1. Small Editorial Label */}
        <div className="hero-presents opacity-0 mb-3.5 sm:mb-4">
          <span className="text-[10px] sm:text-[11px] font-mono font-semibold tracking-[0.36em] uppercase text-[#A5E9FF]/85">
            WE PROUDLY PRESENTS
          </span>
        </div>

        {/* 2. Large Original DataXscape 2.0 Logo */}
        <div className="hero-logo-wrap opacity-0 relative mb-5 sm:mb-6 group max-w-full">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 sm:-inset-8 bg-[radial-gradient(ellipse_at_center,rgba(0,223,255,0.22)_0%,rgba(8,107,255,0.14)_45%,transparent_72%)] rounded-full blur-2xl opacity-80 group-hover:opacity-100 transition-opacity duration-500"
          />
          <img
            src="/assets/images/branding/dataxscape-2.0-logo.png"
            alt="DATAXSCAPE 2.0 Official Logo"
            width={1024}
            height={341}
            className="relative w-full max-w-[90vw] sm:max-w-xl md:max-w-2xl lg:max-w-[740px] aspect-[3/1] h-auto object-contain mx-auto drop-shadow-[0_0_24px_rgba(0,223,255,0.38)] transition-transform duration-500 group-hover:scale-[1.015]"
          />
        </div>

        {/* 3. Collaboration Branding */}
        <div className="relative w-full max-w-xl mx-auto mb-5 sm:mb-6 flex flex-col items-center">
          <div className="hero-collab-label opacity-0 flex items-center justify-center gap-3 sm:gap-5 mb-3 w-full">
            <span className="flex-1 max-w-[90px] sm:max-w-[140px] h-px bg-gradient-to-r from-transparent via-[#00DFFF]/60 to-[#00DFFF]/80" />
            <span className="text-[10px] sm:text-xs font-mono font-semibold tracking-[0.28em] uppercase text-[#A5E9FF]/90 whitespace-nowrap">
              IN COLLABORATION WITH
            </span>
            <span className="flex-1 max-w-[90px] sm:max-w-[140px] h-px bg-gradient-to-l from-transparent via-[#00DFFF]/60 to-[#00DFFF]/80" />
          </div>

          <div className="hero-collab-logo opacity-0 inline-flex items-center justify-center px-7 sm:px-9 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-[#F5F8FF]/95 via-[#EBF6FF]/95 to-[#E0F7FF]/95 border border-[#00DFFF]/75 shadow-[0_0_24px_rgba(0,223,255,0.3)] hover:shadow-[0_0_34px_rgba(0,223,255,0.5)] transition-all duration-300">
            <img
              src="/assets/images/branding/hexaware-official-logo.png"
              alt="Hexaware Technologies"
              className="h-4 sm:h-6 w-auto object-contain"
            />
          </div>
        </div>

        {/* 4. Department Heading (Staggered Reveal Lines) */}
        <h1 className="text-xs sm:text-base md:text-lg font-extrabold tracking-[0.22em] uppercase text-[#F5F8FF] mb-2.5 font-display px-2 max-w-xl mx-auto leading-snug">
          <span className="hero-dept-line opacity-0 block">
            Department of Artificial Intelligence
          </span>
          <span className="hero-dept-line opacity-0 block text-[#A5E9FF]">
            and Data Science
          </span>
        </h1>

        {/* 5. Tagline */}
        <p className="hero-tagline opacity-0 text-xs sm:text-sm md:text-base text-[#F5F8FF]/75 max-w-xl mx-auto font-light leading-relaxed mb-6 sm:mb-7 px-3">
          Unlocking possibilities through innovation, collaboration, and the power of data.
        </p>

        {/* 6. Primary CTA Button */}
        <div className="hero-cta-group opacity-0 flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <a
            href={registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 rounded-full text-xs sm:text-sm font-extrabold tracking-wider uppercase text-[#030817] bg-gradient-to-r from-[#00DFFF] via-[#38BDF8] to-[#086BFF] border border-[#A5E9FF]/60 shadow-[0_0_24px_rgba(0,223,255,0.38)] hover:shadow-[0_0_34px_rgba(0,223,255,0.65)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
          >
            <span>Register Now</span>
            <ArrowUpRight className="w-4 h-4 text-[#030817] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </div>

        {/* 7. Subtle Scroll Indicator */}
        <button
          type="button"
          onClick={handleScrollExplore}
          aria-label="Scroll to countdown and event details"
          className="hero-scroll-cue opacity-0 inline-flex flex-col items-center gap-1.5 text-[#A5E9FF]/65 hover:text-[#00DFFF] transition-colors cursor-pointer group"
        >
          <span className="text-[9px] sm:text-[10px] font-mono tracking-[0.28em] uppercase">
            Scroll to Explore
          </span>
          <span className="w-px h-4 bg-gradient-to-b from-[#00DFFF]/70 to-transparent group-hover:h-5 transition-all duration-300" />
          <ChevronDown className="w-3.5 h-3.5 text-[#00DFFF]/80" />
        </button>
    </div>
  );
};
