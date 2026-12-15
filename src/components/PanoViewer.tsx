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

    const viewer = new Viewer({
      container: el,
      panorama: src,
      defaultYaw: 0,
      defaultZoomLvl: 20,
      navbar: false,
      mousewheel: false,        // la molette est gérée plus bas (rotation)
      touchmoveTwoFingers: false,
      plugins: [
        [AutorotatePlugin, {
          autorotateSpeed: '2rpm',   // 2 tours/minute
          autostartDelay: 500,       // démarre seul
          autostartOnIdle: true,     // reprend après inactivité
        }],
      ],
    });

    // Scroll (molette) => fait pivoter la visite
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { yaw, pitch } = viewer.getPosition();
      viewer.rotate({ yaw: yaw + e.deltaY * 0.002, pitch });
    };
    el.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      el.removeEventListener('wheel', onWheel);
      viewer.destroy();
    };
  }, [src]);

  return <div ref={ref} className="pano-viewer" style={{ width: '100%', height }} />;
};

export default PanoViewer;