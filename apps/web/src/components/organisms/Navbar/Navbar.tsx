import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useSiteData, resolveRegistrationUrl } from '@/app/providers/SiteDataProvider';

interface NavbarProps {
  onSecretAdminTrigger?: () => void;
}

const NAV_LINKS = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'gallery', label: 'Gallery', href: '#gallery' },
  { id: 'sponsors', label: 'Sponsors', href: '#sponsors' },
  { id: 'prizes', label: 'Prize', href: '#prizes' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;

export const Navbar: React.FC<NavbarProps> = () => {
  const { siteData } = useSiteData();
  const registrationUrl = resolveRegistrationUrl(
    siteData.countdown.registrationUrl || siteData.registrationUrl
  );

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const updateActiveSection = useCallback(() => {
    const scrollY = window.scrollY;
    setScrolled(scrollY > 20);

    // Highlight Contact when scrolled to the bottom of the page
    const scrollBottom = window.innerHeight + scrollY;
    const docHeight = document.documentElement.scrollHeight;
    if (docHeight > 0 && scrollBottom >= docHeight - 60) {
      setActiveSection('contact');
      return;
    }

    const triggerOffset = scrollY + 160;
    let current = '';

    for (const item of NAV_LINKS) {
      const el = document.getElementById(item.id);
      if (el) {
        const top = el.getBoundingClientRect().top + scrollY;
        if (triggerOffset >= top) {
          current = item.id;
        }
      }
    }

    setActiveSection(current);
  }, []);

  useEffect(() => {
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveSection();
          ticking = false;
        });
        ticking = true;
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [updateActiveSection]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, id?: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      if (href === '#home' || href === '#') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveSection('');
      } else {
        const targetId = href.substring(1);
        const elem = document.getElementById(targetId);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.history.pushState(null, '', href);
          if (id) setActiveSection(id);
        }
      }
    }
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#020617]/88 backdrop-blur-xl border-b border-cyan-500/25 py-2.5 sm:py-3 shadow-[0_10px_35px_rgba(0,0,0,0.75)]'
          : 'bg-gradient-to-b from-[#020617]/85 via-[#020617]/40 to-transparent py-3 sm:py-4'
      }`}
    >
      <div className="w-full max-w-[1520px] mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Panimalar Engineering College Official Logo */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, '#home')}
          className="flex items-center group flex-shrink min-w-0"
        >
          <img
            src="/assets/images/branding/panimalar-college-logo.png"
            alt="Panimalar Engineering College - An Autonomous Institution"
            className="h-9 min-[380px]:h-10 sm:h-12 md:h-14 w-auto max-w-[125px] min-[380px]:max-w-[155px] sm:max-w-[220px] md:max-w-[250px] object-contain group-hover:scale-[1.03] transition-transform duration-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
          />
        </a>

        {/* Center: Clean & Minimal Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1 lg:gap-2 px-2 py-1.5 rounded-full bg-[#061326]/70 border border-cyan-400/20 backdrop-blur-md shadow-[0_0_25px_rgba(0,210,255,0.08)]"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href, item.id)}
                className={`relative px-4 lg:px-5 py-1.5 rounded-full text-xs lg:text-sm font-semibold tracking-wide transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-cyan-300'
                    : 'text-white/80 hover:text-cyan-300'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-cyan-500/15 border border-cyan-400/45 shadow-[0_0_16px_rgba(0,210,255,0.28)] -z-10"
                  />
                )}
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Top-Right Corner: Mobile Menu Toggle + Registration Open CTA + Data Science Club Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          {/* Mobile Hamburger Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden text-white/85 hover:text-cyan-300 w-8 h-8 flex items-center justify-center rounded-xl bg-white/5 border border-cyan-400/20 hover:border-cyan-400/50 transition-colors cursor-pointer"
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Registration Open Button */}
          <a
            href={registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shimmer group relative inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 min-[380px]:px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[10px] min-[380px]:text-[11px] sm:text-sm font-extrabold tracking-wide text-[#020617] bg-gradient-to-r from-[#22e8ff] via-[#00c4ff] to-[#2563eb] border border-cyan-200/60 shadow-[0_0_24px_rgba(0,210,255,0.5)] hover:shadow-[0_0_36px_rgba(0,210,255,0.85)] hover:scale-[1.04] active:scale-95 transition-all duration-300 whitespace-nowrap cursor-pointer"
          >
            <span>Registration Open</span>
            <ArrowUpRight className="w-3 h-3 sm:w-4 sm:h-4 text-[#020617] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform flex-shrink-0" />
          </a>

          {/* Top-Right Data Science Club Logo */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home')}
            title="Data Science Club — Dept. of AI & DS"
            className="relative flex items-center justify-center w-8 h-8 min-[380px]:w-9 min-[380px]:h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full overflow-hidden border border-cyan-400/55 shadow-[0_0_18px_rgba(0,210,255,0.4)] hover:scale-105 hover:border-cyan-300 transition-all duration-200 flex-shrink-0"
          >
            <img
              src="/assets/images/branding/ds-club-official-logo.png"
              alt="Data Science Club Logo"
              className="w-full h-full object-cover rounded-full"
            />
          </a>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-[#020617]/95 backdrop-blur-xl border-b border-cyan-500/25 px-4 sm:px-6 py-4 space-y-2 max-h-[calc(100vh-4.5rem)] overflow-y-auto"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href, item.id)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(0,210,255,0.2)]'
                      : 'text-white/80 hover:text-cyan-300 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00D2FF]" />
                  )}
                </a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
