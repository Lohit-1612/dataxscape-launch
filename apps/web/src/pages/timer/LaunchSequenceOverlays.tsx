import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { DataLaunchOverlay } from './DataLaunchOverlay';
import { LogoShatterOverlay } from './LogoShatterOverlay';
import { LogoParticleRevealOverlay } from './LogoParticleRevealOverlay';
import {
  DATA_LAYERS,
  LAUNCH_LOGO_SRC,
  LOGO_2K27_SRC,
  type LaunchPhase,
  type ShatterOriginRect,
} from './useLaunchSequence';

interface LaunchSequenceOverlaysProps {
  launchPhase: LaunchPhase;
  activeLayerIdx: number;
  progressPct: number;
  shatterRect: ShatterOriginRect | null;
  reveal2k27Duration: number;
}

export const LaunchSequenceOverlays: React.FC<LaunchSequenceOverlaysProps> = ({
  launchPhase,
  activeLayerIdx,
  progressPct,
  shatterRect,
  reveal2k27Duration,
}) => {
  return (
    <>
      <AnimatePresence>
        {launchPhase === 'shattering' && (
          <LogoShatterOverlay logoSrc={LAUNCH_LOGO_SRC} originRect={shatterRect} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {launchPhase === 'launching' && (
          <DataLaunchOverlay
            activeLayerIdx={activeLayerIdx}
            layerLabel={DATA_LAYERS[activeLayerIdx]?.label || 'DATA INGESTION'}
            layerMetric={DATA_LAYERS[activeLayerIdx]?.metric || ''}
            progressPct={progressPct}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {launchPhase === 'logo2k27' && (
          <LogoParticleRevealOverlay
            logoSrc={LOGO_2K27_SRC}
            durationMs={reveal2k27Duration}
          />
        )}
      </AnimatePresence>
    </>
  );
};
