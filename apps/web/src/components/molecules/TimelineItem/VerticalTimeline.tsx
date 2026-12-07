import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Calendar } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";
import {
  GLASS_CARD_PILL_CLASS,
  GLASS_CARD_SURFACE_CLASS,
  GlassCardChrome,
  HolographicStageIcon,
  resolveStageKind,
} from "@/components/atoms/GlassCardFrame";

function renderAccentedTitle(title: string) {
  const parts = title.trim().split(/\s+/);
  if (parts.length <= 1) {
    return (
      <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#DFF9FF] to-[#00D9FF] drop-shadow-[0_0_18px_rgba(0,217,255,0.22)]">
        {title}
      </span>
    );
  }
  const lastWord = parts.pop();
  return (
    <>
      <span className="text-white">{parts.join(" ")} </span>
      <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8BE9FF] via-[#00D9FF] to-[#267BFF]">
        {lastWord}
      </span>
    </>
  );
}

function renderHighlightedSummary(summary: string) {
  const segments = summary.split(/(₹[\d,]+\+?)/g);
  return segments.map((part, idx) =>
    /^₹[\d,]+\+?$/.test(part) ? (
      <strong key={idx} className="font-bold text-[#00D9FF]">
        {part}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export interface VerticalTimelineScheduleItem {
  time: string;
  label: string;
}

export interface VerticalTimelinePhase {
  id: string;
  when: string;
  title: string;
  summary: string;
  icon: LucideIcon;
  schedule: VerticalTimelineScheduleItem[];
  isFinale?: boolean;
}

interface VerticalTimelineProps {
  items: VerticalTimelinePhase[];
  className?: string;
}

export const VerticalTimeline: React.FC<VerticalTimelineProps> = ({
  items,
  className,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [spineHeight, setSpineHeight] = useState<number | null>(null);
  const [fillHeight, setFillHeight] = useState(0);
  const [activeNodes, setActiveNodes] = useState<boolean[]>(() =>
    items.map(() => false)
  );
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      const firstNode = nodeRefs.current[0];
      const lastNode = nodeRefs.current[items.length - 1];
      if (!firstNode || !lastNode) return;

      const firstRect = firstNode.getBoundingClientRect();
      const lastRect = lastNode.getBoundingClientRect();
      const firstCenterY = firstRect.top + firstRect.height / 2;
      const lastCenterY = lastRect.top + lastRect.height / 2;
      const totalSpine = Math.max(0, lastCenterY - firstCenterY);

      setSpineHeight(totalSpine);

      const vh = window.innerHeight;
      const mark = vh * 0.55;
      const clampedFill = Math.max(0, Math.min(totalSpine, mark - firstCenterY));
      setFillHeight(clampedFill);

      const nextActive = items.map((_, idx) => {
        const nodeEl = nodeRefs.current[idx];
        if (!nodeEl) return false;
        const nRect = nodeEl.getBoundingClientRect();
        return nRect.top + nRect.height / 2 < mark;
      });

      setActiveNodes((prev) => {
        if (
          prev.length === nextActive.length &&
          prev.every((val, i) => val === nextActive[i])
        ) {
          return prev;
        }
        return nextActive;
      });
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateProgress();
      });
    };

    updateProgress();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && trackRef.current) {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(trackRef.current);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, [items]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div
      className={cn(
        "relative max-w-[1160px] mx-auto pt-4 sm:pt-6 pb-8 px-2 sm:px-4 md:px-5",
        className
      )}
    >
      <div ref={trackRef} className="relative">
        {/* Background Spine Line: aligns cleanly to 44px (<sm), 60px (sm), and center (md+) */}
        <div
          aria-hidden="true"
          className="absolute left-[21px] sm:left-[29px] md:left-1/2 top-[22px] sm:top-[30px] w-[2px] md:-translate-x-1/2 rounded-full bg-[rgba(80,140,200,0.22)]"
          style={{
            height: spineHeight !== null ? `${spineHeight}px` : "calc(100% - 48px)",
          }}
        />

        {/* Scroll-Driven Glowing Gradient Fill Line */}
        <div
          aria-hidden="true"
          className="absolute left-[21px] sm:left-[29px] md:left-1/2 top-[22px] sm:top-[30px] w-[2px] md:-translate-x-1/2 rounded-full pointer-events-none"
          style={{
            height: `${fillHeight}px`,
            background: "linear-gradient(#00D9FF, #267BFF 62%, #7045FF)",
            boxShadow: "0 0 14px #00D9FF",
          }}
        >
          <span
            className="absolute left-1/2 -bottom-[6px] w-3 h-3 rounded-full -translate-x-1/2 bg-white"
            style={{
              boxShadow:
                "0 0 0 4px rgba(0,217,255,0.28), 0 0 22px 6px #00D9FF",
            }}
          />
        </div>

        {/* Timeline Items */}
        {items.map((item, idx) => {
          const Icon = item.icon;
          const isOn = Boolean(activeNodes[idx]);
          const isExpanded = Boolean(expandedIds[item.id]);
          const isOdd = idx % 2 === 0; // 1st, 3rd, 5th items on left on desktop

          return (
            <section
              key={item.id}
              className={cn(
                "relative grid grid-cols-[44px_1fr] sm:grid-cols-[60px_1fr] md:grid-cols-[1fr_84px_1fr] gap-x-3 sm:gap-x-4 md:gap-x-0 items-start",
                idx === items.length - 1 ? "mb-0" : "mb-8 sm:mb-10 md:mb-16"
              )}
            >
              {/* Center / Left Circular Icon Node */}
              <div
                ref={(el) => {
                  nodeRefs.current[idx] = el;
                }}
                className={cn(
                  "col-start-1 md:col-start-2 row-start-1 justify-self-start md:justify-self-center",
                  "w-[44px] h-[44px] sm:w-[60px] sm:h-[60px] rounded-full grid place-items-center relative z-[2] transition-all duration-400",
                  "bg-[#07142B] border-[1.5px] border-[#267BFF]/55 text-[#00D9FF]",
                  isOn &&
                    !item.isFinale &&
                    "border-[#00D9FF] bg-[#0B1933] shadow-[0_0_0_6px_rgba(0,217,255,0.12),0_0_28px_rgba(0,217,255,0.55)]",
                  isOn &&
                    item.isFinale &&
                    "border-[#00D9FF] text-[#67E8FF] bg-[#0E1B3E] shadow-[0_0_0_6px_rgba(112,69,255,0.16),0_0_32px_rgba(0,217,255,0.6)]"
                )}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.8} />
              </div>

              {/* Interactive Glass Card */}
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => toggleExpand(item.id)}
                className={cn(
                  "group row-start-1 col-start-2 w-full min-w-0 text-left font-inherit text-[#F1F7FF] cursor-pointer",
                  isOdd ? "md:col-start-1" : "md:col-start-3",
                  GLASS_CARD_SURFACE_CLASS,
                  "p-5 sm:px-7 sm:py-6 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00D9FF] focus-visible:outline-offset-[3px]"
                )}
              >
                <GlassCardChrome variant="wide" />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    {/* Luminous Date / Phase Pill */}
                    <div className={cn(GLASS_CARD_PILL_CLASS, "mb-3.5")}>
                      <Calendar className="w-3.5 h-3.5 text-[#00D9FF] flex-shrink-0" />
                      <span>{item.when}</span>
                    </div>

                    {/* Bold-Italic Gradient Title + White-Core Cyan Light Beam */}
                    <h3 className="text-[1.4rem] sm:text-[1.7rem] font-extrabold italic leading-tight tracking-tight font-display mb-2.5 pr-1">
                      {renderAccentedTitle(item.title)}
                    </h3>
                    <div className="relative w-28 h-[2px] rounded-full bg-gradient-to-r from-white via-[#00D9FF] to-transparent shadow-[0_0_12px_rgba(0,217,255,0.75)] mb-3.5">
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-6 h-[3px] rounded-full bg-white blur-[0.5px]" />
                    </div>

                    {/* Summary */}
                    <p className="m-0 text-[#E2EEFF]/90 text-[0.86rem] sm:text-[0.94rem] leading-[1.6]">
                      {renderHighlightedSummary(item.summary)}
                    </p>

                    {/* Glowing Show Schedule Pill Button */}
                    <div className="mt-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-2.5 px-5 py-2 rounded-full text-xs sm:text-[0.82rem] font-bold tracking-wide transition-all duration-300",
                          "bg-[#061329]/90 border border-[#00D9FF]/75 text-white shadow-[0_0_20px_rgba(0,217,255,0.28),inset_0_0_12px_rgba(0,217,255,0.12)]",
                          "group-hover:border-[#00D9FF] group-hover:bg-[#00D9FF]/12 group-hover:shadow-[0_0_28px_rgba(0,217,255,0.55)]"
                        )}
                      >
                        <span>{isExpanded ? "Hide Schedule" : "Show Schedule"}</span>
                        <ArrowRight
                          className={cn(
                            "w-3.5 h-3.5 text-[#00D9FF] transition-transform duration-300",
                            isExpanded ? "-rotate-90" : "group-hover:translate-x-0.5"
                          )}
                        />
                      </span>
                    </div>
                  </div>

                  {/* Right Holographic Pedestal Illustration */}
                  <HolographicStageIcon
                    kind={resolveStageKind(item.id, item.isFinale)}
                    className="w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 flex-shrink-0 mx-auto sm:mx-0"
                  />
                </div>

                {/* Smooth Grid-Row Accordion Schedule */}
                <div
                  className={cn(
                    "relative z-10 grid transition-[grid-template-rows] duration-[450ms] ease-out motion-reduce:transition-none",
                    isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  )}
                >
                  <div className="overflow-hidden">
                    <ul className="list-none mt-4 pt-3.5 mb-0 border-t border-[#267BFF]/35 space-y-1.5">
                      {item.schedule.map((entry, sIdx) => (
                        <li
                          key={`${item.id}-${sIdx}`}
                          className="flex flex-col min-[380px]:flex-row gap-0.5 min-[380px]:gap-3 py-1 text-[0.82rem] sm:text-[0.9rem] text-[#E6F0FF]"
                        >
                          <b className="font-mono font-medium text-[#00D9FF] min-w-[68px] sm:min-w-[74px] text-[0.74rem] sm:text-[0.78rem] pt-[2px] flex-shrink-0">
                            {entry.time}
                          </b>
                          <span>{entry.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default VerticalTimeline;
