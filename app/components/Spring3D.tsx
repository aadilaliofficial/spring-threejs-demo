"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useState } from "react";
import * as THREE from "three";
import TorsionSpring from "./TorsionSpring";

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

function SpringCoil({ 
  compression, 
  config 
}: { 
  compression: number;
  config: SpringConfiguration;
}) {
  const turns = config.totalCoils.value;
  // Convert outer diameter to radius, then subtract wire radius to get coil radius
  const outerRadius = config.outerDiameter.value / 2;
  const wireRadius = config.wireDiameter.value / 2;
  const coilRadius = outerRadius - wireRadius;
  const tubeRadius = wireRadius;
  
  // For compression springs, apply realistic compression
  const isCompressionSpring = config.springType === "compression";
  const compressionFactor = isCompressionSpring ? 0.75 : 0.5; // Compression springs compress less
  const height = config.freeLength.value - (compression * config.freeLength.value * compressionFactor);
  
  const points: THREE.Vector3[] = [];
  const endType = config.endType;
  
  // Create spring points based on end type
  let totalTurns = turns;
  
  switch(endType) {
    case "C": { // Closed & Square - compressed at ends (common for compression springs)
      totalTurns = turns + 1;
      const stepsPerTurn = 32;
      const totalSteps = totalTurns * stepsPerTurn;
      
      for (let i = 0; i <= totalSteps; i++) {
        const turn = (i / totalSteps) * totalTurns;
        const t = turn * Math.PI * 2;
        const y = ((turn / totalTurns) * height) - height / 2;
        
        // Closed ends - smooth transition
        let radius = coilRadius;
        if (turn < 0.5) {
          radius = coilRadius * 0.3 + (coilRadius * (turn / 0.5) * 0.7);
        } else if (turn > totalTurns - 0.5) {
          radius = coilRadius * 0.3 + (coilRadius * ((totalTurns - turn) / 0.5) * 0.7);
        }
        
        const x = Math.cos(t) * radius;
        const z = Math.sin(t) * radius;
        points.push(new THREE.Vector3(x, y, z));
      }
      break;
    }
    
    case "CG": { // Closed & Ground - flat ground ends (common for compression springs)
      totalTurns = turns + 0.5;
      const stepsPerTurn = 32;
      const totalSteps = totalTurns * stepsPerTurn;
      
      for (let i = 0; i <= totalSteps; i++) {
        const turn = (i / totalSteps) * totalTurns;
        const t = turn * Math.PI * 2;
        const y = ((turn / totalTurns) * height) - height / 2;
        
        // Ground ends - gradual compression at ends
        let radius = coilRadius;
        if (turn < 0.25) {
          radius = coilRadius * 0.35 + (coilRadius * (turn / 0.25) * 0.65);
        } else if (turn > totalTurns - 0.25) {
          radius = coilRadius * 0.35 + (coilRadius * ((totalTurns - turn) / 0.25) * 0.65);
        }
        
        const x = Math.cos(t) * radius;
        const z = Math.sin(t) * radius;
        points.push(new THREE.Vector3(x, y, z));
      }
      break;
    }
    
    case "DC": { // Double Closed - extra turns at ends
      totalTurns = turns + 2;
      const stepsPerTurn = 32;
      const totalSteps = totalTurns * stepsPerTurn;
      
      for (let i = 0; i <= totalSteps; i++) {
        const turn = (i / totalSteps) * totalTurns;
        const t = turn * Math.PI * 2;
        const y = ((turn / totalTurns) * height) - height / 2;
        
        // Double closed ends - tight coils at ends
        let radius = coilRadius;
        if (turn < 1) {
          radius = coilRadius * 0.25 + (coilRadius * (turn / 1) * 0.75);
        } else if (turn > totalTurns - 1) {
          radius = coilRadius * 0.25 + (coilRadius * ((totalTurns - turn) / 1) * 0.75);
        }
        
        const x = Math.cos(t) * radius;
        const z = Math.sin(t) * radius;
        points.push(new THREE.Vector3(x, y, z));
      }
      break;
    }
    
    case "O":  // Open - normal spring
    default: {
      const stepsPerTurn = 32;
      const totalSteps = turns * stepsPerTurn;
      
      for (let i = 0; i <= totalSteps; i++) {
        const turn = (i / totalSteps) * turns;
        const t = turn * Math.PI * 2;
        const y = ((turn / turns) * height) - height / 2;
        
        const x = Math.cos(t) * coilRadius;
        const z = Math.sin(t) * coilRadius;
        points.push(new THREE.Vector3(x, y, z));
      }
      break;
    }
  }
  
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 200, tubeRadius, 16);

  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial color="#DCDCDC" metalness={0.85} roughness={0.08} />
    </mesh>
  );
}

interface Spring3DProps {
  config: SpringConfiguration;
}

export default function Spring3D({ config }: Spring3DProps) {
  // If torsion spring is selected, use the TorsionSpring component
  if (config.springType === "torsion") {
    return <TorsionSpring config={config} />;
  }

  const [compression, setCompression] = useState(0);

  return (
    <div style={{ height: 600, width: "100%" }}>
      <Canvas shadows camera={{ position: [2, 2, 2], fov: 75 }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 15, 10]} intensity={2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
        <pointLight position={[-10, 10, 10]} intensity={0.8} color="#fff" />
        <pointLight position={[10, 5, -10]} intensity={0.6} color="#e0e0ff" />
        <SpringCoil compression={compression} config={config} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#f0f0f0" metalness={0.3} roughness={0.7} />
        </mesh>
        <OrbitControls />
      </Canvas>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={compression}
        onChange={(e) => setCompression(parseFloat(e.target.value))}
        style={{ width: "100%" }}
      />
      <p style={{ marginTop: "1rem", textAlign: "center", color: "#333" }}>
        Compression: {(compression * 100).toFixed(0)}%
      </p>
    </div>
  );
}
