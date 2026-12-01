import React, { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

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
        "relative max-w-[980px] mx-auto pt-4 sm:pt-6 pb-8 px-2 sm:px-4 md:px-5",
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
            background: "linear-gradient(#22d3ee, #3b82f6 60%, #ec1c7a)",
            boxShadow: "0 0 14px #22d3ee",
          }}
        >
          <span
            className="absolute left-1/2 -bottom-[6px] w-3 h-3 rounded-full -translate-x-1/2 bg-white"
            style={{
              boxShadow:
                "0 0 0 4px rgba(34,211,238,0.25), 0 0 22px 6px #22d3ee",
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
                  "bg-[#07122e] border-[1.5px] border-[rgba(34,211,238,0.45)] text-[#22d3ee]",
                  isOn &&
                    !item.isFinale &&
                    "border-[#22d3ee] bg-[#0a1c42] shadow-[0_0_0_6px_rgba(34,211,238,0.1),0_0_28px_rgba(34,211,238,0.55)]",
                  isOn &&
                    item.isFinale &&
                    "border-[#ec1c7a] text-[#ff6fb0] bg-[#1a0a24] shadow-[0_0_0_6px_rgba(236,28,122,0.12),0_0_30px_rgba(236,28,122,0.6)]"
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
                  "row-start-1 col-start-2 w-full min-w-0 text-left font-inherit text-[#e6ecff] cursor-pointer",
                  isOdd ? "md:col-start-1" : "md:col-start-3",
                  "bg-[rgba(14,24,56,0.55)] border border-[rgba(80,140,200,0.22)] rounded-[18px] sm:rounded-[20px] p-4 sm:px-6 sm:py-[22px]",
                  "backdrop-blur-[14px] transition-colors duration-300",
                  "hover:border-[rgba(34,211,238,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#22d3ee] focus-visible:outline-offset-[3px]",
                  item.isFinale &&
                    isOn &&
                    "hover:border-[rgba(236,28,122,0.55)]"
                )}
              >
                <div className="font-mono text-[0.72rem] sm:text-[0.78rem] text-[#22d3ee] tracking-[0.04em] uppercase">
                  {item.when}
                </div>

                <h3 className="mt-1 sm:mt-1.5 mb-1 text-[1.05rem] sm:text-[1.25rem] font-semibold text-white leading-snug">
                  {item.title}
                </h3>

                <p className="m-0 text-[#93a0c4] text-[0.84rem] sm:text-[0.92rem] leading-[1.55]">
                  {item.summary}
                </p>

                {/* Smooth Grid-Row Accordion Schedule */}
                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-[450ms] ease-out motion-reduce:transition-none",
                    isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  )}
                >
                  <div className="overflow-hidden">
                    <ul className="list-none mt-3.5 sm:mt-4 pt-3 sm:pt-3.5 mb-0 border-t border-[rgba(80,140,200,0.22)] space-y-1.5">
                      {item.schedule.map((entry, sIdx) => (
                        <li
                          key={`${item.id}-${sIdx}`}
                          className="flex flex-col min-[380px]:flex-row gap-0.5 min-[380px]:gap-3 py-1 text-[0.82rem] sm:text-[0.9rem] text-[#e6ecff]"
                        >
                          <b className="font-mono font-normal text-[#93a0c4] min-w-[68px] sm:min-w-[74px] text-[0.74rem] sm:text-[0.78rem] pt-[2px] flex-shrink-0">
                            {entry.time}
                          </b>
                          <span>{entry.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <span
                  className={cn(
                    "inline-block mt-3 font-mono text-[0.74rem] transition-colors",
                    isExpanded ? "text-[#93a0c4]" : "text-[#3b82f6]"
                  )}
                >
                  {isExpanded ? "Hide schedule" : "Show schedule"}
                </span>
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default VerticalTimeline;
