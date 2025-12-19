"use client";

import { useState } from "react";

interface ForceTesterProps {
  config?: {
    wireDiameter: { value: number };
    outerDiameter: { value: number };
    freeLength: { value: number };
  };
}

export default function ForceTester({ config }: ForceTesterProps) {
  const [force, setForce] = useState(0);
  const [compression, setCompression] = useState(0);

  const calculateForce = (comp: number) => {
    const k = 50; // Spring constant
    return k * comp;
  };

  return (
    <div style={{ 
      margin: "2rem 0", 
      padding: "1.5rem",
      background: "#ffffff",
      border: "1px solid #ddd",
      borderRadius: "8px"
    }}>
      <h3 style={{ margin: "0 0 1rem 0", color: "#333" }}>Force Tester</h3>
      
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={compression}
        onChange={(e) => {
          const val = parseFloat(e.target.value);
          setCompression(val);
          setForce(calculateForce(val));
        }}
        style={{ width: "100%" }}
      />
      <p style={{ margin: "1rem 0 0 0", color: "#333" }}>
        <strong>Force: {force.toFixed(2)} N</strong>
      </p>
    </div>
  );
}
