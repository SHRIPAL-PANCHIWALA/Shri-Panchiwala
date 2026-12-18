import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function ArchitecturalRig({
  pointer,
  isSoftwareGl,
  reducedMotion,
}: {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const wireMeshRef = useRef<THREE.Mesh>(null);
  const { invalidate } = useThree();

  const geometries = useMemo(() => {
    return {
      coreGeo: new THREE.IcosahedronGeometry(1.05, 0),
      wireGeo: new THREE.IcosahedronGeometry(1.42, 1),
      outerRingGeo: new THREE.TorusGeometry(1.82, 0.016, 12, 64),
      innerRingGeo: new THREE.TorusGeometry(1.56, 0.012, 10, 48),
      nodeGeo: new THREE.OctahedronGeometry(0.08, 0),
    };
  }, []);

  const materials = useMemo(() => {
    return {
      coreMat: new THREE.MeshStandardMaterial({
        color: '#14171F',
        metalness: 0.78,
        roughness: 0.24,
      }),
      wireMat: new THREE.MeshBasicMaterial({
        color: '#7DE917',
        wireframe: true,
        transparent: true,
        opacity: 0.28,
      }),
      ringMat: new THREE.MeshBasicMaterial({
        color: '#7DE917',
        transparent: true,
        opacity: 0.34,
      }),
      skyRingMat: new THREE.MeshBasicMaterial({
        color: '#38BDF8',
        transparent: true,
        opacity: 0.22,
      }),
      nodeMat: new THREE.MeshBasicMaterial({
        color: '#7DE917',
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  useEffect(() => {
    if (reducedMotion || !isSoftwareGl) return undefined;
    const id = window.setInterval(() => invalidate(), 95);
    return () => window.clearInterval(id);
  }, [invalidate, isSoftwareGl, reducedMotion]);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    if (!reducedMotion) {
      rootRef.current.rotation.y += clampedDelta * 0.22;
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        pointer.current.y * 0.28 + Math.sin(state.clock.elapsedTime * 0.45) * 0.08,
        4.5,
        clampedDelta
      );
      rootRef.current.rotation.z = THREE.MathUtils.damp(
        rootRef.current.rotation.z,
        -pointer.current.x * 0.22,
        4.5,
        clampedDelta
      );
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z -= clampedDelta * 0.18;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.x += clampedDelta * 0.26;
      }
      if (wireMeshRef.current) {
        wireMeshRef.current.rotation.y -= clampedDelta * 0.12;
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Part 1: Faceted obsidian metallic core */}
      <mesh geometry={geometries.coreGeo} material={materials.coreMat} />

      {/* Part 2: Electric lime topological wireframe lattice */}
      <mesh
        ref={wireMeshRef}
        geometry={geometries.wireGeo}
        material={materials.wireMat}
      />

      {/* Part 3: Dual orbital precision rings + cardinal vertices */}
      <mesh
        ref={outerRingRef}
        geometry={geometries.outerRingGeo}
        material={materials.ringMat}
        rotation={[Math.PI / 3.2, 0.35, 0]}
      />
      <mesh
        ref={innerRingRef}
        geometry={geometries.innerRingGeo}
        material={materials.skyRingMat}
        rotation={[-Math.PI / 4, -0.5, 0.2]}
      />

      <mesh
        geometry={geometries.nodeGeo}
        material={materials.nodeMat}
        position={[1.82, 0, 0]}
      />
      <mesh
        geometry={geometries.nodeGeo}
        material={materials.nodeMat}
        position={[-1.82, 0, 0]}
      />
    </group>
  );
}

export function Portfolio3DField({ className = '' }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  const [isSoftwareGl, setIsSoftwareGl] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setMounted(true);
    setIsSoftwareGl(detectSoftwareWebGL());
    setReducedMotion(
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    );
  }, []);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2,
          y: ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2,
        };
      }}
      className={`pointer-events-none select-none ${className}`}
    >
      <CanvasErrorBoundary>
        <Canvas
          frameloop={reducedMotion || isSoftwareGl ? 'demand' : 'always'}
          dpr={isSoftwareGl ? 1 : [1, 1.5]}
          gl={{
            alpha: true,
            antialias: !isSoftwareGl,
            powerPreference: 'high-performance',
          }}
          camera={{ position: [0, 0, 5.2], fov: 38 }}
        >
          <hemisphereLight args={['#a5f3fc', '#0b0c0f', 0.9]} />
          <directionalLight position={[4, 5, 5]} intensity={1.8} color="#7DE917" />
          <directionalLight position={[-4, -3, 3]} intensity={0.9} color="#38BDF8" />
          <ArchitecturalRig
            pointer={pointerRef}
            isSoftwareGl={isSoftwareGl}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
