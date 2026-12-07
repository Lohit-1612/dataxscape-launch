import * as React from 'react';
import { cn } from '../styles/cn';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: string;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  className,
}) => (
  <div className={cn('text-center mb-12 sm:mb-16', className)}>
    {eyebrow && (
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold tracking-widest uppercase mb-4">
        {eyebrow}
      </div>
    )}
    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight mb-4 font-display">
      {title}
    </h2>
    {subtitle && (
      <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto font-normal px-2 leading-relaxed">
        {subtitle}
      </p>
    )}
  </div>
);
