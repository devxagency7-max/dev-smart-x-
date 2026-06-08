"use client";

import React, { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// ── Internal Torus Ring Component ──────────────────────────────────────
function TorusRing({
  radius,
  tube,
  color,
  speedX,
  speedY,
  speedZ,
  opacity = 0.4
}: {
  radius: number;
  tube: number;
  color: string;
  speedX: number;
  speedY: number;
  speedZ: number;
  opacity?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ref.current) {
      ref.current.rotation.x = t * speedX;
      ref.current.rotation.y = t * speedY;
      ref.current.rotation.z = t * speedZ;
    }
  });
  return (
    <mesh ref={ref}>
      <torusGeometry args={[radius, tube, 16, 80]} />
      <meshBasicMaterial color={color} wireframe transparent opacity={opacity} />
    </mesh>
  );
}

// ── Neural Network Lines connecting random particles ───────────────────
function NeuralLines({ count = 80 }: { count?: number }) {
  const ref = useRef<THREE.LineSegments>(null);

  const [positions, colors] = useMemo(() => {
    const posArray: number[] = [];
    const colArray: number[] = [];
    const nodes: [number, number, number][] = [];

    // Generate node positions on a sphere
    for (let i = 0; i < count; i++) {
      const r = 1.8 + Math.random() * 0.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      nodes.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      ]);
    }

    // Connect nearby nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i][0] - nodes[j][0];
        const dy = nodes[i][1] - nodes[j][1];
        const dz = nodes[i][2] - nodes[j][2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 1.2) {
          posArray.push(...nodes[i], ...nodes[j]);
          // Fade from cyan to blue based on distance
          const t = dist / 1.2;
          colArray.push(0, 0.83, 1, 0.176, 0.49, 0.82);
          void t;
        }
      }
    }

    return [new Float32Array(posArray), new Float32Array(colArray)];
  }, [count]);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.getElapsedTime() * 0.04;
      ref.current.rotation.x = state.clock.getElapsedTime() * 0.02;
    }
  });

  if (positions.length === 0) return null;

  return (
    <lineSegments ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <lineBasicMaterial vertexColors transparent opacity={0.35} />
    </lineSegments>
  );
}

// ── Particle Cloud ─────────────────────────────────────────────────────
function ParticleCloud({ scrollProgress }: { scrollProgress: number }) {
  const ref = useRef<THREE.Points>(null);
  const PARTICLE_COUNT = 800;

  const [positions, meta] = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const data: { r: number; theta0: number; phi: number; speed: number }[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const shell = Math.random() < 0.6 ? "inner" : "outer";
      const r = shell === "inner" ? 1.6 + Math.random() * 1.0 : 2.8 + Math.random() * 1.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      data.push({ r, theta0: theta, phi, speed: 0.05 + Math.random() * 0.15 });
    }
    return [pos, data];
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!ref.current) return;
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const speedMult = 1.0 + scrollProgress * 1.2;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const { r, theta0, phi, speed } = meta[i];
      const angle = t * speed * speedMult + theta0;
      attr.setXYZ(
        i,
        r * Math.sin(phi) * Math.cos(angle),
        r * Math.sin(phi) * Math.sin(angle) + Math.sin(t * speed * 2 + i) * 0.08,
        r * Math.cos(phi)
      );
    }
    attr.needsUpdate = true;
    ref.current.rotation.y = t * 0.03;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#5FA8FF"
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.75}
      />
    </points>
  );
}

// ── Core Sphere + Icosahedron Shield ──────────────────────────────────
function CoreShield({ scrollProgress }: { scrollProgress: number }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const shieldRef = useRef<THREE.Mesh>(null);
  const octaRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.2;
      coreRef.current.rotation.x = t * 0.1;
      const pulse = 1.0 + Math.sin(t * 2.5) * 0.06 + scrollProgress * 0.4;
      coreRef.current.scale.setScalar(pulse);
    }

    if (shieldRef.current) {
      shieldRef.current.rotation.y = -t * 0.1;
      shieldRef.current.rotation.z = t * 0.07;
      const s = 1.0 + scrollProgress * 0.25;
      shieldRef.current.scale.setScalar(s);
    }

    if (octaRef.current) {
      octaRef.current.rotation.x = t * 0.05;
      octaRef.current.rotation.z = -t * 0.08;
    }
  });

  return (
    <>
      {/* Inner sphere */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.7, 28, 28]} />
        <meshBasicMaterial color="#5FA8FF" wireframe transparent opacity={0.9} />
      </mesh>

      {/* Icosahedron cage */}
      <mesh ref={shieldRef}>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshBasicMaterial color="#2F6FE4" wireframe transparent opacity={0.28} />
      </mesh>

      {/* Octahedron outer cage */}
      <mesh ref={octaRef}>
        <octahedronGeometry args={[1.55, 0]} />
        <meshBasicMaterial color="#5FA8FF" wireframe transparent opacity={0.12} />
      </mesh>
    </>
  );
}

// ── Full Scene with mouse parallax ─────────────────────────────────────
function NeuralCoreScene({ scrollProgress }: { scrollProgress: number }) {
  const { mouse } = useThree();

  useFrame((state) => {
    state.camera.position.x += (mouse.x * 2.0 - state.camera.position.x) * 0.04;
    state.camera.position.y += (mouse.y * 2.0 - state.camera.position.y) * 0.04;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group>
      {/* Lights */}
      <ambientLight intensity={0.3} />
      <pointLight position={[4, 4, 4]} color="#5FA8FF" intensity={2.0} />
      <pointLight position={[-4, -4, -4]} color="#2F6FE4" intensity={1.5} />
      <pointLight position={[0, 5, -5]} color="#ffffff" intensity={0.4} />

      {/* Core geometry */}
      <CoreShield scrollProgress={scrollProgress} />

      {/* Rotating torus rings */}
      <TorusRing radius={1.85} tube={0.008} color="#5FA8FF" speedX={0.12} speedY={0.08} speedZ={0.05} opacity={0.5} />
      <TorusRing radius={2.1} tube={0.006} color="#2F6FE4" speedX={-0.06} speedY={0.15} speedZ={-0.04} opacity={0.35} />
      <TorusRing radius={2.45} tube={0.005} color="#5FA8FF" speedX={0.04} speedY={-0.09} speedZ={0.1} opacity={0.2} />

      {/* Neural network connection lines */}
      <NeuralLines count={90} />

      {/* Orbiting particle cloud */}
      <ParticleCloud scrollProgress={scrollProgress} />
    </group>
  );
}

// ── Public Export ──────────────────────────────────────────────────────
export default function AICore3DFiber({ scrollProgress = 0 }: { scrollProgress?: number }) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 55 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 1.5]}
      >
        <NeuralCoreScene scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  );
}
