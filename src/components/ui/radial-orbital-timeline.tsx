"use client";
import React, { useState, useEffect, useRef } from "react";
import { ArrowRight, Link, Zap, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface TimelineItem {
  id: number;
  title: string;
  date: string;
  content: string;
  category: string;
  icon: React.ElementType;
  relatedIds: number[];
  status: "completed" | "in-progress" | "pending";
  energy: number;
}

export interface RadialOrbitalTimelineProps {
  timelineData: TimelineItem[];
  className?: string;
  centerElement?: React.ReactNode;
}

export function RadialOrbitalTimeline({
  timelineData,
  className = "",
  centerElement,
}: RadialOrbitalTimelineProps) {
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({});
  const [hoveredNodeId, setHoveredNodeId] = useState<number | null>(null);
  const [viewMode] = useState<"orbital">("orbital");
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [pulseEffect, setPulseEffect] = useState<Record<number, boolean>>({});
  const [centerOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const [radius, setRadius] = useState<number>(200);

  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Responsive radius calculation so orbit stays perfectly proportioned on phones & tablets and expands on desktop
  useEffect(() => {
    const updateRadius = () => {
      if (typeof window !== "undefined") {
        const width = window.innerWidth;
        if (width < 450) {
          setRadius(140);
        } else if (width < 640) {
          setRadius(175);
        } else if (width < 1024) {
          setRadius(215);
        } else if (width < 1280) {
          setRadius(295);
        } else if (width < 1536) {
          setRadius(335);
        } else {
          setRadius(365);
        }
      }
    };

    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === containerRef.current || e.target === orbitRef.current) {
      setExpandedItems({});
      setActiveNodeId(null);
      setPulseEffect({});
      setAutoRotate(true);
    }
  };

  const toggleItem = (id: number) => {
    setExpandedItems((prev) => {
      const newState = { ...prev };
      Object.keys(newState).forEach((key) => {
        if (parseInt(key) !== id) {
          newState[parseInt(key)] = false;
        }
      });

      newState[id] = !prev[id];

      if (!prev[id]) {
        setActiveNodeId(id);
        setAutoRotate(false);

        const relatedItems = getRelatedItems(id);
        const newPulseEffect: Record<number, boolean> = {};
        relatedItems.forEach((relId) => {
          newPulseEffect[relId] = true;
        });
        setPulseEffect(newPulseEffect);

        centerViewOnNode(id);
      } else {
        setActiveNodeId(null);
        setAutoRotate(true);
        setPulseEffect({});
      }

      return newState;
    });
  };

  const centerViewOnNode = (nodeId: number) => {
    if (viewMode !== "orbital") return;

    const nodeIndex = timelineData.findIndex((item) => item.id === nodeId);
    if (nodeIndex === -1) return;
    const totalNodes = timelineData.length;
    const targetAngle = (nodeIndex / totalNodes) * 360;

    setRotationAngle(270 - targetAngle);
  };

  const calculateNodePosition = (index: number, total: number) => {
    const angle = (index / total) * 360;
    const radian = (angle * Math.PI) / 180;

    const x = radius * Math.cos(radian) + centerOffset.x;
    const y = radius * Math.sin(radian) + centerOffset.y;

    const zIndex = 100;
    const opacity = 1;

    return { x, y, angle, zIndex, opacity };
  };

  const getRelatedItems = (itemId: number): number[] => {
    const currentItem = timelineData.find((item) => item.id === itemId);
    return currentItem ? currentItem.relatedIds : [];
  };

  const isRelatedToActive = (itemId: number): boolean => {
    if (!activeNodeId) return false;
    const relatedItems = getRelatedItems(activeNodeId);
    return relatedItems.includes(itemId);
  };

  const getStatusStyles = (status: TimelineItem["status"]): string => {
    switch (status) {
      case "completed":
        return "text-cyan-300 bg-cyan-950/80 border-cyan-400/60 shadow-[0_0_10px_rgba(0,210,255,0.3)]";
      case "in-progress":
        return "text-black bg-cyan-400 border-cyan-300 font-bold shadow-[0_0_15px_rgba(0,210,255,0.7)] animate-pulse";
      case "pending":
        return "text-white/60 bg-black/60 border-white/20";
      default:
        return "text-white/60 bg-black/60 border-white/20";
    }
  };

  return (
    <div
      className={`w-full relative min-h-[560px] sm:min-h-[640px] md:min-h-[700px] lg:min-h-[820px] xl:min-h-[900px] flex flex-col items-center justify-center bg-transparent select-none overflow-visible ${className}`}
      ref={containerRef}
      onClick={handleContainerClick}
    >
      <div className="relative w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl h-[520px] sm:h-[600px] lg:h-[780px] xl:h-[860px] flex items-center justify-center">
        <div
          className="absolute w-full h-full flex items-center justify-center"
          ref={orbitRef}
          style={{
            perspective: "1000px",
            transform: `translate(${centerOffset.x}px, ${centerOffset.y}px)`,
          }}
        >
          {/* Central Core: Custom Center Element (e.g. 3D Spline Sphere) on z-0 layer so cards are never covered */}
          {centerElement ? (
            <div
              className="absolute z-0 flex items-center justify-center pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {centerElement}
            </div>
          ) : (
            <div className="absolute w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full bg-gradient-to-br from-cyan-400 via-sky-500 to-blue-600 animate-pulse flex items-center justify-center z-0 shadow-[0_0_40px_rgba(0,210,255,0.85)]">
              <div className="absolute w-18 h-18 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full border border-cyan-400/40 animate-ping opacity-70 pointer-events-none"></div>
              <div
                className="absolute w-22 h-22 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full border border-cyan-300/25 animate-ping opacity-50 pointer-events-none"
                style={{ animationDelay: "0.5s" }}
              ></div>
              <div className="w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-inner">
                <Zap className="w-4 h-4 lg:w-5 lg:h-5 text-cyan-600 fill-current" />
              </div>
            </div>
          )}

          {/* GPU-Accelerated Orbit Ring & Nodes Group (Layered at z-20 above central sphere) */}
          <div
            className={`absolute w-full h-full flex items-center justify-center pointer-events-none z-20 [transform:translateZ(0)] ${
              autoRotate ? "animate-orbit-spin" : ""
            }`}
            style={{
              transform: `rotate(${rotationAngle}deg)`,
              transition: autoRotate ? "none" : "transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)",
              animationPlayState: hoveredNodeId !== null ? "paused" : "running",
              willChange: "transform",
            }}
          >
            {/* Dynamic Orbital Rings */}
            <div
              className="absolute rounded-full border border-cyan-400/25 shadow-[0_0_20px_rgba(0,210,255,0.15)] pointer-events-none"
              style={{ width: `${radius * 2}px`, height: `${radius * 2}px` }}
            />

            <div
              className="absolute rounded-full border border-dashed border-cyan-500/15 pointer-events-none"
              style={{ width: `${radius * 2.35}px`, height: `${radius * 2.35}px` }}
            />

            {timelineData.map((item, index) => {
              const position = calculateNodePosition(index, timelineData.length);
              const isExpanded = expandedItems[item.id];
              const isHovered = hoveredNodeId === item.id;
              const isShowingDetails = isExpanded || isHovered;
              const isRelated = isRelatedToActive(item.id);
              const isPulsing = pulseEffect[item.id];
              const Icon = item.icon;

              // Effective screen angle taking current orbit rotation into account (0°=Right, 90°=Bottom, 180°=Left, 270°=Top)
              const totalNodes = timelineData.length;
              const nodeAngle = (index / totalNodes) * 360;
              const effectiveAngle = ((nodeAngle + rotationAngle) % 360 + 360) % 360;
              // Angles between 180° and 360° are on the upper hemisphere of the orbit
              const isUpperHalf = effectiveAngle >= 180 && effectiveAngle <= 360;

              const nodeStyle = {
                transform: `translate(${position.x}px, ${position.y}px)`,
                zIndex: isShowingDetails ? 500 : position.zIndex,
                opacity: 1,
              };

              return (
                <div
                  key={item.id}
                  ref={(el) => (nodeRefs.current[item.id] = el)}
                  className="absolute pointer-events-auto cursor-pointer"
                  style={nodeStyle}
                  onMouseEnter={() => {
                    setHoveredNodeId(item.id);
                    const relatedItems = getRelatedItems(item.id);
                    const newPulseEffect: Record<number, boolean> = {};
                    relatedItems.forEach((relId) => {
                      newPulseEffect[relId] = true;
                    });
                    setPulseEffect(newPulseEffect);
                  }}
                  onMouseLeave={() => {
                    setHoveredNodeId(null);
                    if (!activeNodeId) {
                      setPulseEffect({});
                    }
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleItem(item.id);
                  }}
                >
                  {/* Counter-rotation to keep icons, text, and cards level */}
                  <div
                    className={`flex flex-col items-center justify-center relative ${
                      autoRotate ? "animate-orbit-counter" : ""
                    }`}
                    style={{
                      transform: `rotate(${-rotationAngle}deg)`,
                      transition: autoRotate ? "none" : "transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)",
                      animationPlayState: hoveredNodeId !== null ? "paused" : "running",
                      willChange: "transform",
                    }}
                  >
                    {/* Energy Aura Glow */}
                    <div
                      className={`absolute rounded-full -inset-1 pointer-events-none ${
                        isPulsing || isHovered ? "animate-pulse duration-1000" : ""
                      }`}
                      style={{
                        background: `radial-gradient(circle, rgba(0,210,255,0.4) 0%, rgba(0,210,255,0) 70%)`,
                        width: `${item.energy * 0.45 + 36}px`,
                        height: `${item.energy * 0.45 + 36}px`,
                        left: `-${(item.energy * 0.45 + 36 - 40) / 2}px`,
                        top: `-${(item.energy * 0.45 + 36 - 40) / 2}px`,
                      }}
                    />

                    {/* Node Orb Circle */}
                    <div
                      className={`
                      w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center
                      ${
                        isShowingDetails
                          ? "bg-cyan-400 text-black shadow-[0_0_30px_rgba(0,210,255,0.95)]"
                          : isRelated
                          ? "bg-cyan-500/40 text-cyan-200"
                          : "bg-[#020617]/95 text-cyan-400"
                      }
                      border-2 
                      ${
                        isShowingDetails
                          ? "border-white shadow-lg shadow-cyan-400/50"
                          : isRelated
                          ? "border-cyan-400 animate-pulse"
                          : "border-cyan-400/40 hover:border-cyan-400 hover:scale-110"
                      }
                      transition-all duration-300 transform
                      ${isShowingDetails ? "scale-125" : ""}
                    `}
                    >
                      <Icon size={16} className="lg:w-5 lg:h-5" />
                    </div>

                    {/* Node Title Label */}
                    <div
                      className={`
                      absolute top-12 lg:top-14 left-1/2 -translate-x-1/2 whitespace-nowrap
                      text-[11px] sm:text-xs lg:text-sm font-semibold tracking-wider font-mono
                      transition-all duration-300 pointer-events-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]
                      ${isShowingDetails ? "text-cyan-300 scale-110 font-bold" : "text-white/80"}
                    `}
                    >
                      {item.title}
                    </div>

                    {/* Expanded Interactive Card: Directed OUTWARD so it is NEVER obscured by the central 3D Sphere */}
                    {isShowingDetails && (
                      <Card
                        className={`absolute ${
                          isUpperHalf
                            ? "bottom-14 sm:bottom-16 lg:bottom-20"
                            : "top-14 sm:top-16 lg:top-20"
                        } left-1/2 -translate-x-1/2 w-72 sm:w-84 md:w-96 lg:w-[450px] xl:w-[490px] bg-[#020617]/98 backdrop-blur-2xl border-2 border-cyan-400 shadow-[0_0_50px_rgba(0,210,255,0.45)] overflow-visible z-[500] animate-in fade-in zoom-in-95 duration-200 rounded-2xl pointer-events-auto`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Dynamic Directional Pointer Line pointing to the node */}
                        <div
                          className={`absolute ${
                            isUpperHalf ? "-bottom-3 lg:-bottom-4" : "-top-3 lg:-top-4"
                          } left-1/2 -translate-x-1/2 w-px h-3 lg:h-4 bg-cyan-400 shadow-[0_0_8px_#00D2FF]`}
                        />
                        
                        {/* Close button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleItem(item.id);
                          }}
                          className="absolute top-3 right-3 p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                          aria-label="Close card"
                        >
                          <X className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>

                        <CardHeader className="pb-2 pt-4 px-5 sm:px-6 lg:pt-5 lg:px-7">
                          <div className="flex justify-between items-center pr-6">
                            <Badge
                              className={`px-2.5 py-1 text-[11px] sm:text-xs font-mono font-bold tracking-wider ${getStatusStyles(
                                item.status
                              )}`}
                            >
                              {item.status === "completed"
                                ? "COMPLETED"
                                : item.status === "in-progress"
                                ? "IN PROGRESS"
                                : "UPCOMING"}
                            </Badge>
                            <span className="text-xs sm:text-sm font-mono text-cyan-300 font-semibold">
                              {item.date}
                            </span>
                          </div>
                          <CardTitle className="text-base sm:text-xl lg:text-2xl font-bold text-white mt-2 lg:mt-3 font-display tracking-wide drop-shadow-[0_2px_12px_rgba(0,210,255,0.35)]">
                            {item.title}
                          </CardTitle>
                        </CardHeader>
                        
                        <CardContent className="text-xs sm:text-sm lg:text-[15px] text-white/85 px-5 pb-5 sm:px-6 sm:pb-6 lg:px-7 lg:pb-7">
                          <p className="leading-relaxed text-white/80 font-normal">{item.content}</p>

                          <div className="mt-4 pt-3.5 border-t border-white/10">
                            <div className="flex justify-between items-center text-xs sm:text-sm mb-1.5 font-mono">
                              <span className="flex items-center text-cyan-300 font-medium">
                                <Zap size={14} className="mr-1.5 text-cyan-400" />
                                Phase Progress
                              </span>
                              <span className="font-bold text-white text-sm">{item.energy}%</span>
                            </div>
                            <div className="w-full h-2 sm:h-2.5 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(0,210,255,0.7)]"
                                style={{ width: `${item.energy}%` }}
                              />
                            </div>
                          </div>

                          {item.relatedIds.length > 0 && (
                            <div className="mt-4 pt-3.5 border-t border-white/10">
                              <div className="flex items-center mb-2">
                                <Link size={12} className="text-cyan-400 mr-1.5" />
                                <h4 className="text-[11px] sm:text-xs uppercase tracking-wider font-semibold text-white/60 font-mono">
                                  Connected Phases
                                </h4>
                              </div>
                              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                {item.relatedIds.map((relatedId) => {
                                  const relatedItem = timelineData.find(
                                    (i) => i.id === relatedId
                                  );
                                  return (
                                    <Button
                                      key={relatedId}
                                      variant="outline"
                                      size="sm"
                                      className="flex items-center h-7 sm:h-8 px-2.5 sm:px-3 text-[11px] sm:text-xs rounded-lg border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/25 text-cyan-200 hover:text-white transition-all cursor-pointer font-mono"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleItem(relatedId);
                                      }}
                                    >
                                      {relatedItem?.title}
                                      <ArrowRight
                                        size={11}
                                        className="ml-1.5 text-cyan-400"
                                      />
                                    </Button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Phase Quick Telemetry Dock (Always visible & interactive without obstruction) */}
      {(() => {
        const activeItem =
          timelineData.find((i) => i.id === (hoveredNodeId ?? activeNodeId)) || timelineData[0];
        if (!activeItem) return null;
        const Icon = activeItem.icon;
        return (
          <div className="w-full max-w-2xl mx-auto px-4 mt-2 mb-2 z-20">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#030917]/90 border border-cyan-500/30 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,210,255,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300">
              <div className="flex items-center gap-3.5 text-left">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 flex-shrink-0 shadow-[0_0_15px_rgba(0,210,255,0.4)]">
                  <Icon size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase text-cyan-400 tracking-wider">
                      {activeItem.status === 'in-progress' ? '● CURRENT PHASE' : activeItem.status.toUpperCase()}
                    </span>
                    <span className="text-xs font-mono text-slate-400">• {activeItem.date}</span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-white font-display tracking-wide">
                    {activeItem.title}
                  </h4>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-white/10">
                <span className="text-xs font-mono font-bold text-cyan-300">{activeItem.energy}% Completed</span>
                <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-400 rounded-full shadow-[0_0_8px_#00D2FF]" style={{ width: `${activeItem.energy}%` }} />
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default RadialOrbitalTimeline;
