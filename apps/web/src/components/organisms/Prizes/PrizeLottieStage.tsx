import React, { useEffect, useState } from 'react';
import { DotLottieReact, setWasmUrl, type DotLottie } from '@lottiefiles/dotlottie-react';

setWasmUrl('/assets/wasm/dotlottie-player.wasm');

interface PrizeLottiePlayerProps {
  src: string;
  hovered: boolean;
  onReady: () => void;
  onError: () => void;
}

/**
 * Lazy-loaded DotLottie canvas player that reports load success or failure
 * so the parent can smoothly swap from the animated SVG fallback.
 */
const PrizeLottiePlayer: React.FC<PrizeLottiePlayerProps> = ({
  src,
  hovered,
  onReady,
  onError,
}) => {
  const [dotLottie, setDotLottie] = useState<DotLottie | null>(null);

  useEffect(() => {
    if (!dotLottie) return;

    const handleLoad = () => onReady();
    const handleLoadError = () => onError();

    dotLottie.addEventListener('load', handleLoad);
    dotLottie.addEventListener('loadError', handleLoadError);

    if (dotLottie.isLoaded) {
      onReady();
    }

    return () => {
      dotLottie.removeEventListener('load', handleLoad);
      dotLottie.removeEventListener('loadError', handleLoadError);
    };
  }, [dotLottie, onReady, onError]);

  useEffect(() => {
    try {
      dotLottie?.setSpeed(hovered ? 1.25 : 1);
    } catch {
      // Ignore if instance isn't ready
    }
  }, [dotLottie, hovered]);

  return (
    <DotLottieReact
      src={src}
      loop
      autoplay
      backgroundColor="transparent"
      layout={{ fit: 'contain', align: [0.5, 0.5] }}
      dotLottieRefCallback={setDotLottie}
      renderConfig={{ autoResize: true }}
      className="w-full h-full"
    />
  );
};

export default PrizeLottiePlayer;
