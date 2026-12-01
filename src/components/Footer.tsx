import React from 'react';
import { Mail, MapPin, ExternalLink } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const Footer: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <motion.footer
      id="contact"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, ease: EXPO_EASE }}
      className="relative w-full z-10 border-t border-cyan-500/15 bg-[#020617] text-white scroll-mt-20 overflow-x-clip"
    >
      <div className="max-w-[96%] xl:max-w-[1440px] mx-auto px-2.5 sm:px-6 pt-14 pb-8">
        {/* Main Content Grid with Staggered Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Column 1: Club Info & Socials (Emerging from Left) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.1, ease: EXPO_EASE }}
            className="md:col-span-4 lg:col-span-4 space-y-3 text-left"
          >
            <h3 className="text-lg sm:text-xl font-bold tracking-wide text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.4)]">
              DATA SCIENCE CLUB
            </h3>
            <p className="text-sm sm:text-base font-bold text-white tracking-wide">
              Learn, Build, Analyze, Innovate
            </p>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
              Empowering students at Panimalar Engineering College with data-driven skills for the future of technology.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-8 h-8 rounded-full bg-[#071322] border border-cyan-500/30 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:border-cyan-400 hover:bg-cyan-500/10 transition-all duration-200"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-[#071322] border border-cyan-500/30 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:border-cyan-400 hover:bg-cyan-500/10 transition-all duration-200"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              <a
                href="mailto:pecdatascienceclub@gmail.com"
                aria-label="Email"
                className="w-8 h-8 rounded-full bg-[#071322] border border-cyan-500/30 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:border-cyan-400 hover:bg-cyan-500/10 transition-all duration-200"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>

          {/* Column 2: Venue Location & Embedded Map (Emerging Center with Subtle Zoom) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.2, ease: EXPO_EASE }}
            className="md:col-span-5 lg:col-span-5 space-y-2.5 text-left"
          >
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>Venue Location</span>
            </h4>
            <div className="space-y-0.5 text-xs sm:text-sm text-slate-300 font-normal leading-relaxed">
              <p className="font-semibold text-white">
                Panimalar Engineering College
              </p>
              <p className="text-cyan-400 text-xs font-medium">
                Dept. of Artificial Intelligence &amp; Data Science
              </p>
              <p className="text-slate-400 text-xs">
                Bangalore Trunk Road, Nazarethpet, Poonamallee, Chennai – 600123.
              </p>
            </div>

            {/* Embedded Google Map */}
            <div className="relative w-full h-36 sm:h-44 rounded-xl overflow-hidden border border-cyan-500/30 shadow-lg bg-black/80 group mt-2">
              <iframe
                title="Panimalar Engineering College Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.726667954575!2d80.0754854758778!3d13.053073013141388!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5261bf39547d2b%3A0xc480f2d4e84b25fb!2sPanimalar%20Engineering%20College!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) contrast(95%)' }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full opacity-85 group-hover:opacity-100 transition-opacity duration-300"
              />
              <a
                href="https://maps.google.com/?q=Panimalar+Engineering+College,+Poonamallee,+Chennai+-+600123"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 right-2 px-2.5 py-1 rounded-md bg-black/85 hover:bg-cyan-500 hover:text-black border border-cyan-500/40 text-[10px] font-mono font-bold text-cyan-300 flex items-center gap-1 backdrop-blur-md transition-all shadow-md"
              >
                <span>Google Maps</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          </motion.div>

          {/* Column 3: Quick Links (Emerging from Right) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.3, ease: EXPO_EASE }}
            className="md:col-span-3 lg:col-span-3 text-left"
          >
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              QUICK LINKS
            </h4>
            <div className="flex gap-8 sm:gap-10">
              <ul className="space-y-2.5 text-sm text-slate-400 font-normal">
                <li>
                  <a href="#" className="hover:text-cyan-400 transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-cyan-400 transition-colors">
                    About
                  </a>
                </li>
                <li>
                  <a href="#timeline" className="hover:text-cyan-400 transition-colors">
                    Timeline
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="hover:text-cyan-400 transition-colors">
                    Gallery
                  </a>
                </li>
              </ul>

              <ul className="space-y-2.5 text-sm text-slate-400 font-normal">
                <li>
                  <a href="#sponsors" className="hover:text-cyan-400 transition-colors">
                    Sponsors
                  </a>
                </li>
                <li>
                  <a href="#prizes" className="hover:text-cyan-400 transition-colors">
                    Prizes
                  </a>
                </li>
                <li>
                  <a href="#team" className="hover:text-cyan-400 transition-colors">
                    Team
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-cyan-400 transition-colors">
                    FAQ
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-cyan-400 transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Bottom Horizontal Divider */}
        <div className="border-t border-cyan-900/30 mt-12 pt-6">
          <p className="text-center text-xs sm:text-sm text-slate-500 font-normal">
            © 2026 Data Science Club, Panimalar Engineering College. All rights reserved.
          </p>
        </div>
      </div>
    </motion.footer>
  );
};
