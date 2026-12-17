import { Component, type ReactNode } from 'react';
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

export function supportsAcceleratedWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', {
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return false;

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    // Chromium puede ofrecer WebGL aun cuando SwiftShader renderiza en la CPU.
    return !/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(renderer);
  } catch {
    return false;
  }
}

interface HeroShaderBackdropProps {
  enabled: boolean;
}

export function HeroShaderBackdrop({ enabled }: HeroShaderBackdropProps) {
  return (
    <div className="hero-shader-layer" aria-hidden="true">
      <div className="hero-gradient-fallback" />
      {enabled && (
        <ShaderErrorBoundary fallback={null}>
          <MeshGradient
            colors={['#0b0b0c', '#3c0f1a', '#10282c', '#69182b']}
            distortion={0.42}
            swirl={0.25}
            grainMixer={0}
            grainOverlay={0}
            speed={0.22}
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
  enabled: boolean;
  children: ReactNode;
}

export function LiquidMetalCtaFrame({
  enabled,
  children,
}: LiquidMetalCtaFrameProps) {
  return (
    <div className="liquid-metal-wrap">
      <div className="liquid-metal-fallback" aria-hidden="true" />
      {enabled && (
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
              speed={0.42}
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
