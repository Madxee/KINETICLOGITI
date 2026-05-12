import { useRef, useEffect } from 'react';
import { FluidStreamSimulation } from '@/lib/FluidStreamSimulation';

interface Props {
  opacity?: number;
}

export function FluidStreamCanvas({ opacity = 1 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sim = new FluidStreamSimulation(canvas, {
      particleCount: 1800,
      particleLife: 3.0,
      spawnRate: 600,
      trailLength: 8,
      drag: 0.98,
      colorSpeed: 0.1,
      spawnSize: 0.2,
      fieldRes: 48,
      seedChance: 0.012,
      damping: 0.92,
      trailDecay: 0.88,
    });

    sim.start();

    return () => {
      sim.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
}
