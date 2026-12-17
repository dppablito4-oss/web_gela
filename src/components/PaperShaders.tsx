import { Component, useEffect, useState, type ReactNode } from 'react';
import { LiquidMetal, MeshGradient } from '@paper-design/shaders-react';

interface ShaderBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ShaderBoundaryState {
  hasError: boolean;
}

class ShaderErrorBoundary extends Component<ShaderBoundaryProps, ShaderBoundaryState> {
  state: ShaderBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ShaderBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Fallback silencioso al degradado CSS normal si falla el contexto WebGL
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

function useSupportsWebGL2(): boolean {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2');
      setSupported(Boolean(gl));
    } catch {
      setSupported(false);
    }
  }, []);

  return supported;
}

interface HeroShaderBackdropProps {
  paused?: boolean;
}

export function HeroShaderBackdrop({ paused = false }: HeroShaderBackdropProps) {
  const webgl2Supported = useSupportsWebGL2();

  return (
    <div className="hero-shader-layer" aria-hidden="true">
      <div className="hero-gradient-fallback" />
      {webgl2Supported && (
        <ShaderErrorBoundary fallback={null}>
          <MeshGradient
            colors={['#0b0b0c', '#3c0f1a', '#10282c', '#69182b']}
            distortion={0.42}
            swirl={0.25}
            grainMixer={0}
            grainOverlay={0}
            speed={paused ? 0 : 0.22}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              opacity: 0.72,
              pointerEvents: 'none',
            }}
          />
        </ShaderErrorBoundary>
      )}
    </div>
  );
}

interface LiquidMetalCtaFrameProps {
  paused?: boolean;
  children: ReactNode;
}

export function LiquidMetalCtaFrame({
  paused = false,
  children,
}: LiquidMetalCtaFrameProps) {
  const webgl2Supported = useSupportsWebGL2();

  return (
    <div className="liquid-metal-wrap">
      <div className="liquid-metal-fallback" aria-hidden="true" />
      {webgl2Supported && (
        <ShaderErrorBoundary fallback={null}>
          <div className="liquid-metal-canvas-slot" aria-hidden="true">
            <LiquidMetal
              colorBack="#170a0e"
              colorTint="#ff5b73"
              shape="none"
              repetition={2.6}
              softness={0.35}
              distortion={0.22}
              contour={0.35}
              scale={1.3}
              speed={paused ? 0 : 0.42}
              style={{
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
            />
          </div>
        </ShaderErrorBoundary>
      )}
      <div className="liquid-metal-content">{children}</div>
    </div>
  );
}
