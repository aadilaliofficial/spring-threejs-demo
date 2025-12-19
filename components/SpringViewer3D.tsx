"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

function Spring({ compression }: { compression: number }) {
  const curve = new THREE.CatmullRomCurve3(
    [...Array(200)].map((_, i) => {
      const t = i * 0.2;
      return new THREE.Vector3(
        Math.cos(t) * 5,
        i * 0.2 - compression,
        Math.sin(t) * 5
      );
    })
  );

  const geo = new THREE.TubeGeometry(curve, 200, 0.8, 16);

  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial 
        color="#B8B8B8" 
        metalness={0.95}
        roughness={0.05}
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

export default function SpringViewer3D({ compression }: any) {
  return (
    <Canvas camera={{ position: [25, 25, 25] }} shadows>
      <ambientLight intensity={0.4} />
      <directionalLight 
        position={[15, 20, 10]} 
        intensity={2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-10, 15, 15]} intensity={0.8} color="#fff" />
      <pointLight position={[20, 5, -20]} intensity={0.6} color="#e0e0ff" />
      <Spring compression={compression} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -20, 0]} receiveShadow>
        <planeGeometry args={[150, 150]} />
        <meshStandardMaterial color="#0f0f0f" metalness={0.3} roughness={0.7} />
      </mesh>
      <OrbitControls />
    </Canvas>
  );
}
