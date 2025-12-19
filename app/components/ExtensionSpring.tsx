"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useState, useMemo } from "react";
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

function ExtensionSpringCoil({
  config,
  compression = 1,
}: {
  config: SpringConfiguration;
  compression?: number;
}) {
  const turns = config.totalCoils.value * 3.2;
  const outerRadius = config.outerDiameter.value / 2;
  const wireRadius = config.wireDiameter.value / 2;
  const coilRadius = outerRadius - wireRadius;
  const tubeRadius = wireRadius;

  // Extension springs compressed based on input
  const height = config.freeLength.value * (1 - compression * 0.3);

  const points: THREE.Vector3[] = [];
  const stepsPerTurn = 32;
  const totalSteps = turns * stepsPerTurn;

  // Left hook - circular loop (vertical)
  const hookRadius = coilRadius * 0.8;
  const hookSteps = 32;
  for (let i = 0; i <= hookSteps; i++) {
    const angle = (i / hookSteps) * Math.PI * 2; // 360 degrees for full circle
    const y = -height / 2 - wireRadius * 10 + hookRadius * Math.sin(angle);
    const x = hookRadius * Math.cos(angle);
    const z = 0;
    points.push(new THREE.Vector3(x, y, z));
  }

  // Transition from left hook to coils
  for (let i = 0; i <= 8; i++) {
    const t = (i / 8) * 0.3; // Smooth curve into coils
    const y = -height / 2 + wireRadius * 2 * t;
    const x = Math.cos(t * Math.PI * 2) * (coilRadius * (0.3 + 0.7 * t));
    const z = Math.sin(t * Math.PI * 2) * (coilRadius * (0.3 + 0.7 * t));
    points.push(new THREE.Vector3(x, y, z));
  }

  // Main coils - tightly wound
  for (let i = 0; i <= totalSteps; i++) {
    const turn = (i / totalSteps) * turns;
    const t = turn * Math.PI * 2;
    const y = ((turn / turns) * height) - height / 2;

    const x = Math.cos(t) * coilRadius;
    const z = Math.sin(t) * coilRadius;
    points.push(new THREE.Vector3(x, y, z));
  }

  // Transition from coils to right hook
  for (let i = 0; i <= 8; i++) {
    const t = (i / 8) * 0.3;
    const y = height / 2 - wireRadius * 2 * t;
    const x = Math.cos(t * Math.PI * 2) * (coilRadius * (0.3 + 0.7 * (1 - t)));
    const z = Math.sin(t * Math.PI * 2) * (coilRadius * (0.3 + 0.7 * (1 - t)));
    points.push(new THREE.Vector3(x, y, z));
  }

  // Right hook - circular loop (vertical)
  for (let i = 0; i <= hookSteps; i++) {
    const angle = (i / hookSteps) * Math.PI * 2; // 360 degrees for full circle
    const y = height / 2 + wireRadius * 10 + hookRadius * Math.sin(angle);
    const x = hookRadius * Math.cos(angle);
    const z = 0;
    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 300, tubeRadius, 16);
  
  // Create procedural texture
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Create metallic texture with brushed steel pattern
      for (let i = 0; i < canvas.height; i++) {
        const noise = Math.random() * 30 + 200;
        ctx.fillStyle = `rgb(${noise}, ${noise}, ${noise})`;
        ctx.fillRect(0, i, canvas.width, 1);
      }
      // Add scratches for texture
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 50; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * canvas.width, 0);
        ctx.lineTo(Math.random() * canvas.width, canvas.height);
        ctx.stroke();
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.repeat.set(4, 8);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }, []);

  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial 
        map={texture}
        color="#C0C0C0" 
        metalness={0.95} 
        roughness={0.1} 
        emissive="#606060"
      />
    </mesh>
  );
}

interface ExtensionSpringProps {
  config: SpringConfiguration;
}

export default function ExtensionSpring({ config }: ExtensionSpringProps) {
  const [compression] = useState(1); // Set to 100% compression by default

  return (
    <div style={{ height: 600, width: "100%" }}>
      <Canvas shadows camera={{ position: [2, 2, 2], fov: 75 }} style={{ background: "#a9a9a9" }}>
        <ambientLight intensity={2} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={4}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, 10, 10]} intensity={2} color="#fff" />
        <pointLight position={[10, 5, -10]} intensity={1.5} color="#e0e0ff" />
        <pointLight position={[0, 10, 0]} intensity={1.5} color="#fff" />
        <ExtensionSpringCoil config={config} compression={compression} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.3} roughness={0.7} />
        </mesh>
        
        {/* Grid dots */}
        <group>
          {Array.from({ length: 21 }).map((_, i) => (
            Array.from({ length: 21 }).map((_, j) => (
              <mesh key={`dot-${i}-${j}`} position={[i - 10, -1.49, j - 10]}>
                <sphereGeometry args={[0.08, 8, 8]} />
                <meshStandardMaterial color="#999999" />
              </mesh>
            ))
          ))}
        </group>
        
        <OrbitControls />
      </Canvas>
      <p style={{ marginTop: "1rem", textAlign: "center", color: "#333" }}>
        Compression: {(compression * 100).toFixed(0)}%
      </p>
      </div>
      );
      }
