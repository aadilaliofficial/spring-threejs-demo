"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useState, useRef } from "react";
import * as THREE from "three";

interface SpringConfiguration {
  springType: "compression" | "extension" | "torsion";
  unit: "english" | "metric";
  wireDiameter: { value: number; min: number; max: number };
  outerDiameter: { value: number; min: number; max: number };
  freeLength: { value: number; min: number; max: number };
  totalCoils: { value: number; min: number; max: number };
  materialType: string;
  endType: "C" | "CG" | "DC" | "O";
  windDirection: "RH" | "LH";
}

function TorsionSpringCoil({
  rotation,
  config,
}: {
  rotation: number;
  config: SpringConfiguration;
}) {
  const turns = config.totalCoils.value * 2.2; // Much more coils
  const outerRadius = config.outerDiameter.value / 2;
  const wireRadius = config.wireDiameter.value / 2;
  const coilRadius = outerRadius - wireRadius;
  const tubeRadius = wireRadius;
  // Compressed pitch for tight spring
  const pitchPerTurn = wireRadius * 1.2;
  const totalHeight = pitchPerTurn * turns;

  const points: THREE.Vector3[] = [];
  const stepsPerTurn = 32;
  const totalSteps = turns * stepsPerTurn;

  // Create helical spring path with proper spacing
  for (let i = 0; i <= totalSteps; i++) {
    const turn = (i / totalSteps) * turns;
    const t = turn * Math.PI * 2;
    const y = (turn * pitchPerTurn) - totalHeight / 2;

    const x = Math.cos(t) * coilRadius;
    const z = Math.sin(t) * coilRadius;
    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 200, tubeRadius, 16);

  // Create left arm (leg) - extending horizontally with more length
  const leftArmLength = coilRadius * 2.5;
  const leftArmPoints = [
    new THREE.Vector3(coilRadius, -totalHeight / 2, 0),
    new THREE.Vector3(coilRadius + leftArmLength * Math.cos(rotation), -totalHeight / 2, leftArmLength * Math.sin(rotation)),
  ];

  const leftArmCurve = new THREE.CatmullRomCurve3(leftArmPoints);
  const leftArmGeo = new THREE.TubeGeometry(leftArmCurve, 30, tubeRadius, 12);

  // Create right arm (leg) - extending horizontally with more length
  const rightArmLength = coilRadius * 2.5;
  const rightArmPoints = [
    new THREE.Vector3(coilRadius, totalHeight / 2, 0),
    new THREE.Vector3(coilRadius + rightArmLength * Math.cos(rotation + Math.PI), totalHeight / 2, rightArmLength * Math.sin(rotation + Math.PI)),
  ];

  const rightArmCurve = new THREE.CatmullRomCurve3(rightArmPoints);
  const rightArmGeo = new THREE.TubeGeometry(rightArmCurve, 30, tubeRadius, 12);

  return (
    <>
      {/* Main coil */}
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#DCDCDC" metalness={0.85} roughness={0.08} />
      </mesh>

      {/* Left arm */}
      <mesh geometry={leftArmGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#DCDCDC" metalness={0.85} roughness={0.08} />
      </mesh>

      {/* Right arm */}
      <mesh geometry={rightArmGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#DCDCDC" metalness={0.85} roughness={0.08} />
      </mesh>
    </>
  );
}

interface TorsionSpringProps {
  config: SpringConfiguration;
}

function AnimatedSpringContainer({ config }: { config: SpringConfiguration }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      // More dynamic torsional oscillation
      const time = state.clock.elapsedTime;
      const oscillation = Math.sin(time * 2.5) * 1.2;
      const dampening = Math.exp(-time * 0.3); // Gradual damping
      const finalRotation = oscillation * 0.45 * dampening;
      
      groupRef.current.rotation.y = finalRotation;
      
      // Subtle bounce effect
      groupRef.current.position.y = Math.sin(time * 1.5) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <TorsionSpringCoil
        rotation={272 * (Math.PI / 180)}
        config={config}
      />
    </group>
  );
}

export default function TorsionSpring({ config }: TorsionSpringProps) {
  return (
    <div style={{ height: 600, width: "100%" }}>
      <Canvas shadows camera={{ position: [3, 2, 3], fov: 75 }}>
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={2.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, 10, 10]} intensity={1} color="#fff" />
        <pointLight position={[10, 5, -10]} intensity={0.8} color="#e0e0ff" />
        <AnimatedSpringContainer config={config} />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -2, 0]}
          receiveShadow
        >
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial
            color="#e8e8e8"
            metalness={0.2}
            roughness={0.8}
          />
        </mesh>
        <OrbitControls />
        </Canvas>
        </div>
        );
        }
