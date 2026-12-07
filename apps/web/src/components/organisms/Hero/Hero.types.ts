import type React from 'react';

export interface HeroStageLayerProps {
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}
