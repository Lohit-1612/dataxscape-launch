import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Users, Mail } from 'lucide-react';
import { TEAM_MEMBERS, TEAM_CATEGORIES, TeamCategory, TeamMember } from '../data/teamData';
import { useSiteData } from '../context/SiteDataContext';

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const CATEGORY_BADGE_STYLES: Record<string, string> = {
  CORE: 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300',
  TECH: 'bg-sky-500/15 border-sky-400/40 text-sky-300',
  DESIGN: 'bg-blue-500/15 border-blue-400/40 text-blue-300',
  OPERATIONS: 'bg-indigo-500/15 border-indigo-400/40 text-indigo-300',
};

const DEFAULT_BADGE_STYLE = 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300';

export const Team: React.FC = () => {
  const { siteData } = useSiteData();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeCategory, setActiveCategory] = useState<TeamCategory>('ALL');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const members =
    Array.isArray(siteData.teamMembers) && siteData.teamMembers.length > 0
      ? siteData.teamMembers
      : TEAM_MEMBERS;

  // Build filter tabs dynamically so any custom category written in Admin appears as a filter
  const categoryTabs = React.useMemo(() => {
    const knownLabels = new Map(TEAM_CATEGORIES.map((c) => [c.key.toUpperCase(), c.label]));
    const seen = new Map<string, string>();

    members.forEach((m) => {
      const raw = (m.category || 'CORE').trim();
      if (!raw) return;
      const upper = raw.toUpperCase();
      if (!seen.has(upper)) {
        seen.set(upper, knownLabels.get(upper) || raw);
      }
    });

    return [
      { key: 'ALL', label: 'All Members' },
      ...Array.from(seen.entries()).map(([key, label]) => ({ key, label })),
    ];
  }, [members]);

  const filteredMembers =
    activeCategory === 'ALL'
      ? members
      : members.filter((m) => (m.category || 'CORE').trim().toUpperCase() === activeCategory);

  return (
    <section
      id="team"
      className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10 scroll-mt-20"
    >
      {/* Section Header */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: EXPO_EASE }}
        className="text-center mb-10 sm:mb-14"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-widest uppercase mb-3">
          <Users className="w-3.5 h-3.5 text-cyan-400" />
          <span>ORGANIZING SQUAD</span>
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-3 font-display">
          Meet the{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">
            Team
          </span>
        </h2>

        <p className="text-sm sm:text-base text-white/70 max-w-2xl mx-auto font-normal">
          The student leaders, engineers, and designers of the Data Science Club powering DataXscape 2K27.
        </p>

        {/* Interactive Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mt-8">
          {categoryTabs.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-mono font-semibold tracking-wide transition-all duration-200 cursor-pointer border ${
                  isActive
                    ? 'bg-cyan-400 text-black border-cyan-300 shadow-[0_0_20px_rgba(0,210,255,0.45)]'
                    : 'bg-[#081326]/80 text-white/70 border-white/10 hover:border-cyan-400/40 hover:text-cyan-300'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Team Members Grid */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {filteredMembers.map((member, index) => {
          const imageKey = `${member.id}:${member.image || ''}`;
          const showImage = Boolean(member.image && !failedImages[imageKey]);
          return (
            <motion.div
              key={member.id}
              layout
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: (index % 4) * 0.08, ease: EXPO_EASE }}
              whileHover={prefersReducedMotion ? undefined : { y: -7, scale: 1.02, transition: { duration: 0.25 } }}
              className="group relative flex flex-col items-center bg-[#0c182c]/85 border border-white/10 hover:border-cyan-500/50 rounded-2xl p-6 sm:p-7 shadow-[0_10px_25px_rgba(0,0,0,0.7)] hover:shadow-[0_15px_35px_rgba(0,210,255,0.2)] backdrop-blur-sm transition-all duration-300 text-center overflow-hidden"
            >
              {/* Ambient Hover Glow */}
              <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/0 via-cyan-500/0 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              {/* Category Pill */}
              <span
                className={`mb-4 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase border ${
                  CATEGORY_BADGE_STYLES[(member.category || 'CORE').trim().toUpperCase()] || DEFAULT_BADGE_STYLE
                }`}
              >
                {member.category || 'CORE'}
              </span>

              {/* Avatar with Electric Cyan Metallic Ring */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-cyan-500 via-sky-300 to-blue-600 shadow-[0_0_20px_rgba(0,210,255,0.5)] group-hover:shadow-[0_0_30px_rgba(0,210,255,0.85)] group-hover:scale-105 transition-all duration-300 mb-4">
                {showImage ? (
                  <img
                    src={member.image}
                    alt={member.name}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [imageKey]: true }))
                    }
                    className="w-full h-full object-cover rounded-full bg-[#061122]"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-[#091a32] via-[#061122] to-[#030914] flex items-center justify-center">
                    <span className="text-2xl sm:text-3xl font-black font-display tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-sky-400">
                      {member.initials}
                    </span>
                  </div>
                )}
              </div>

              {/* Member Name */}
              <h3 className="text-base sm:text-lg font-bold text-cyan-400 group-hover:text-cyan-300 transition-colors mb-1 leading-snug">
                {member.name}
              </h3>

              {/* Role */}
              <p className="text-xs sm:text-sm text-white/85 font-medium mb-1">
                {member.role}
              </p>

              {/* Department */}
              <p className="text-[11px] font-mono text-slate-400 mb-4">
                {member.department}
              </p>

              {/* Social Links */}
              <div className="mt-auto flex items-center justify-center gap-2.5 pt-2">
                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} LinkedIn`}
                    className="w-8 h-8 rounded-full bg-[#071322] border border-cyan-500/30 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:border-cyan-400 hover:bg-cyan-500/15 transition-all"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                )}
                {member.github && (
                  <a
                    href={member.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} GitHub`}
                    className="w-8 h-8 rounded-full bg-[#071322] border border-cyan-500/30 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:border-cyan-400 hover:bg-cyan-500/15 transition-all"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                  </a>
                )}
                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    aria-label={`Email ${member.name}`}
                    className="w-8 h-8 rounded-full bg-[#071322] border border-cyan-500/30 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:border-cyan-400 hover:bg-cyan-500/15 transition-all"
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default Team;
