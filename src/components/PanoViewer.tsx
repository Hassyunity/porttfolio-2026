import { useEffect, useRef } from 'react';
import { Viewer } from '@photo-sphere-viewer/core';
import { AutorotatePlugin } from '@photo-sphere-viewer/autorotate-plugin';
import '@photo-sphere-viewer/core/index.css';

type Props = { src: string; height?: number | string };

const PanoViewer = ({ src, height = 240 }: Props) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let viewer: Viewer | null = null;

    // Scroll (molette) => fait pivoter la visite
    const onWheel = (e: WheelEvent) => {
      if (!viewer) return;
      e.preventDefault();
      const { yaw, pitch } = viewer.getPosition();
      viewer.rotate({ yaw: yaw + e.deltaY * 0.002, pitch });
    };

    // L'initialisation au frame suivant évite de démarrer deux chargements
    // simultanés lorsque React StrictMode vérifie le cycle des effets en dev.
    const initFrame = window.requestAnimationFrame(() => {
      if (!el.isConnected) return;
      viewer = new Viewer({
        container: el,
        panorama: src,
        defaultYaw: 0,
        defaultZoomLvl: 20,
        navbar: false,
        mousewheel: false,
        touchmoveTwoFingers: false,
        plugins: [
          [AutorotatePlugin, {
            autorotateSpeed: '2rpm',
            autostartDelay: 500,
            autostartOnIdle: true,
          }],
        ],
      });
      el.addEventListener('wheel', onWheel, { passive: false });
    });

    return () => {
      window.cancelAnimationFrame(initFrame);
      el.removeEventListener('wheel', onWheel);
      viewer?.destroy();
      viewer = null;
    };
  }, [src]);

  return <div ref={ref} className="pano-viewer" style={{ width: '100%', height }} />;
};

export default PanoViewer;